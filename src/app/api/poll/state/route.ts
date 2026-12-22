import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ensureSchema, getDb } from "@/db";
import { pollVotes } from "@/db/schema";
import { VOTER_COOKIE, getConstituency, getCounty, type MeState } from "@/lib/poll";

export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Has this device already voted — and from where? Locks the ballot in the UI. */
export async function GET() {
  const noStore = { headers: { "Cache-Control": "no-store" } };
  const db = getDb();
  if (!db) {
    return NextResponse.json<MeState>({ enabled: false, voted: false }, noStore);
  }

  const jar = await cookies();
  const id = jar.get(VOTER_COOKIE)?.value;
  if (!id || !UUID_RE.test(id)) {
    return NextResponse.json<MeState>({ enabled: true, voted: false }, noStore);
  }

  try {
    await ensureSchema();
    const [row] = await db.select().from(pollVotes).where(eq(pollVotes.voterId, id)).limit(1);
    if (!row) return NextResponse.json<MeState>({ enabled: true, voted: false }, noStore);

    const county = getCounty(row.countyId);
    const constituency = getConstituency(row.constituencyId);
    return NextResponse.json<MeState>(
      {
        enabled: true,
        voted: true,
        county: county && { id: county.id, name: county.name },
        constituency: constituency && { id: constituency.id, name: constituency.name },
        picks: { mp: row.mp, senator: row.senator, governor: row.governor, president: row.president },
      },
      noStore,
    );
  } catch (err) {
    console.error("[poll/state] failed", err);
    return NextResponse.json<MeState>({ enabled: true, voted: false }, noStore);
  }
}
