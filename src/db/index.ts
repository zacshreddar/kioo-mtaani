import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

type Db = ReturnType<typeof drizzle>;

const g = globalThis as typeof globalThis & {
  __kiooPool?: Pool;
  __kiooDb?: Db;
  __kiooSchemaReady?: Promise<void>;
};

/** True when a Postgres connection string is configured. */
export function hasDatabase(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

/**
 * Lazy pool. Returns null when DATABASE_URL is missing so the public pages
 * still build and render — only the features that need storage switch off.
 *
 * `max` is deliberately small: on Vercel every serverless instance gets its
 * own pool, and a big one would exhaust a free-tier Postgres very quickly.
 */
export function getPool(): Pool | null {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  if (!g.__kiooPool) {
    g.__kiooPool = new Pool({
      connectionString: url,
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 8_000,
    });
    // An idle-client error must never crash the function.
    g.__kiooPool.on("error", (err) => console.error("[pg] pool error", err));
  }
  return g.__kiooPool;
}

export function getDb(): Db | null {
  const pool = getPool();
  if (!pool) return null;
  if (!g.__kiooDb) g.__kiooDb = drizzle(pool);
  return g.__kiooDb;
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS photos (
  id          serial PRIMARY KEY,
  author      text,
  caption     text,
  puzzle      text,
  mime        text NOT NULL DEFAULT 'image/jpeg',
  bytes       integer NOT NULL,
  data        bytea NOT NULL,
  status      text NOT NULL DEFAULT 'pending',
  ip_hash     text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz
);
CREATE TABLE IF NOT EXISTS supporters (
  id         serial PRIMARY KEY,
  name       text,
  email      text NOT NULL,
  code       text NOT NULL,
  proverb    text,
  ip_hash    text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT supporters_code_unique UNIQUE (code)
);
CREATE TABLE IF NOT EXISTS poll_votes (
  id              serial PRIMARY KEY,
  voter_id        text NOT NULL,
  county_id       text NOT NULL,
  constituency_id text NOT NULL,
  mp              text,
  senator         text,
  governor        text,
  president       text,
  ip_hash         text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT poll_votes_voter_id_unique UNIQUE (voter_id)
);
CREATE INDEX IF NOT EXISTS poll_votes_county_idx ON poll_votes (county_id);
CREATE INDEX IF NOT EXISTS poll_votes_constituency_idx ON poll_votes (constituency_id);
CREATE INDEX IF NOT EXISTS poll_votes_ip_idx ON poll_votes (ip_hash, created_at);
`;

/**
 * Creates the tables if they are missing. Runs once per server instance, so a
 * brand-new Vercel + Neon deploy works without anyone running a migration.
 */
export function ensureSchema(): Promise<void> {
  const pool = getPool();
  if (!pool) return Promise.resolve();
  if (!g.__kiooSchemaReady) {
    g.__kiooSchemaReady = (async () => {
      try {
        await pool.query(SCHEMA_SQL);
      } catch (err) {
        // Two cold starts racing on CREATE TABLE can collide; one retry settles it.
        await new Promise((r) => setTimeout(r, 400));
        await pool.query(SCHEMA_SQL);
        console.warn("[db] schema created on retry", (err as Error).message);
      }
    })().catch((err) => {
      g.__kiooSchemaReady = undefined; // let the next request try again
      throw err;
    });
  }
  return g.__kiooSchemaReady;
}
