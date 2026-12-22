import { sql } from "drizzle-orm";
import { getDb } from "@/db";

export const dynamic = "force-dynamic";

/**
 * The public pages work without a database, so an unconfigured one is healthy.
 * Only a configured-but-unreachable database counts as a failure.
 */
export async function GET() {
  const db = getDb();
  if (!db) return Response.json({ ok: true, database: "unconfigured" });

  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true, database: "connected" });
  } catch {
    return Response.json({ ok: false, database: "unreachable" }, { status: 500 });
  }
}
