import { NextResponse } from "next/server";
import { and, count, eq, gt } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db";
import { photos } from "@/db/schema";
import { mailConfigured, notifyAddress, sendMail } from "@/lib/mailer";
import { clean, clientIp, hashIp, siteOrigin } from "@/lib/security";

export const dynamic = "force-dynamic";

const MAX_BYTES = 2_500_000; // the browser shrinks photos far below this
const MAX_PENDING = 150; // protects the database from a flood of uploads

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

/** JPEG files start FF D8 FF. The browser always re-encodes to JPEG. */
const isJpeg = (b: Buffer) =>
  b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;

/**
 * Receives a photo from someone who finished the puzzle. It is stored as
 * PENDING and never shown publicly until the owner approves it in /admin.
 */
export async function POST(request: Request) {
  const db = getDb();
  if (!db) {
    return fail("Photo uploads are not switched on yet.", 503);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("That upload was not understood.", 400);
  }

  // Honeypot.
  if (clean(form.get("website"), 50)) return NextResponse.json({ ok: true });

  if (form.get("consent") !== "yes") {
    return fail("Please tick the box to confirm the photo is yours to share.", 400);
  }

  const file = form.get("file");
  if (!(file instanceof File)) return fail("Choose a photo first.", 400);
  if (file.size < 1_000) return fail("That file is too small to be a photo.", 400);
  if (file.size > MAX_BYTES) return fail("That photo is too large.", 413);

  const data = Buffer.from(await file.arrayBuffer());
  if (!isJpeg(data)) return fail("That does not look like a photo.", 400);

  const author = clean(form.get("author"), 40);
  const caption = clean(form.get("caption"), 140);
  const puzzle = clean(form.get("puzzle"), 80);
  const ipHash = hashIp(clientIp(request));

  try {
    await ensureSchema();

    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [{ n: mine }] = await db
      .select({ n: count() })
      .from(photos)
      .where(and(eq(photos.ipHash, ipHash), gt(photos.createdAt, dayAgo)));
    if (mine >= 4) {
      return fail("That is plenty for today — please come back tomorrow.", 429);
    }

    const [{ n: waiting }] = await db
      .select({ n: count() })
      .from(photos)
      .where(eq(photos.status, "pending"));
    if (waiting >= MAX_PENDING) {
      return fail("Our review queue is full right now. Please try again soon.", 429);
    }

    await db.insert(photos).values({
      author: author || null,
      caption: caption || null,
      puzzle: puzzle || null,
      mime: "image/jpeg",
      bytes: data.length,
      data,
      status: "pending",
      ipHash,
    });
  } catch (err) {
    console.error("[photos] insert failed", err);
    return fail("We could not save that photo. Please try again.", 500);
  }

  if (mailConfigured()) {
    try {
      await sendMail({
        to: notifyAddress(),
        subject: "New photo waiting for approval",
        text: [
          "Someone finished the jigsaw and sent in a photo.",
          "",
          `From:    ${author || "(no name)"}`,
          `Caption: ${caption || "(none)"}`,
          "",
          `Review it: ${siteOrigin(request)}/admin`,
        ].join("\n"),
      });
    } catch (err) {
      console.warn("[photos] owner notification failed", err);
    }
  }

  return NextResponse.json({ ok: true });
}
