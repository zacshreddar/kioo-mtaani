import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";

/**
 * Email over plain SMTP, so it works with a Gmail account and no domain.
 *
 *   SMTP_USER   kioomtaani@gmail.com
 *   SMTP_PASS   a Google "App password" (Google Account -> Security -> 2-Step
 *               Verification -> App passwords). Spaces are ignored.
 *
 * Optional: SMTP_HOST (default smtp.gmail.com), SMTP_PORT (default 465),
 * MAIL_FROM, NOTIFY_EMAIL (where owner alerts go).
 *
 * MAIL_DRY_RUN=1 prints each email to the server log instead of sending it —
 * for trying the flow without credentials.
 */

export type Mail = {
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

const dryRun = () => process.env.MAIL_DRY_RUN === "1";

export function mailConfigured(): boolean {
  return dryRun() || Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

let cached: Transporter | null = null;

function transport(): Transporter {
  if (cached) return cached;

  if (dryRun()) {
    cached = nodemailer.createTransport({ jsonTransport: true });
    return cached;
  }

  const port = Number(process.env.SMTP_PORT || 465);
  cached = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: (process.env.SMTP_PASS || "").replace(/\s+/g, ""),
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return cached;
}

export function fromAddress(): string {
  return (
    process.env.MAIL_FROM ||
    `Kioo Mtaani <${process.env.SMTP_USER || "kioomtaani@gmail.com"}>`
  );
}

/** Where "new supporter" and "new photo" alerts are sent. */
export function notifyAddress(): string {
  return process.env.NOTIFY_EMAIL || "kioomtaani@gmail.com";
}

export async function sendMail(mail: Mail): Promise<void> {
  const info = await transport().sendMail({ from: fromAddress(), ...mail });
  if (dryRun()) console.log("[mail:dry-run]", String(info.message));
}
