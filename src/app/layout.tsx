import type { Metadata, Viewport } from "next";
import { Inter, Lora } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const lora = Lora({
  subsets: ["latin"],
  weight: ["600", "700"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

// Vercel provides the production hostname, so share previews get the right image.
const origin =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: "Kioo Mtaani — Sura Zetu Mtaa Wetu",
  description:
    "Kioo Mtaani by Leo Zypherix: the magazine, Maad Spannah's mixes, a jigsaw to play, photos of the week and a 2027 poll.",
  openGraph: {
    title: "Kioo Mtaani",
    description: "Sura Zetu Mtaa Wetu. Magazine, mixes, puzzle and photos.",
    images: ["/cover-magazine.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kioo Mtaani",
    description: "Sura Zetu Mtaa Wetu. Magazine, mixes, puzzle and photos.",
    images: ["/cover-magazine.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${lora.variable} ${inter.variable}`}>
      <body>{children}</body>
    </html>
  );
}
