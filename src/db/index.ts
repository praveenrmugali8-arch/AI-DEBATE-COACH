import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// The platform is fully client-side rendered and persists data in localStorage,
// so the PostgreSQL connection is OPTIONAL for Vercel deployments.
// If DATABASE_URL is provided (e.g. via Vercel Postgres / Neon), we use it;
// otherwise the app runs standalone with the in-browser data store.
const databaseUrl = process.env.DATABASE_URL;

export const pool: Pool | null = databaseUrl
  ? new Pool({
      connectionString: databaseUrl,
    })
  : null;

export const db = pool ? drizzle(pool) : null;

export function isDbConfigured(): boolean {
  return !!db && !!pool;
}
