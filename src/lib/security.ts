import { createHash, timingSafeEqual } from "crypto";

/** Best-effort client address. Vercel sets x-forwarded-for. */
export function clientIp(request: Request): string {
  const xff = request.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "unknown";
}

/**
 * One-way hash for rate limiting. The raw address is never written to the
 * database, so a leaked table does not leak anyone's IP.
 */
export function hashIp(ip: string): string {
  const salt = process.env.ADMIN_KEY || process.env.IP_SALT || "kioo-mtaani";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

const digest = (s: string) => createHash("sha256").update(s).digest();

/** Constant-time check of the x-admin-key header against ADMIN_KEY. */
export function isAdmin(request: Request): boolean {
  const key = process.env.ADMIN_KEY;
  if (!key) return false;
  const given = request.headers.get("x-admin-key") ?? "";
  return timingSafeEqual(digest(given), digest(key));
}

/** Strip control characters, collapse whitespace, cap the length. */
export function clean(value: unknown, max: number): string {
  return String(value ?? "")
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;

/** M-Pesa confirmation codes are 10 upper-case letters and digits. */
export const MPESA_CODE_RE = /^[A-Z0-9]{10}$/;

export function siteOrigin(request: Request): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL;
  if (env) return env.replace(/\/$/, "");
  const prod = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (prod) return `https://${prod}`;
  try {
    return new URL(request.url).origin;
  } catch {
    return "http://localhost:3000";
  }
}
