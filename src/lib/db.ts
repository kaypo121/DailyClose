import { neon } from "@neondatabase/serverless";
import { requiredEnv } from "@/lib/env";

type SqlClient = ReturnType<typeof neon>;

let _sql: SqlClient | undefined;

/**
 * Server-only SQL client for Neon Postgres.
 *
 * - Uses DATABASE_URL from the server environment.
 * - Never import this from client components or expose DATABASE_URL to the browser.
 * - Uses parameterized tagged-template queries via @neondatabase/serverless.
 * - Fails clearly on first use when DATABASE_URL is missing.
 */
export function getSql(): SqlClient {
  if (!_sql) {
    const databaseUrl = requiredEnv("DATABASE_URL");
    _sql = neon(databaseUrl);
  }
  return _sql;
}
