import { eq } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db";
import { photos } from "@/db/schema";
import { isAdmin } from "@/lib/security";

export const dynamic = "force-dynamic";

const notFound = () => new Response("Not found", { status: 404 });

/**
 * Serves a stored photo. The public only ever gets APPROVED photos; the owner
 * (x-admin-key header) can also preview pending and rejected ones.
 */
export async function GET(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  const n = Number(id);
  if (!Number.isInteger(n) || n < 1) return notFound();

  const db = getDb();
  if (!db) return notFound();

  try {
    await ensureSchema();
    const [row] = await db
      .select({ data: photos.data, mime: photos.mime, status: photos.status })
      .from(photos)
      .where(eq(photos.id, n))
      .limit(1);

    if (!row) return notFound();

    const admin = isAdmin(request);
    if (row.status !== "approved" && !admin) return notFound();

    const publicCopy = row.status === "approved" && !admin;
    return new Response(new Uint8Array(row.data), {
      headers: {
        "Content-Type": row.mime,
        "Content-Length": String(row.data.length),
        "Cache-Control": publicCopy
          ? "public, max-age=3600, s-maxage=3600"
          : "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("[photos/id] failed", err);
    return notFound();
  }
}
