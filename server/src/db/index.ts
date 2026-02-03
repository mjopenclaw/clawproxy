import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema.js";

const sqlite = new Database("clawproxy.db");

// Create tables if not exist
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

export const db = drizzle(sqlite, { schema });
export { schema };
