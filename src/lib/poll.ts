/**
 * The 2027 poll — rules, candidate list and shared types.
 * Safe to import from both server and browser code (no secrets, no database).
 */
import meta from "@/data/kenya-meta.json";

/* ------------------------------------------------------------------ */
/*  Places                                                             */
/* ------------------------------------------------------------------ */

export type County = { id: string; name: string };
export type Constituency = { id: string; name: string; county: string };

export const COUNTIES: County[] = meta.counties;
export const CONSTITUENCIES: Constituency[] = meta.constituencies;

const countyById = new Map(COUNTIES.map((c) => [c.id, c]));
const constituencyById = new Map(CONSTITUENCIES.map((c) => [c.id, c]));

export const getCounty = (id: string) => countyById.get(id);
export const getConstituency = (id: string) => constituencyById.get(id);
export const constituenciesOf = (countyId: string) =>
  CONSTITUENCIES.filter((c) => c.county === countyId);

/* ------------------------------------------------------------------ */
/*  Races                                                              */
/* ------------------------------------------------------------------ */

export type RaceKey = "mp" | "senator" | "governor" | "president";
export const RACE_KEYS: RaceKey[] = ["mp", "senator", "governor", "president"];

/** Which area each race is decided in. */
export const RACE_SCOPE: Record<RaceKey, "constituency" | "county" | "national"> = {
  mp: "constituency",
  senator: "county",
  governor: "county",
  president: "national",
};

export const RACE_LABEL: Record<RaceKey, string> = {
  mp: "Member of Parliament",
  senator: "Senator",
  governor: "Governor",
  president: "President",
};

/** A write-in name is shown publicly only once this many people wrote it. */
export const MIN_PUBLIC_VOTES = 2;

/** Generous, because many phones share one network address. */
export const MAX_VOTES_PER_IP_PER_DAY = 60;

/** Name of the httpOnly cookie that ties one device to one response. */
export const VOTER_COOKIE = "kioo_voter";

/* ------------------------------------------------------------------ */
/*  Presidential aspirants                                             */
/*                                                                     */
/*  Declared bids reported by several outlets up to December 2026.     */
/*  Alphabetical by surname — not by popularity — and nobody is on the */
/*  ballot until the IEBC clears nominations (29 May – 11 June 2027).  */
/*  Anyone missing can be written in and joins the list at 2 votes.    */
/* ------------------------------------------------------------------ */

export const PRESIDENTIAL_ASOF = "December 2026";

const RAW_PRESIDENTIAL: { name: string; party?: string }[] = [
  { name: "Rigathi Gachagua", party: "DCP" },
  { name: "Martha Karua", party: "PLP" },
  { name: "David Maraga", party: "UGM" },
  { name: "Fred Matiang'i", party: "Jubilee" },
  { name: "Kalonzo Musyoka", party: "Wiper" },
  { name: "Boniface Mwangi", party: "Ukweli" },
  { name: "Ndindi Nyoro", party: "PPK" },
  { name: "Okiya Omtatah" },
  { name: "Eliud Owalo", party: "PPP" },
  { name: "William Ruto", party: "UDA" },
  { name: "Edwin Sifuna", party: "Linda Mwananchi" },
  { name: "Eugene Wamalwa", party: "DAP-K" },
  { name: "Jimi Wanjigi", party: "Safina" },
];

// A neutral categorical palette — deliberately not party colours.
const PALETTE = [
  "#e6194b", "#3cb44b", "#ffd23f", "#4f7cff", "#f58231", "#b455e0", "#2ec4c4",
  "#f06bc0", "#a6d936", "#ff9aa2", "#1b998b", "#c7b2ff", "#b5835a",
];

export const nameKey = (s: string) => s.toLowerCase().replace(new RegExp("[^\\p{L}]", "gu"), "");

export type Presidential = {
  name: string;
  party?: string;
  color: string;
  /** Short forms accepted when someone types "ruto" or "kalonzo". */
  aliases: string[];
};

const firstKey = (n: string) => nameKey(n.split(" ")[0]);
const lastKey = (n: string) => nameKey(n.split(" ").slice(-1)[0]);

export const PRESIDENTIAL: Presidential[] = RAW_PRESIDENTIAL.map((p, i) => {
  const others = RAW_PRESIDENTIAL.filter((o) => o !== p);
  const aliases = [firstKey(p.name), lastKey(p.name)].filter(
    (k) => !others.some((o) => firstKey(o.name) === k || lastKey(o.name) === k),
  );
  return { ...p, color: PALETTE[i % PALETTE.length], aliases };
});

export const WRITE_IN_COLOR = "#8d8d8d";

const presidentialByName = new Map(PRESIDENTIAL.map((p) => [p.name, p]));
export const getPresidential = (name: string) => presidentialByName.get(name);
export const presidentColor = (name: string | null | undefined) =>
  (name && presidentialByName.get(name)?.color) || WRITE_IN_COLOR;

/* ------------------------------------------------------------------ */
/*  Names                                                              */
/* ------------------------------------------------------------------ */

const NAME_CHARS = new RegExp("^[\\p{L}][\\p{L}'.\\- ]*$", "u");
const HAS_LETTER = new RegExp("\\p{L}", "u");
const CAP_START = new RegExp("(^|-)(\\p{L})", "gu");

/**
 * Turns whatever someone typed into one canonical spelling, so "john  KAMAU"
 * and "John Kamau" count as the same person. Returns null if it does not look
 * like a real person's name (needs 2–5 words, letters only, no digits or links).
 */
export function normalizeName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw
    .normalize("NFC")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
  if (s.length < 5 || s.length > 48) return null;
  if (!NAME_CHARS.test(s)) return null;
  const words = s.split(" ");
  if (words.length < 2 || words.length > 5) return null;
  if (words.some((w) => !HAS_LETTER.test(w))) return null;
  if (nameKey(s).length < 5) return null;

  return words
    .map((w, i) => {
      const lower = w.toLowerCase();
      if (i > 0 && lower === "wa") return "wa"; // Kikuyu "wa", as in Mwangi wa Iria
      return lower.replace(CAP_START, (_m, a: string, b: string) => a + b.toUpperCase());
    })
    .join(" ");
}

/** Like normalizeName, but "Ruto" or "kalonzo" resolve to the listed aspirant. */
export function canonicalPresident(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const k = nameKey(raw);
  if (!k) return null;
  for (const p of PRESIDENTIAL) {
    if (k === nameKey(p.name) || p.aliases.includes(k)) return p.name;
  }
  return normalizeName(raw);
}

/* ------------------------------------------------------------------ */
/*  Shared response shapes                                             */
/* ------------------------------------------------------------------ */

export type ScopeKey = "constituency" | "county" | "national";

export type RaceResult = {
  /** People who named someone in this race. */
  cast: number;
  undecided: number;
  /** Write-ins not yet shown by name (fewer than MIN_PUBLIC_VOTES). */
  other: number;
  rows: { name: string; n: number }[];
};

export type PresidentRow = {
  name: string;
  party?: string;
  color: string;
  preset: boolean;
  n: Record<ScopeKey, number>;
};

export type ScopeTotals = { cast: number; undecided: number; other: number; responses: number };

export type PollResults = {
  asOf: string;
  total: number;
  area: {
    county: { id: string; name: string };
    constituency: { id: string; name: string } | null;
  } | null;
  president: { rows: PresidentRow[]; scopes: Record<ScopeKey, ScopeTotals> };
  governor: RaceResult | null;
  senator: RaceResult | null;
  mp: RaceResult | null;
};

export type AreaCount = { n: number; lead: string | null };

export type PollSummary = {
  total: number;
  byCounty: Record<string, AreaCount>;
  byConstituency: Record<string, AreaCount>;
};

export type MeState = {
  enabled: boolean;
  voted: boolean;
  county?: { id: string; name: string };
  constituency?: { id: string; name: string };
  picks?: Record<RaceKey, string | null>;
};
