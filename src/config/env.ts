const DEFAULT_PORT = 3000;
const DEFAULT_DB_PORT = 3306;

function parsePort(value: string | undefined, fallback: number, name: string): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0 || parsed > 65535) {
    throw new Error(`Invalid ${name} value: "${value}"`);
  }
  return parsed;
}

/**
 * Application environment configuration loaded from Bun.env.
 */
export const env = {
  nodeEnv: Bun.env.NODE_ENV ?? "development",
  port: parsePort(Bun.env.PORT, DEFAULT_PORT, "3306"),
  db: {
    host: Bun.env.DB_HOST ?? "localhost",
    port: parsePort(Bun.env.DB_PORT, DEFAULT_DB_PORT, "3306"),
    user: Bun.env.DB_USER ?? "ardhi",
    password: Bun.env.DB_PASSWORD ?? "Ujmnjnnio319686174",
    database: Bun.env.DB_NAME ?? "kalam_kudus_apps",
  },
} as const;
