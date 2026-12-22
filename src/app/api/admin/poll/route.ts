import { ensureSchema, getPool } from "@/db";
import { adminGate } from "@/lib/admin";
import { RACE_KEYS, canonicalPresident, normalizeName, type RaceKey } from "@/lib/poll";

export const dynamic = "force-dynamic";

// Column names come from this whitelist — never from the request.
const COLUMN: Record<RaceKey, string> = {
  mp: "mp",
  senator: "senator",
  governor: "governor",
  president: "president",
};

/** The most-written names per race, so you can spot typos and trolling. */
export async function GET(request: Request) {
  const denied = await adminGate(request);
  if (denied) return denied;

  const pool = getPool();
  if (!pool) return Response.json({ error: "No database is connected." }, { status: 503 });

  try {
    await ensureSchema();
    const races: Record<string, { name: string; n: number }[]> = {};
    for (const race of RACE_KEYS) {
      const col = COLUMN[race];
      const r = await pool.query<{ name: string; n: number }>(
        `SELECT ${col} AS name, COUNT(*)::int AS n FROM poll_votes
          WHERE ${col} IS NOT NULL GROUP BY ${col} ORDER BY n DESC, name LIMIT 60`,
      );
      races[race] = r.rows;
    }
    const total = await pool.query<{ n: number }>(`SELECT COUNT(*)::int AS n FROM poll_votes`);
    return Response.json({ total: total.rows[0]?.n ?? 0, races });
  } catch (err) {
    console.error("[admin/poll] load failed", err);
    return Response.json({ error: "Could not load the poll." }, { status: 500 });
  }
}

/**
 * Tidy the names: merge a misspelling into the right one ("rename"), or wipe a
 * name that should not be there ("clear" — those people become "not sure yet").
 */
export async function POST(request: Request) {
  const denied = await adminGate(request);
  if (denied) return denied;

  const pool = getPool();
  if (!pool) return Response.json({ error: "No database is connected." }, { status: 503 });

  let body: { action?: string; race?: string; from?: string; to?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }

  const race = body.race as RaceKey;
  if (!RACE_KEYS.includes(race) || !body.from) {
    return Response.json({ error: "Unknown race or name." }, { status: 400 });
  }
  const col = COLUMN[race];

  try {
    if (body.action === "clear") {
      const r = await pool.query(`UPDATE poll_votes SET ${col} = NULL WHERE ${col} = $1`, [body.from]);
      return Response.json({ ok: true, changed: r.rowCount ?? 0 });
    }
    if (body.action === "rename") {
      const to = race === "president" ? canonicalPresident(body.to) : normalizeName(body.to);
      if (!to) {
        return Response.json({ error: "That is not a valid name (first and last, letters only)." }, { status: 400 });
      }
      const r = await pool.query(`UPDATE poll_votes SET ${col} = $2 WHERE ${col} = $1`, [body.from, to]);
      return Response.json({ ok: true, changed: r.rowCount ?? 0, name: to });
    }
    return Response.json({ error: "Unknown action." }, { status: 400 });
  } catch (err) {
    console.error("[admin/poll] update failed", err);
    return Response.json({ error: "Could not update that." }, { status: 500 });
  }
}
