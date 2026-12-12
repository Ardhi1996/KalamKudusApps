import { mysqlTable, serial, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Sample metadata table to verify Drizzle schema and MySQL migrations.
 */
export const appMeta = mysqlTable("app_meta", {
  id: serial("id").primaryKey(),
  key: varchar("key", { length: 100 }).notNull().unique(),
  value: varchar("value", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});
