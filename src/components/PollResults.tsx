"use client";

import {
  PRESIDENTIAL_ASOF,
  type PollResults,
  type PresidentRow,
  type RaceResult,
  type ScopeKey,
} from "@/lib/poll";

const pct = (n: number, d: number) => (d > 0 ? Math.round((n * 100) / d) : 0);
const fmt = (n: number) => n.toLocaleString("en-KE");

/** The single strict leader of a list of counts, or null on a tie / no votes. */
function leaderIndex(counts: number[]): number | null {
  const max = Math.max(0, ...counts);
  if (max === 0) return null;
  const first = counts.indexOf(max);
  return counts.indexOf(max, first + 1) === -1 ? first : null;
}

/** Below this many votes a "leader" is mostly luck, so we say so. */
const EARLY = 20;

function LeadChip({
  name,
  share,
  tied,
  cast,
}: {
  name: string | null;
  share: number;
  tied: boolean;
  cast: number;
}) {
  if (name) {
    return (
      <span className="lead-chip">
        Leading: <strong>{name}</strong> · {share}%
        {cast < EARLY && <em> · early, {cast} {cast === 1 ? "vote" : "votes"}</em>}
      </span>
    );
  }
  return <span className="lead-chip muted">{tied ? "Too close to call" : "No votes yet"}</span>;
}

/* ------------------------- President: the matrix ------------------------- */
function PresidentMatrix({ results }: { results: PollResults }) {
  const { area } = results;
  const { rows, scopes } = results.president;

  const cols: { key: ScopeKey; label: string }[] = [];
  if (area?.constituency) cols.push({ key: "constituency", label: area.constituency.name });
  if (area) cols.push({ key: "county", label: area.county.name });
  cols.push({ key: "national", label: "Kenya" });
  const primary = cols[0].key;

  const sorted = [...rows].sort(
    (a, b) =>
      b.n[primary] - a.n[primary] || b.n.national - a.n.national || a.name.localeCompare(b.name),
  );

  const leaders = new Map<ScopeKey, number | null>();
  for (const c of cols) leaders.set(c.key, leaderIndex(sorted.map((r) => r.n[c.key])));

  const headLeader = leaders.get(primary) ?? null;
  const tied = scopes[primary].cast > 0 && headLeader === null;

  // Bars are scaled to each column's leader so a 13-way race is still readable;
  // the printed percentage is always the true share.
  const colMax = new Map<ScopeKey, number>();
  for (const c of cols) colMax.set(c.key, Math.max(1, ...sorted.map((r) => r.n[c.key])));

  const cell = (r: PresidentRow, key: ScopeKey, idx: number) => {
    const n = r.n[key];
    const p = pct(n, scopes[key].cast);
    const bar = Math.round((n / (colMax.get(key) ?? 1)) * 100);
    const isLead = leaders.get(key) === idx;
    return (
      <td
        key={key}
        className={isLead ? "lead" : undefined}
        style={{ ["--p" as string]: `${bar}%`, ["--c" as string]: r.color }}
      >
        <b>{n > 0 ? fmt(n) : "–"}</b>
        {n > 0 && <small>{p}%</small>}
      </td>
    );
  };

  return (
    <div className="mx-block">
      <div className="mx-head">
        <h3>President</h3>
        <LeadChip
          name={headLeader !== null ? sorted[headLeader].name : null}
          share={headLeader !== null ? pct(sorted[headLeader].n[primary], scopes[primary].cast) : 0}
          tied={tied}
          cast={scopes[primary].cast}
        />
      </div>
      <div className="mx-scroll">
        <table className="mx">
          <thead>
            <tr>
              <th scope="col">Candidate</th>
              {cols.map((c) => (
                <th scope="col" key={c.key}>
                  {c.label}
                  <small>
                    {fmt(scopes[c.key].cast)} {scopes[c.key].cast === 1 ? "vote" : "votes"}
                  </small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.map((r, i) => (
              <tr key={r.name}>
                <th scope="row">
                  <span className="dot" style={{ background: r.color }} aria-hidden="true" />
                  {r.name}
                  {r.party && <small>{r.party}</small>}
                </th>
                {cols.map((c) => cell(r, c.key, i))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Other write-ins</th>
              {cols.map((c) => (
                <td key={c.key}>{scopes[c.key].other > 0 ? fmt(scopes[c.key].other) : "–"}</td>
              ))}
            </tr>
            <tr>
              <th scope="row">Not sure yet</th>
              {cols.map((c) => (
                <td key={c.key}>{scopes[c.key].undecided > 0 ? fmt(scopes[c.key].undecided) : "–"}</td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="mx-foot">
        Declared aspirants as reported to {PRESIDENTIAL_ASOF}, listed A–Z by surname. The
        IEBC only nominates candidates in May–June 2027.
      </p>
    </div>
  );
}

/* ---------------- Governor / Senator / MP: one area, one race ---------------- */
function RaceTable({
  title,
  where,
  race,
}: {
  title: string;
  where: string;
  race: RaceResult;
}) {
  const li = leaderIndex(race.rows.map((r) => r.n));
  const tied = race.cast > 0 && li === null;
  const top = race.rows.slice(0, 6);

  return (
    <div className="mx-block">
      <div className="mx-head">
        <h3>
          {title} <span className="where">{where}</span>
        </h3>
        <LeadChip
          name={li !== null ? race.rows[li].name : null}
          share={li !== null ? pct(race.rows[li].n, race.cast) : 0}
          tied={tied}
          cast={race.cast}
        />
      </div>

      {top.length === 0 ? (
        <p className="mx-empty">
          {race.cast + race.undecided === 0
            ? "No one has chosen yet — be the first."
            : "No name has been written by 2 or more people yet, so none is shown."}
        </p>
      ) : (
        <table className="mx mx-simple">
          <thead>
            <tr>
              <th scope="col">Candidate</th>
              <th scope="col">Votes</th>
              <th scope="col">Share</th>
            </tr>
          </thead>
          <tbody>
            {top.map((r, i) => (
              <tr key={r.name}>
                <th scope="row">{r.name}</th>
                <td className={i === li ? "lead" : undefined}>
                  <b>{fmt(r.n)}</b>
                </td>
                <td
                  className={i === li ? "lead" : undefined}
                  style={{
                    ["--p" as string]: `${Math.round((r.n / (race.rows[0]?.n || 1)) * 100)}%`,
                    ["--c" as string]: "#d10a0a",
                  }}
                >
                  <small>{pct(r.n, race.cast)}%</small>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <p className="mx-foot">
        {fmt(race.cast)} named someone
        {race.other > 0 && ` · ${fmt(race.other)} other write-in${race.other > 1 ? "s" : ""}`}
        {race.undecided > 0 && ` · ${fmt(race.undecided)} not sure yet`}
      </p>
    </div>
  );
}

/* ------------------------------ The side panel ------------------------------ */
export function PollResultsPanel({
  results,
  loading,
}: {
  results: PollResults | null;
  loading: boolean;
}) {
  if (!results) {
    return (
      <aside className="matrix" aria-busy={loading}>
        <div className="mx-head">
          <h2 className="mx-title">Live results</h2>
        </div>
        <p className="mx-empty">{loading ? "Loading the numbers…" : "Results are not available right now."}</p>
      </aside>
    );
  }

  const { area } = results;

  return (
    <aside className="matrix" aria-busy={loading} aria-live="polite">
      <div className="mx-head">
        <h2 className="mx-title">Live results</h2>
        <span className="mx-total">
          <strong>{fmt(results.total)}</strong> {results.total === 1 ? "response" : "responses"} in Kenya
        </span>
      </div>

      <PresidentMatrix results={results} />

      {area ? (
        <>
          {results.governor && <RaceTable title="Governor" where={area.county.name} race={results.governor} />}
          {results.senator && <RaceTable title="Senator" where={area.county.name} race={results.senator} />}
          {results.mp && area.constituency ? (
            <RaceTable title="MP" where={area.constituency.name} race={results.mp} />
          ) : (
            <div className="mx-block">
              <div className="mx-head">
                <h3>MP</h3>
              </div>
              <p className="mx-empty">Tap a constituency to see its MP race.</p>
            </div>
          )}
        </>
      ) : (
        <div className="mx-block">
          <p className="mx-empty">
            Choose a place on the map to see the <strong>MP</strong>, <strong>Senator</strong> and{" "}
            <strong>Governor</strong> races there.
          </p>
        </div>
      )}

      <p className="mx-method">
        <strong>About these numbers.</strong> An informal poll open to anyone, with one response per
        device. It is not a scientific sample and not an IEBC or official poll, so it shows who is
        supported by the people who chose to take part, not by Kenya. MP, Senator and Governor names
        are written in by voters; a name appears once at least 2 people have written it.
      </p>
    </aside>
  );
}
