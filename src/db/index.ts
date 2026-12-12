import { sql } from "drizzle-orm";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { env } from "../config/env";
import * as schema from "./schema";

export type Database = MySql2Database<typeof schema>;

let poolInstance: mysql.Pool | null = null;
let dbInstance: Database | null = null;

function getPool(): mysql.Pool {
  if (!env.db.host || !env.db.user || !env.db.database) {
    throw new Error("Database environment variables (DB_HOST, DB_USER, DB_NAME) are not set");
  }

  if (!poolInstance) {
    poolInstance = mysql.createPool({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      database: env.db.database,
      waitForConnections: true,
      connectionLimit: 10,
      // Allow RSA public key retrieval for local MySQL caching_sha2_password without TLS
      allowPublicKeyRetrieval: true,
    });
  }

  return poolInstance;
}

/**
 * Returns the shared Drizzle ORM instance backed by a MySQL connection pool.
 */
export function getDb(): Database {
  if (!dbInstance) {
    dbInstance = drizzle(getPool(), { schema, mode: "default" });
  }
  return dbInstance;
}

/**
 * Verifies MySQL connectivity by executing a lightweight SELECT 1 query via Drizzle.
 */
export async function checkDatabaseConnection(): Promise<void> {
  await getDb().execute(sql`SELECT 1`);
}
