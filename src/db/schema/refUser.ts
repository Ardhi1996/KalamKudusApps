import { sql } from "drizzle-orm";
import { datetime, int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

/**
 * Reference user table for storing registered user accounts.
 */
export const refUser = mysqlTable("REF_USER", {
  refUserId: int("REF_USER_ID").autoincrement().primaryKey(),
  username: varchar("USERNAME", { length: 50 }).notNull(),
  email: varchar("EMAIL", { length: 200 }).notNull().unique(),
  password: varchar("PASSWORD", { length: 255 }).notNull(),
  usrCrt: varchar("USR_CRT", { length: 50 }).default("user"),
  usrUpd: varchar("USR_UPD", { length: 50 }).default("user"),
  dtmCrt: datetime("DTM_CRT").default(sql`CURRENT_TIMESTAMP`),
  dtmUpd: datetime("DTM_UPD").default(sql`CURRENT_TIMESTAMP`),
});

export type RefUser = typeof refUser.$inferSelect;
export type NewRefUser = typeof refUser.$inferInsert;
