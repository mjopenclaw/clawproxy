import { drizzle as drizzleSqlite } from "drizzle-orm/better-sqlite3";
import { drizzle as drizzlePostgres } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import Database from "better-sqlite3";
import * as sqliteSchema from "./schema.sqlite.js";
import * as postgresSchema from "./schema.postgres.js";

const DATABASE_URL = process.env.DATABASE_URL;

// Determine which database to use
export const isPostgres = !!DATABASE_URL;

// Use any type for cross-database compatibility
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let db: any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let schema: any;

if (isPostgres) {
  // PostgreSQL (Supabase/Production)
  console.log("🐘 Using PostgreSQL database");
  const client = postgres(DATABASE_URL!);
  db = drizzlePostgres(client, { schema: postgresSchema });
  schema = postgresSchema;
} else {
  // SQLite (Local Development)
  console.log("📦 Using SQLite database (local development)");
  const sqlite = new Database("clawproxy.db");
  
  // Create tables if not exist (SQLite only)
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS requests (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL CHECK(type IN ('approval', 'choice', 'text')),
      content TEXT NOT NULL,
      options TEXT,
      required_responses INTEGER NOT NULL DEFAULT 1,
      deadline INTEGER,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'closed', 'expired')),
      final_answer TEXT,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS responses (
      id TEXT PRIMARY KEY,
      request_id TEXT NOT NULL REFERENCES requests(id),
      answer TEXT NOT NULL,
      responded_at INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_responses_request_id ON responses(request_id);
    CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);
  `);
  
  db = drizzleSqlite(sqlite, { schema: sqliteSchema });
  schema = sqliteSchema;
}

export { db, schema };
