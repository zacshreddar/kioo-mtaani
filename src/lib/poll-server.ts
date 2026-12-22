import { ensureSchema, getPool } from "@/db";
import {
  MIN_PUBLIC_VOTES,
  PRESIDENTIAL,
  PRESIDENTIAL_ASOF,
  getConstituency,
  getCounty,
  getPresidential,
  type AreaCount,
  type PollResults,
  type PollSummary,
  type PresidentRow,
  type RaceResult,
  type ScopeKey,
  type ScopeTotals,
} from "@/lib/poll";

type Raw = { name: string | null; n: number };

/** Groups raw per-name counts into rows, hiding write-ins nobody else wrote. */
function shapeRace(raw: Raw[]): RaceResult {
  const undecided = raw.find((r) => r.name === null)?.n ?? 0;
  const named = raw.filter((r): r is { name: string; n: number } => r.name !== null);
  const rows = named
    .filter((r) => r.n >= MIN_PUBLIC_VOTES)
    .sort((a, b) => b.n - a.n || a.name.localeCompare(b.name));
  const other = named.filter((r) => r.n < MIN_PUBLIC_VOTES).reduce((s, r) => s + r.n, 0);
  const cast = named.reduce((s, r) => s + r.n, 0);
  return { cast, undecided, other, rows };
}

/** Everything the results panel needs, for an optional chosen area. */
export async function getResults(opts: {
  constituency?: string | null;
  county?: string | null;
}): Promise<PollResults | null> {
  const pool = getPool();
  if (!pool) return null;
  await ensureSchema();

  const cons = opts.constituency ? getConstituency(opts.constituency) : undefined;
  const county = cons ? getCounty(cons.county) : opts.county ? getCounty(opts.county) : undefined;
  const countyId = county?.id ?? null;
  const consId = cons?.id ?? null;

  const [pres, totals, gov, sen, mp] = await Promise.all([
    pool.query<{ name: string | null; national: number; county: number; constituency: number }>(
      `SELECT president AS name,
              COUNT(*)::int AS national,
              COUNT(*) FILTER (WHERE county_id = $1::text)::int AS county,
              COUNT(*) FILTER (WHERE constituency_id = $2::text)::int AS constituency
         FROM poll_votes GROUP BY president`,
      [countyId, consId],
    ),
    pool.query<{ national: number; county: number; constituency: number }>(
      `SELECT COUNT(*)::int AS national,
              COUNT(*) FILTER (WHERE county_id = $1::text)::int AS county,
              COUNT(*) FILTER (WHERE constituency_id = $2::text)::int AS constituency
         FROM poll_votes`,
      [countyId, consId],
    ),
    countyId
      ? pool.query<Raw>(
          `SELECT governor AS name, COUNT(*)::int AS n FROM poll_votes WHERE county_id = $1 GROUP BY governor`,
          [countyId],
        )
      : null,
    countyId
      ? pool.query<Raw>(
          `SELECT senator AS name, COUNT(*)::int AS n FROM poll_votes WHERE county_id = $1 GROUP BY senator`,
          [countyId],
        )
      : null,
    consId
      ? pool.query<Raw>(
          `SELECT mp AS name, COUNT(*)::int AS n FROM poll_votes WHERE constituency_id = $1 GROUP BY mp`,
          [consId],
        )
      : null,
  ]);

  /* ---- president: every listed aspirant, plus write-ins people agree on ---- */
  const scopes: Record<ScopeKey, ScopeTotals> = {
    national: { cast: 0, undecided: 0, other: 0, responses: totals.rows[0]?.national ?? 0 },
    county: { cast: 0, undecided: 0, other: 0, responses: totals.rows[0]?.county ?? 0 },
    constituency: { cast: 0, undecided: 0, other: 0, responses: totals.rows[0]?.constituency ?? 0 },
  };
  const scopeKeys: ScopeKey[] = ["national", "county", "constituency"];
  const counts = new Map<string, Record<ScopeKey, number>>();

  for (const r of pres.rows) {
    if (r.name === null) {
      for (const k of scopeKeys) scopes[k].undecided += r[k];
      continue;
    }
    counts.set(r.name, { national: r.national, county: r.county, constituency: r.constituency });
    for (const k of scopeKeys) scopes[k].cast += r[k];
  }

  const rows: PresidentRow[] = PRESIDENTIAL.map((p) => ({
    name: p.name,
    party: p.party,
    color: p.color,
    preset: true,
    n: counts.get(p.name) ?? { national: 0, county: 0, constituency: 0 },
  }));

  for (const [name, n] of counts) {
    if (getPresidential(name)) continue;
    if (n.national >= MIN_PUBLIC_VOTES) {
      rows.push({ name, color: "#8d8d8d", preset: false, n });
    } else {
      for (const k of scopeKeys) scopes[k].other += n[k];
    }
  }

  return {
    asOf: PRESIDENTIAL_ASOF,
    total: scopes.national.responses,
    area: county
      ? {
          county: { id: county.id, name: county.name },
          constituency: cons ? { id: cons.id, name: cons.name } : null,
        }
      : null,
    president: { rows, scopes },
    governor: gov ? shapeRace(gov.rows) : null,
    senator: sen ? shapeRace(sen.rows) : null,
    mp: mp ? shapeRace(mp.rows) : null,
  };
}

/** Per-area response counts and presidential leader — drives the map colours. */
export async function getSummary(): Promise<PollSummary | null> {
  const pool = getPool();
  if (!pool) return null;
  await ensureSchema();

  const [county, constituency, presCounty, presConst] = await Promise.all([
    pool.query<{ id: string; n: number }>(
      `SELECT county_id AS id, COUNT(*)::int AS n FROM poll_votes GROUP BY county_id`,
    ),
    pool.query<{ id: string; n: number }>(
      `SELECT constituency_id AS id, COUNT(*)::int AS n FROM poll_votes GROUP BY constituency_id`,
    ),
    pool.query<{ id: string; name: string; n: number }>(
      `SELECT county_id AS id, president AS name, COUNT(*)::int AS n
         FROM poll_votes WHERE president IS NOT NULL GROUP BY county_id, president`,
    ),
    pool.query<{ id: string; name: string; n: number }>(
      `SELECT constituency_id AS id, president AS name, COUNT(*)::int AS n
         FROM poll_votes WHERE president IS NOT NULL GROUP BY constituency_id, president`,
    ),
  ]);

  // A write-in only counts as a "leader" once enough people agree on the name.
  const national = new Map<string, number>();
  for (const r of presCounty.rows) national.set(r.name, (national.get(r.name) ?? 0) + r.n);
  const visible = (name: string) =>
    Boolean(getPresidential(name)) || (national.get(name) ?? 0) >= MIN_PUBLIC_VOTES;

  const leaders = (rows: { id: string; name: string; n: number }[]) => {
    const best = new Map<string, { name: string; n: number; tie: boolean }>();
    for (const r of rows) {
      if (!visible(r.name)) continue;
      const cur = best.get(r.id);
      if (!cur || r.n > cur.n) best.set(r.id, { name: r.name, n: r.n, tie: false });
      else if (r.n === cur.n) cur.tie = true;
    }
    return best;
  };
  const cLead = leaders(presCounty.rows);
  const kLead = leaders(presConst.rows);

  const build = (
    rows: { id: string; n: number }[],
    lead: Map<string, { name: string; n: number; tie: boolean }>,
  ) => {
    const out: Record<string, AreaCount> = {};
    for (const r of rows) {
      const l = lead.get(r.id);
      out[r.id] = { n: r.n, lead: l && !l.tie ? l.name : null };
    }
    return out;
  };

  return {
    total: county.rows.reduce((s, r) => s + r.n, 0),
    byCounty: build(county.rows, cLead),
    byConstituency: build(constituency.rows, kLead),
  };
}
