/**
 * All copy and content for Kioo Mtaani, Issue 01.
 * Edit this file to change what the site says — no other file needs touching.
 */

export const SITE = {
  email: "kioomtaani@gmail.com",
  /** Pochi la Biashara number, as typed into M-Pesa. */
  pochi: "0724468750",
  /** The same number, spaced so it is easy to read aloud. */
  pochiDisplay: "0724 468 750",
};

export const READER_PAGES = 21;

/* ------------------------------------------------------------------ */
/*  Albums of 2026                                                     */
/* ------------------------------------------------------------------ */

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
    blurb: "This tight five-track R&B project arrived late in the year to strong replay value.",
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

/* ------------------------------------------------------------------ */
/*  Maad Spannah — DJ mixes                                             */
/* ------------------------------------------------------------------ */

export const DJ = {
  name: "Maad Spannah",
  aka: "MaadXP",
  nickname: "Mr Vibe Pon Vibe",
  city: "Nairobi, Kenya",
  channel: "https://www.youtube.com/@maadspannah",
  mixcloud: "https://www.mixcloud.com/DJSPANNAH/",
  bio: "A professional disc jockey based in Nairobi — club, corporate, events and radio. Maad Spannah blends diverse genres with contemporary African sounds to keep crowds entertained and dance floors alive.",
};

export type Mix = { id: string; title: string; tag: string };

/**
 * Exactly six, so they lay out as six equal rectangles: 3 across and 2 down on
 * a computer, 2 across and 3 down on a phone. IDs come from his own channel —
 * to swap one, paste the part after "v=" in the YouTube address.
 */
export const MIXES: Mix[] = [
  { id: "LVUvEzT7Iw8", title: "Vibe pon Vibe Mixtape #11 — Tunakubali", tag: "Mixtape" },
  { id: "3gUwCaXxIKc", title: "MAADXP Mix #002 — Trap Dancehall", tag: "Trap Dancehall" },
  { id: "sqhZO-jwKDc", title: "Wakadinali — Sikutambui (Remix)", tag: "Remix" },
  { id: "4TIFmA0QY5M", title: "Mutoriah — βeta (Redrum) M Refix", tag: "Refix" },
  { id: "ZIxVUoyfpGg", title: "Wakadinali — Hizi Stance (Hold Yuh Remix)", tag: "Remix" },
  { id: "i7JdLFSFmIk", title: "Khaligraph Jones — Minimal Pressure (M Extendz)", tag: "Extended" },
];

/* ------------------------------------------------------------------ */
/*  Navigation — absolute paths so it works from every page             */
/* ------------------------------------------------------------------ */

export const NAV = [
  { href: "/#magazine", label: "Magazine" },
  { href: "/#albums", label: "Albums" },
  { href: "/#mix", label: "Mixes" },
  { href: "/puzzle", label: "Puzzle" },
  { href: "/poll", label: "Poll" },
  { href: "/#support", label: "Support" },
  { href: "/#photos", label: "Photos" },
  { href: "/#contact", label: "Contact" },
];

/** Contact form hands off to the visitor's email app. */
export function messageMailto(draft: { name?: string; contact?: string; body?: string }) {
  const subject = draft.name
    ? `Kioo Mtaani — message from ${draft.name}`
    : "Kioo Mtaani — message";
  const lines = [
    draft.name ? `From: ${draft.name}` : null,
    draft.contact ? `Reply to: ${draft.contact}` : null,
    "",
    draft.body || "",
  ]
    .filter((l): l is string => l !== null)
    .join("\n");
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines + "\n")}`;
}
