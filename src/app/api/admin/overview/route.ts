import { desc } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db";
import { photos, supporters } from "@/db/schema";
import { adminGate } from "@/lib/admin";

export const dynamic = "force-dynamic";

/** Everything the /admin page needs: recent photos and recent supporters. */
export async function GET(request: Request) {
  const denied = await adminGate(request);
  if (denied) return denied;

  const db = getDb();
  if (!db) {
    return Response.json({ error: "No database is connected." }, { status: 503 });
  }

  try {
    await ensureSchema();

    const photoRows = await db
      .select({
        id: photos.id,
        author: photos.author,
        caption: photos.caption,
        puzzle: photos.puzzle,
        status: photos.status,
        bytes: photos.bytes,
        createdAt: photos.createdAt,
        approvedAt: photos.approvedAt,
      })
      .from(photos)
      .orderBy(desc(photos.createdAt))
      .limit(100);

    const supporterRows = await db
      .select({
        id: supporters.id,
        name: supporters.name,
        email: supporters.email,
        code: supporters.code,
        createdAt: supporters.createdAt,
      })
      .from(supporters)
      .orderBy(desc(supporters.createdAt))
      .limit(50);

    return Response.json({ photos: photoRows, supporters: supporterRows });
  } catch (err) {
    console.error("[admin/overview] failed", err);
    return Response.json({ error: "Could not load that." }, { status: 500 });
  }
}
