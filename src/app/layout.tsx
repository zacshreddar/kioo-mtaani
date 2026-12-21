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

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://zacshreddar.github.io/kioo-mtaani",
  ),
  title: "Kioo Mtaani — Sura Zetu Mtaa Wetu",
  description:
    "Kioo Mtaani by Leo Zypherix: the magazine, the novel Vumbi na Moto, merch and digital art.",
  openGraph: {
    title: "Kioo Mtaani",
    description: "Sura Zetu Mtaa Wetu. Magazine, novel, merch and art.",
    images: ["/cover-magazine.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Kioo Mtaani",
    description: "Sura Zetu Mtaa Wetu. Magazine, novel, merch and art.",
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
