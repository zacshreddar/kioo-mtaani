import { NextResponse } from "next/server";
import { and, count, eq, gt } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db";
import { supporters } from "@/db/schema";
import { thankYouEmail } from "@/lib/emails";
import { mailConfigured, notifyAddress, sendMail } from "@/lib/mailer";
import { randomProverb } from "@/lib/proverbs";
import {
  EMAIL_RE,
  MPESA_CODE_RE,
  clean,
  clientIp,
  hashIp,
  siteOrigin,
} from "@/lib/security";

export const dynamic = "force-dynamic";

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

/**
 * Sends the supporter a thank-you email with a proverb.
 *
 * Pochi la Biashara cannot tell a website that a payment happened, and M-Pesa
 * never shares a payer's email — so the payer types their email and the
 * confirmation code from their M-Pesa SMS. The code is unique (one payment,
 * one email), rate limits stop anyone using this to spam an inbox, and every
 * request is copied to the owner so codes can be checked against the statement.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("That request was not understood.", 400);
  }

  // Honeypot: real people never see or fill this field.
  if (clean(body.website, 50)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 60);
  const email = clean(body.email, 254).toLowerCase();
  const code = clean(body.code, 24).toUpperCase().replace(/\s/g, "");

  if (!EMAIL_RE.test(email)) {
    return fail("That email address does not look right.", 400);
  }
  if (!MPESA_CODE_RE.test(code)) {
    return fail(
      "The M-Pesa code is 10 letters and numbers, from your payment SMS (for example QGH7A1B2CD).",
      400,
    );
  }

  const db = getDb();
  if (!mailConfigured() || !db) {
    return fail(
      "Thank-you emails are not switched on yet. Your support still means a lot — asante!",
      503,
    );
  }

  const ipHash = hashIp(clientIp(request));
  let rowId: number | undefined;

  try {
    await ensureSchema();

    const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [{ n: fromIp }] = await db
      .select({ n: count() })
      .from(supporters)
      .where(and(eq(supporters.ipHash, ipHash), gt(supporters.createdAt, hourAgo)));
    if (fromIp >= 5) {
      return fail("That is a lot of requests — please try again in an hour.", 429);
    }

    const [{ n: toEmail }] = await db
      .select({ n: count() })
      .from(supporters)
      .where(and(eq(supporters.email, email), gt(supporters.createdAt, dayAgo)));
    if (toEmail >= 2) {
      return fail("A thank-you note is already on its way to that address.", 429);
    }

    const proverb = randomProverb();

    const inserted = await db
      .insert(supporters)
      .values({ name: name || null, email, code, proverb: proverb.text, ipHash })
      .onConflictDoNothing({ target: supporters.code })
      .returning({ id: supporters.id });

    if (!inserted.length) {
      return fail(
        "That M-Pesa code has already been used. Each payment gets one thank-you.",
        409,
      );
    }
    rowId = inserted[0].id;

    const siteUrl = siteOrigin(request);
    const mail = thankYouEmail({ name, proverb, siteUrl });

    await sendMail({ to: email, ...mail });

    // Owner copy — best effort, never blocks the supporter's confirmation.
    try {
      await sendMail({
        to: notifyAddress(),
        subject: `New supporter — ${code}`,
        text: [
          "Someone asked for a thank-you note after paying.",
          "",
          `Name:   ${name || "(not given)"}`,
          `Email:  ${email}`,
          `Code:   ${code}`,
          "",
          "Check this code against your Pochi la Biashara statement.",
          "",
          `Proverb sent: "${proverb.text}" — ${proverb.origin}`,
        ].join("\n"),
      });
    } catch (err) {
      console.warn("[support] owner notification failed", err);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[support] failed", err);
    // The email did not go out, so free the code and let them retry.
    if (rowId !== undefined) {
      try {
        await db.delete(supporters).where(eq(supporters.id, rowId));
      } catch {
        /* nothing more to do */
      }
    }
    return fail(
      "We could not send the email just now. Please try again in a minute.",
      502,
    );
  }
}
