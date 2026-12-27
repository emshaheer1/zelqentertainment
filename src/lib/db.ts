import "server-only";
import { Pool, type QueryResultRow } from "pg";
import { getDatabaseUrl } from "@/lib/env";

const globalForDb = globalThis as typeof globalThis & {
  zelqPool?: Pool;
};

export function getPool() {
  if (!globalForDb.zelqPool) {
    globalForDb.zelqPool = new Pool({
      connectionString: getDatabaseUrl(),
      max: 8,
    });
  }
  return globalForDb.zelqPool;
}

export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
) {
  return getPool().query<T>(text, params);
}
