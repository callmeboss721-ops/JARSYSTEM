import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

type PoolInstance = InstanceType<typeof Pool>;

const globalForDb = globalThis as typeof globalThis & {
  __jaguarPgPool?: PoolInstance;
  __jaguarDrizzleDb?: NodePgDatabase<typeof schema>;
};

function createPool(): PoolInstance {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL must be set. Did you forget to provision a database?",
    );
  }
  const isLocal =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");
  const wantsSsl =
    !isLocal &&
    !connectionString.includes("sslmode=disable");

  return new Pool({
    connectionString,
    max: 10,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
    statement_timeout: 8000,
    ...(wantsSsl ? { ssl: { rejectUnauthorized: false } } : {}),
  });
}

export function getPool(): PoolInstance {
  if (!globalForDb.__jaguarPgPool) {
    globalForDb.__jaguarPgPool = createPool();
  }
  return globalForDb.__jaguarPgPool;
}

export function getDb(): NodePgDatabase<typeof schema> {
  if (!globalForDb.__jaguarDrizzleDb) {
    globalForDb.__jaguarDrizzleDb = drizzle(getPool(), { schema });
  }
  return globalForDb.__jaguarDrizzleDb;
}

export const pool: PoolInstance = new Proxy({} as PoolInstance, {
  get(_target, prop) {
    const instance = getPool();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export const db: NodePgDatabase<typeof schema> = new Proxy(
  {} as NodePgDatabase<typeof schema>,
  {
    get(_target, prop) {
      const instance = getDb();
      const value = Reflect.get(instance, prop, instance);
      return typeof value === "function" ? value.bind(instance) : value;
    },
  },
);

export * from "./schema";
export type { PoolClient } from "pg";

