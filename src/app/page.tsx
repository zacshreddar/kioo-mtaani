import { desc, eq } from "drizzle-orm";
import { ensureSchema, getDb } from "@/db";
import { photos } from "@/db/schema";
import { SiteProvider } from "@/components/site-ui";
import type { FeaturedPhoto } from "@/components/PhotoSlideshow";
import {
  AlbumsSection,
  ContactSection,
  Footer,
  Header,
  Hero,
  MagazineSection,
  MixSection,
  PlaySection,
} from "@/components/sections";
import { PhotosSection, SupportSection } from "@/components/support";

/**
 * Rebuilt at most once a minute — and instantly when a photo is approved or
 * removed in /admin (those routes call revalidatePath("/")).
 */
export const revalidate = 60;

/** The twelve most recently approved photos. Never throws. */
async function loadFeatured(): Promise<FeaturedPhoto[]> {
  const db = getDb();
  if (!db) return [];
  try {
    await ensureSchema();
    return await db
      .select({ id: photos.id, caption: photos.caption, author: photos.author })
      .from(photos)
      .where(eq(photos.status, "approved"))
      .orderBy(desc(photos.approvedAt), desc(photos.id))
      .limit(12);
  } catch (err) {
    console.error("[home] could not load featured photos", err);
    return [];
  }
}

export default async function HomePage() {
  const featured = await loadFeatured();

  return (
    <SiteProvider>
      <Header />
      <main id="top">
        <Hero />
        <MagazineSection />
        <AlbumsSection />
        <MixSection />
        <PlaySection />
        <SupportSection />
        <PhotosSection photos={featured} />
        <ContactSection />
      </main>
      <Footer />
    </SiteProvider>
  );
}
