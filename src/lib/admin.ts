import { isAdmin } from "@/lib/security";

/**
 * Returns an error Response when the caller may not use the admin API, or
 * null when they may. Admin is OFF until ADMIN_KEY is set.
 */
export async function adminGate(request: Request): Promise<Response | null> {
  if (!process.env.ADMIN_KEY) {
    return Response.json(
      { error: "Admin is switched off. Set ADMIN_KEY in the environment." },
      { status: 503 },
    );
  }
  if (!isAdmin(request)) {
    // A short pause makes guessing the key tediously slow.
    await new Promise((r) => setTimeout(r, 500));
    return Response.json({ error: "That key is not right." }, { status: 401 });
  }
  return null;
}
