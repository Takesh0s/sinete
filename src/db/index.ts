import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool, type PoolConfig } from "pg";
import * as schema from "./schema";

export type Database = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __sinetePool?: Pool; __sineteDb?: Database };

export function connectionString(): string {
  const url =
    process.env.NODE_ENV === "test" ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL não configurada. Copie .env.example para .env.");
  return url;
}

const MANAGED_HOSTS = /\.(neon\.tech|supabase\.co|supabase\.com)$/;

/**
 * Pool settings for a connection string. TLS always verifies the server certificate:
 * Neon uses a publicly trusted certificate, while Supabase signs its own, so its CA
 * (Database settings › SSL configuration) goes in DATABASE_CA_CERT. The `sslmode` of the URL
 * is replaced by these settings, so a copied `sslmode=require` cannot weaken them.
 */
export function poolConfig(raw: string, ca = process.env.DATABASE_CA_CERT): PoolConfig {
  const url = new URL(raw);
  const mode = url.searchParams.get("sslmode");
  url.searchParams.delete("sslmode");
  const pem = ca?.replace(/\\n/g, "\n").trim() || undefined;
  const tls = mode !== "disable" && (mode != null || MANAGED_HOSTS.test(url.hostname) || !!pem);
  return {
    connectionString: url.toString(),
    max: 10,
    ssl: tls ? (pem ? { ca: pem } : true) : undefined,
  };
}

export function getPool(): Pool {
  if (!globalForDb.__sinetePool) {
    globalForDb.__sinetePool = new Pool(poolConfig(connectionString()));
  }
  return globalForDb.__sinetePool;
}

/** Lazily created so `next build` never needs a database connection. */
export function getDb(): Database {
  if (!globalForDb.__sineteDb) globalForDb.__sineteDb = drizzle(getPool(), { schema });
  return globalForDb.__sineteDb;
}

export const db = new Proxy({} as Database, {
  get(_target, prop) {
    const real = getDb() as unknown as Record<string | symbol, unknown>;
    const value = real[prop];
    return typeof value === "function" ? (value as (...a: unknown[]) => unknown).bind(real) : value;
  },
});

export { schema };
