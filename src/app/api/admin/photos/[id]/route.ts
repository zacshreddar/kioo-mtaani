import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { photos } from "@/db/schema";
import { adminGate } from "@/lib/admin";

export const dynamic = "force-dynamic";

const STATUSES = new Set(["approved", "rejected", "pending"]);

async function parseId(ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/** Approve, reject or un-approve a photo. Approved ones join the slideshow. */
export async function PATCH(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const denied = await adminGate(request);
  if (denied) return denied;

  const id = await parseId(ctx);
  const db = getDb();
  if (!id || !db) return Response.json({ error: "Not found." }, { status: 404 });

  let body: { status?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  if (!body.status || !STATUSES.has(body.status)) {
    return Response.json({ error: "Unknown status." }, { status: 400 });
  }

  try {
    const updated = await db
      .update(photos)
      .set({
        status: body.status,
        approvedAt: body.status === "approved" ? new Date() : null,
      })
      .where(eq(photos.id, id))
      .returning({ id: photos.id });

    if (!updated.length) return Response.json({ error: "Not found." }, { status: 404 });

    revalidatePath("/"); // slideshow updates straight away
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[admin/photos] patch failed", err);
    return Response.json({ error: "Could not update that." }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const denied = await adminGate(request);
  if (denied) return denied;

  const id = await parseId(ctx);
  const db = getDb();
  if (!id || !db) return Response.json({ error: "Not found." }, { status: 404 });

  try {
    await db.delete(photos).where(eq(photos.id, id));
    revalidatePath("/");
    return Response.json({ ok: true });
  } catch (err) {
    console.error("[admin/photos] delete failed", err);
    return Response.json({ error: "Could not delete that." }, { status: 500 });
  }
}
