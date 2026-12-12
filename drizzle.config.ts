import { defineConfig } from "drizzle-kit";

const host = process.env.DB_HOST ?? "localhost";
const port = Number(process.env.DB_PORT ?? 3306);
const user = encodeURIComponent(process.env.DB_USER ?? "root");
const password = encodeURIComponent(process.env.DB_PASSWORD ?? "");
const database = encodeURIComponent(process.env.DB_NAME ?? "kalam_kudus_apps");

export default defineConfig({
  dialect: "mysql",
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dbCredentials: {
    url: `mysql://${user}:${password}@${host}:${port}/${database}?allowPublicKeyRetrieval=true`,
  },
});
