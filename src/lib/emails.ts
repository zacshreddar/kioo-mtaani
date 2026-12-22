import type { Proverb } from "@/lib/proverbs";

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * The thank-you sent to a supporter. Light, table-free-enough and fully
 * inline-styled, because email clients ignore stylesheets.
 */
export function thankYouEmail(opts: {
  name: string;
  proverb: Proverb;
  siteUrl: string;
}) {
  const { proverb, siteUrl } = opts;
  const who = opts.name || "friend";

  const subject = "Asante sana — thank you for supporting Kioo Mtaani";

  const text = [
    `Asante sana, ${who}.`,
    "",
    "Your support keeps Kioo Mtaani going. The magazine, the mixes and the",
    "stories from the mtaa stay free to enjoy because people like you chip in.",
    "",
    "A proverb for you, from somewhere in the world:",
    "",
    proverb.original ? `  ${proverb.original}` : null,
    `  "${proverb.text}"`,
    `  — ${proverb.origin}`,
    "",
    "With gratitude,",
    "Leo Zypherix and the Kioo Mtaani team",
    siteUrl,
    "",
    "You received this because this address was entered on the support form at",
    "Kioo Mtaani. If that was not you, ignore it — nothing else will be sent.",
  ]
    .filter((l): l is string => l !== null)
    .join("\n");

  const html = `<!doctype html>
<html lang="en"><body style="margin:0;padding:0;background:#f5f1e8;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f1e8;padding:28px 12px;">
<tr><td align="center">
  <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid #e6dfcf;">
    <tr><td style="background:#d10a0a;padding:16px 26px;font-family:Georgia,'Times New Roman',serif;font-weight:bold;font-size:20px;letter-spacing:3px;color:#ffffff;">KIOO MTAANI</td></tr>
    <tr><td style="height:6px;line-height:6px;font-size:0;background:linear-gradient(90deg,#000 33%,#d10a0a 33% 66%,#0a8a2a 66%);">&nbsp;</td></tr>
    <tr><td style="padding:34px 30px 8px;font-family:Georgia,'Times New Roman',serif;color:#111111;">
      <div style="font-size:30px;line-height:1.15;font-weight:bold;">Asante sana, ${esc(who)}.</div>
      <p style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.65;color:#333333;margin:18px 0 0;">
        Your support keeps Kioo Mtaani going. The magazine, the mixes and the
        stories from the mtaa stay free to enjoy because people like you chip in.
      </p>
    </td></tr>
    <tr><td style="padding:22px 30px 8px;">
      <div style="border-left:5px solid #d10a0a;background:#faf6ec;padding:20px 22px;">
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#d10a0a;font-weight:bold;">A proverb for you</div>
        ${
          proverb.original
            ? `<div style="font-family:Georgia,'Times New Roman',serif;font-size:17px;line-height:1.5;color:#555555;margin-top:12px;">${esc(proverb.original)}</div>`
            : ""
        }
        <div style="font-family:Georgia,'Times New Roman',serif;font-style:italic;font-size:22px;line-height:1.4;color:#111111;margin-top:8px;">&ldquo;${esc(proverb.text)}&rdquo;</div>
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#777777;margin-top:12px;">&mdash; ${esc(proverb.origin)}</div>
      </div>
    </td></tr>
    <tr><td style="padding:18px 30px 34px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.65;color:#333333;">
      With gratitude,<br>
      <strong>Leo Zypherix</strong> and the Kioo Mtaani team<br>
      <a href="${esc(siteUrl)}" style="color:#d10a0a;">${esc(siteUrl.replace(/^https?:\/\//, ""))}</a>
    </td></tr>
    <tr><td style="padding:16px 30px 24px;border-top:1px solid #eee7d6;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#999999;">
      You received this because this address was entered on the support form at
      Kioo Mtaani. If that was not you, ignore it &mdash; nothing else will be sent.
    </td></tr>
  </table>
</td></tr>
</table>
</body></html>`;

  return { subject, text, html };
}
