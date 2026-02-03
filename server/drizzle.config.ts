import { defineConfig } from "drizzle-kit";

const DATABASE_URL = process.env.DATABASE_URL;

export default defineConfig(
  DATABASE_URL
    ? {
        // PostgreSQL (Supabase/Production)
        schema: "./src/db/schema.postgres.ts",
        out: "./drizzle/postgres",
        dialect: "postgresql",
        dbCredentials: {
          url: DATABASE_URL,
        },
      }
    : {
        // SQLite (Local Development)
        schema: "./src/db/schema.sqlite.ts",
        out: "./drizzle/sqlite",
        dialect: "sqlite",
        dbCredentials: {
          url: "./clawproxy.db",
        },
      }
);
