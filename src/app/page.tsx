import { asc } from "drizzle-orm";
import { db } from "@/db";
import { products, type Product } from "@/db/schema";
import { SiteProvider } from "@/components/site-ui";
import {
  AlbumsSection,
  BookSection,
  Footer,
  Header,
  Hero,
  MagazineSection,
} from "@/components/sections";
import {
  ContactSection,
  OrderSection,
  PrintsSection,
  ShirtsSection,
} from "@/components/shop";
import { ensureCatalogueSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

async function loadCatalogue(): Promise<Product[]> {
  try {
    await ensureCatalogueSeeded();
    return await db
      .select()
      .from(products)
      .orderBy(asc(products.position), asc(products.id));
  } catch (err) {
    console.error("[page] catalogue read failed", err);
    return [];
  }
}

export default async function HomePage() {
  const catalogue = await loadCatalogue();
  const merch = catalogue.filter((p) => p.kind === "merch");
  const art = catalogue.filter((p) => p.kind === "art");

  return (
    <SiteProvider>
      <Header />
      <main id="top">
        <Hero />
        <MagazineSection />
        <AlbumsSection />
        <BookSection />
        <ShirtsSection items={merch} />
        <PrintsSection items={art} />
        <OrderSection />
        <ContactSection />
      </main>
      <Footer />
    </SiteProvider>
  );
}
