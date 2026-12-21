import { db } from "@/db";
import { products } from "@/db/schema";
import { ART, MERCH } from "@/lib/site";

let seeded = false;

/**
 * Idempotent bootstrap: fills the catalogue the first time the page is
 * rendered so the merch / art grids are served straight from Postgres.
 */
export async function ensureCatalogueSeeded() {
  if (seeded) return;
  try {
    const existing = await db.select({ id: products.id }).from(products).limit(1);
    if (existing.length === 0) {
      const rows = [...MERCH, ...ART].map((p, i) => ({
        slug: p.slug,
        name: p.name,
        kind: p.kind,
        price: p.price,
        image: p.image ?? null,
        variant: p.variant ?? null,
        position: i,
      }));
      await db.insert(products).values(rows).onConflictDoNothing();
    }
    seeded = true;
  } catch (err) {
    // Never let a transient DB hiccup blank the page — the grids fall back
    // to the static seed data in that case.
    console.error("[seed] catalogue bootstrap failed", err);
  }
}
