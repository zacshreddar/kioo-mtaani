import { randomUUID } from "crypto";
import { count, eq, gt, and } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ensureSchema, getDb } from "@/db";
import { pollVotes } from "@/db/schema";
import {
  MAX_VOTES_PER_IP_PER_DAY,
  RACE_LABEL,
  VOTER_COOKIE,
  canonicalPresident,
  getConstituency,
  getCounty,
  normalizeName,
  type RaceKey,
} from "@/lib/poll";
import { clean, clientIp, hashIp } from "@/lib/security";

export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/**
 * Records one person's poll response.
 *
 * One device, one place, one response: the voter id lives in an httpOnly cookie
 * and is unique in the table. The county is looked up from the constituency
 * here on the server, so it can never disagree with it. Open polls cannot stop
 * a determined person clearing cookies — a per-network daily cap slows that
 * down, and the page says plainly that this is an informal poll.
 */
export async function POST(request: Request) {
  if (!(request.headers.get("content-type") || "").includes("application/json")) {
    return fail("That request was not understood.", 415);
  }
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("That request was not understood.", 400);
  }

  // Honeypot.
  if (clean(body.website, 50)) return NextResponse.json({ ok: true });

  const constituency = getConstituency(String(body.constituency ?? ""));
  if (!constituency) return fail("Tap your constituency on the map first.", 400);
  const county = getCounty(constituency.county);
  if (!county) return fail("Tap your constituency on the map first.", 400);

  const picks: Record<RaceKey, string | null> = {
    mp: null,
    senator: null,
    governor: null,
    president: null,
  };
  for (const race of ["mp", "senator", "governor", "president"] as RaceKey[]) {
    const raw = body[race];
    if (raw === null || raw === undefined || String(raw).trim() === "") continue;
    const name = race === "president" ? canonicalPresident(raw) : normalizeName(raw);
    if (!name) {
      return fail(
        `For ${RACE_LABEL[race]}, please write a first and last name using letters only (for example Jane Wanjiku).`,
        400,
      );
    }
    picks[race] = name;
  }
  if (!Object.values(picks).some(Boolean)) {
    return fail("Choose at least one person to support, or press Back.", 400);
  }

  const db = getDb();
  if (!db) return fail("The poll is not switched on yet.", 503);

  const jar = await cookies();
  const existingCookie = jar.get(VOTER_COOKIE)?.value;
  const voterId = existingCookie && UUID_RE.test(existingCookie) ? existingCookie : randomUUID();
  const ipHash = hashIp(clientIp(request));

  try {
    await ensureSchema();

    const [prior] = await db
      .select({ constituencyId: pollVotes.constituencyId, countyId: pollVotes.countyId })
      .from(pollVotes)
      .where(eq(pollVotes.voterId, voterId))
      .limit(1);
    if (prior) {
      const c = getConstituency(prior.constituencyId);
      return fail(
        `You have already voted${c ? ` from ${c.name}` : ""}. Each person can choose one place only.`,
        409,
      );
    }

    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [{ n }] = await db
      .select({ n: count() })
      .from(pollVotes)
      .where(and(eq(pollVotes.ipHash, ipHash), gt(pollVotes.createdAt, dayAgo)));
    if (n >= MAX_VOTES_PER_IP_PER_DAY) {
      return fail("Too many votes from this network today. Please try again tomorrow.", 429);
    }

    const inserted = await db
      .insert(pollVotes)
      .values({
        voterId,
        countyId: county.id,
        constituencyId: constituency.id,
        ...picks,
        ipHash,
      })
      .onConflictDoNothing({ target: pollVotes.voterId })
      .returning({ id: pollVotes.id });

    if (!inserted.length) {
      return fail("You have already voted. Each person can choose one place only.", 409);
    }
  } catch (err) {
    console.error("[poll/vote] failed", err);
    return fail("We could not save your vote. Please try again.", 500);
  }

  const res = NextResponse.json({
    ok: true,
    county: { id: county.id, name: county.name },
    constituency: { id: constituency.id, name: constituency.name },
    picks,
  });
  res.cookies.set(VOTER_COOKIE, voterId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 400,
  });
  return res;
}
