# Patterns

## Membuat Fitur Baru dari Table

Setiap kali membuat table baru, **wajib** dibuatkan ketiganya secara bersamaan:

### 1. Schema — `src/db/schema/<camelCaseName>.ts`
```ts
import { sql } from "drizzle-orm";
import { datetime, int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const <camelCaseName> = mysqlTable("<UPPER_SNAKE_TABLE>", {
  <camelCaseName>Id: int("<UPPER_SNAKE_TABLE>_ID").autoincrement().primaryKey(),
  // ... kolom domain
  usrCrt: varchar("USR_CRT", { length: 50 }).default("user"),
  usrUpd: varchar("USR_UPD", { length: 50 }).default("user"),
  dtmCrt: datetime("DTM_CRT").default(sql`CURRENT_TIMESTAMP`),
  dtmUpd: datetime("DTM_UPD").default(sql`CURRENT_TIMESTAMP`),
});

export type <PascalCaseName> = typeof <camelCaseName>.$inferSelect;
export type New<PascalCaseName> = typeof <camelCaseName>.$inferInsert;
```

Tambahkan export di `src/db/schema/index.ts`.

### 2. Service — `src/services/<kebab-case-name>-service.ts`
- Semua logika bisnis dan DB query ada di sini, **bukan** di route.
- Gunakan tipe `Result` union (`success: true | false`) untuk error handling, **jangan** throw di service kecuali truly unexpected.
- Import schema dari `../db/schema`.

### 3. Route — `src/routes/<kebab-case-name>-route.ts`
- Route hanya bertugas: validasi input (via Elysia `t`), panggil service, map result ke HTTP response.
- **Jangan** taruh logika bisnis atau query DB di route.
- Setelah file dibuat, **daftarkan** di `src/app.ts` dengan `.use(<camelCaseName>Routes)`.

---

## Error Handling Pattern

### Di Service
```ts
export type MyErrorCode = "VALIDATION_ERROR" | "NOT_FOUND" | "DUPLICATE";

export type MyResult =
  | { success: true; data: MyType }
  | { success: false; code: MyErrorCode; errorMsg: string };
```

### Di Route
```ts
if (!result.success) {
  set.status = result.code === "NOT_FOUND" ? 404
              : result.code === "DUPLICATE" ? 409
              : 400;
  return { errorMsg: result.errorMsg };
}
set.status = 200;
return { data: result.data };
```
