const DEFAULT_PORT = 3000;

function parsePort(value: string | undefined): number {
  if (!value) return DEFAULT_PORT;
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed <= 0 || parsed > 65535) {
    throw new Error(`Invalid PORT value: "${value}"`);
  }
  return parsed;
}

/**
 * Application environment configuration loaded from Bun.env.
 */
export const env = {
  nodeEnv: Bun.env.NODE_ENV ?? "development",
  port: parsePort(Bun.env.PORT),
  databaseUrl: Bun.env.DATABASE_URL ?? "",
} as const;
