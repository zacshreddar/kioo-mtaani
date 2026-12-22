import {
  customType,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

/** Postgres bytea <-> Node Buffer. Photos are stored in the database itself. */
const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
});

/**
 * Photos sent in after solving the jigsaw. Nothing is shown publicly until the
 * owner approves it in /admin — `status` is pending | approved | rejected.
 *
 * Keep this in step with ensureSchema() in ./index.ts, which creates the same
 * tables on first request so a fresh deploy needs no migration step.
 */
export const photos = pgTable("photos", {
  id: serial("id").primaryKey(),
  author: text("author"),
  caption: text("caption"),
  /** Title of the puzzle picture they solved. */
  puzzle: text("puzzle"),
  mime: text("mime").notNull().default("image/jpeg"),
  bytes: integer("bytes").notNull(),
  data: bytea("data").notNull(),
  status: text("status").notNull().default("pending"),
  /** Salted hash — the raw IP address is never stored. */
  ipHash: text("ip_hash"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  approvedAt: timestamp("approved_at", { withTimezone: true }),
});

/**
 * People who asked for a thank-you note after paying. The M-Pesa confirmation
 * code is unique, so one payment can only ever trigger one email.
 */
export const supporters = pgTable("supporters", {
  id: serial("id").primaryKey(),
  name: text("name"),
  email: text("email").notNull(),
  code: text("code").notNull().unique(),
  proverb: text("proverb"),
  ipHash: text("ip_hash"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

/**
 * One row per person who took the 2027 poll. `voter_id` comes from a cookie and
 * is unique, so a device gets exactly one response from exactly one place.
 * A null pick means "not sure yet". Names are stored normalised (Title Case).
 */
export const pollVotes = pgTable(
  "poll_votes",
  {
    id: serial("id").primaryKey(),
    voterId: text("voter_id").notNull().unique(),
    countyId: text("county_id").notNull(),
    constituencyId: text("constituency_id").notNull(),
    mp: text("mp"),
    senator: text("senator"),
    governor: text("governor"),
    president: text("president"),
    ipHash: text("ip_hash"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("poll_votes_county_idx").on(t.countyId),
    index("poll_votes_constituency_idx").on(t.constituencyId),
    index("poll_votes_ip_idx").on(t.ipHash, t.createdAt),
  ],
);

export type Photo = typeof photos.$inferSelect;
export type PollVote = typeof pollVotes.$inferSelect;
export type Supporter = typeof supporters.$inferSelect;
