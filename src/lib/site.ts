/**
 * The editorial + shop data for Kioo Mtaani, Issue 01.
 * Mirrors the CONTENT block of the original site exactly.
 */

export const SITE = {
  mpesa: "Pochi la Biashara 0724468750",
  whatsapp: "", // digits only with country code
  email: "kioomtaani@gmail.com",
  instagram: "",
};

export const READER_PAGES = 21;

export type ProductSeed = {
  slug: string;
  name: string;
  kind: "merch" | "art";
  price: number;
  image?: string;
  variant?: "logo" | "white";
};

export const MERCH: ProductSeed[] = [
  { slug: "kioo-mtaani-logo-tee", name: "Kioo Mtaani Logo Tee", kind: "merch", price: 750, variant: "logo" },
  { slug: "crown-of-gold-tee", name: "Crown of Gold Tee", kind: "merch", price: 750, image: "art/crown-of-gold.jpg" },
  { slug: "purple-night-tee", name: "Purple Night Tee", kind: "merch", price: 750, image: "art/purple-night.jpg" },
  { slug: "green-star-tears-tee", name: "Green Star Tears Tee", kind: "merch", price: 750, image: "art/green-star-tears.jpg" },
  { slug: "final-heaven-tee", name: "Final Heaven Tee", kind: "merch", price: 750, image: "art/final-heaven.jpg" },
  { slug: "cynical-tee", name: "Cynical Tee", kind: "merch", price: 750, image: "art/cynical.jpg" },
  { slug: "thirty-six-five-tee", name: "36.5 Tee", kind: "merch", price: 750, image: "art/thirty-six-five.jpg" },
  { slug: "chrome-doberman-tee", name: "Chrome Doberman Tee", kind: "merch", price: 750, image: "art/chrome-doberman.jpg", variant: "white" },
];

export const ART: ProductSeed[] = [
  { slug: "crown-of-gold", name: "Crown of Gold", kind: "art", price: 100, image: "art/crown-of-gold.jpg" },
  { slug: "october-victory", name: "October Victory", kind: "art", price: 100, image: "art/october-victory.jpg" },
  { slug: "world-cup-stamp", name: "World Cup Stamp", kind: "art", price: 100, image: "art/world-cup-stamp.jpg" },
  { slug: "trophy-squad", name: "Trophy Squad", kind: "art", price: 100, image: "art/trophy-squad.jpg" },
  { slug: "purple-night", name: "Purple Night", kind: "art", price: 100, image: "art/purple-night.jpg" },
  { slug: "green-star-tears", name: "Green Star Tears", kind: "art", price: 100, image: "art/green-star-tears.jpg" },
  { slug: "red-dress", name: "Red Dress", kind: "art", price: 100, image: "art/red-dress.jpg" },
  { slug: "final-heaven", name: "Final Heaven", kind: "art", price: 100, image: "art/final-heaven.jpg" },
  { slug: "cynical", name: "Cynical", kind: "art", price: 100, image: "art/cynical.jpg" },
  { slug: "thirty-six-five", name: "36.5°", kind: "art", price: 100, image: "art/thirty-six-five.jpg" },
  { slug: "chrome-doberman", name: "Chrome Doberman", kind: "art", price: 100, image: "art/chrome-doberman.jpg" },
];

export type Album = {
  no: string;
  title: string;
  artist: string;
  when: string;
  blurb: string;
  image: string;
  spotify: string;
};

export const ALBUMS: Album[] = [
  {
    no: "01",
    title: "Alusa Continua",
    artist: "Bien",
    when: "November 2026",
    blurb:
      "This 17-track sophomore solo album surged to #1 on Apple Music Kenya immediately upon release, blending local Kenyan languages, traditional grooves, and international features like 2 Chainz and Alikiba.",
    image: "artists/bien.jpg",
    spotify: "https://open.spotify.com/search/Bien",
  },
  {
    no: "02",
    title: "Roteen",
    artist: "Toxic Lyrikali",
    when: "2026",
    blurb:
      "Ranked as the #4 most-streamed album overall in Kenya on Spotify Wrapped 2026, this breakout project cemented Toxic Lyrikali’s place among the country’s top artists.",
    image: "artists/toxic-lyrikali.jpg",
    spotify: "https://open.spotify.com/search/Toxic%20Lyrikali",
  },
  {
    no: "03",
    title: "Disko",
    artist: "Kodongklan",
    when: "2026",
    blurb:
      "This collective project landed at #8 on Kenya’s year-end Spotify album chart, uniting top Nairobi vocalists and producers for an upbeat, club-ready record.",
    image: "artists/kodongklan.jpg",
    spotify: "https://open.spotify.com/search/Kodongklan",
  },
  {
    no: "04",
    title: "RNB",
    artist: "Bridget Blue",
    when: "2026",
    blurb:
      "Breaking into the top 10 most-streamed albums in Kenya at #9, this smooth vocal project stood out as one of the year’s biggest R&B releases.",
    image: "artists/bridget-blue.jpg",
    spotify: "https://open.spotify.com/search/Bridget%20Blue",
  },
  {
    no: "05",
    title: "Genge Rockstar",
    artist: "Lil Maina",
    when: "December 2026",
    blurb:
      "Released at the start of December, this third studio project revives classic Genge energy for a new generation.",
    image: "artists/lil-maina.jpg",
    spotify: "https://open.spotify.com/search/Lil%20Maina",
  },
  {
    no: "06",
    title: "Wingu la Mapenzi (EP)",
    artist: "Ywaya Tajiri",
    when: "2026",
    blurb:
      "Following the massive success of his hit single “Chai ya Saa Kumi,” this romantic EP quickly climbed to #2 on Apple Music’s Kenya album charts.",
    image: "artists/ywaya-tajiri.jpg",
    spotify: "https://open.spotify.com/search/Ywaya%20Tajiri",
  },
  {
    no: "07",
    title: "The Problem Child (EP)",
    artist: "Otile Brown",
    when: "November 2026",
    blurb:
      "This tight five-track R&B project arrived late in the year to strong replay value.",
    image: "artists/otile-brown.jpg",
    spotify: "https://open.spotify.com/search/Otile%20Brown",
  },
  {
    no: "08",
    title: "Ibrahymn",
    artist: "Octopizzo",
    when: "September 2026",
    blurb:
      "Spanning 14 meditative tracks pressed on vinyl, this album trades bravado for introspective East African rap exploring faith, power, and identity.",
    image: "artists/octopizzo.jpg",
    spotify: "https://open.spotify.com/search/Octopizzo",
  },
  {
    no: "09",
    title: "We Don’t Need Money To Be Rich",
    artist: "Mutoriah",
    when: "2026",
    blurb:
      "Praised by fans and critics as an instant modern classic, this soulful project highlights Mutoriah’s signature live production and songwriting.",
    image: "artists/mutoriah.jpg",
    spotify: "https://open.spotify.com/search/Mutoriah",
  },
];

export const NAV = [
  { href: "#magazine", label: "Magazine" },
  { href: "#albums", label: "Albums" },
  { href: "#book", label: "Book" },
  { href: "#shirts", label: "Merch" },
  { href: "#prints", label: "Art" },
  { href: "#order", label: "Order" },
  { href: "#contact", label: "Contact" },
];

export const SIZES = ["S", "M", "L", "XL", "XXL"];

export const payText = `Pay by M-Pesa to ${SITE.mpesa}. Then send your M-Pesa confirmation and what you ordered (plus your tee size) by ${
  SITE.whatsapp ? "WhatsApp" : "email to " + SITE.email
}, and we'll confirm. Art is sent to you after payment.`;
