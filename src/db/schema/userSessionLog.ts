import { sql } from "drizzle-orm";
import { datetime, int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

/**
 * User session log table for storing active login tokens.
 */
export const userSessionLog = mysqlTable("USER_SESSION_LOG", {
  userSessionLogId: int("USER_SESSION_LOG_ID").autoincrement().primaryKey(),
  token: varchar("TOKEN", { length: 255 }).notNull(),
  refUserId: int("REF_USER_ID").notNull(),
  usrCrt: varchar("USR_CRT", { length: 50 }).default("user"),
  usrUpd: varchar("USR_UPD", { length: 50 }).default("user"),
  dtmCrt: datetime("DTM_CRT").default(sql`CURRENT_TIMESTAMP`),
  dtmUpd: datetime("DTM_UPD").default(sql`CURRENT_TIMESTAMP`),
});

export type UserSessionLog = typeof userSessionLog.$inferSelect;
export type NewUserSessionLog = typeof userSessionLog.$inferInsert;
