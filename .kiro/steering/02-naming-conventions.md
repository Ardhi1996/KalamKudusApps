# Naming Conventions

## Schema (Drizzle)
| Hal | Konvensi | Contoh |
|---|---|---|
| Nama file | `camelCase.ts` | `refUser.ts`, `appMeta.ts` |
| Table MySQL | `UPPER_SNAKE_CASE` | `REF_USER`, `APP_META` |
| Column MySQL | `UPPER_SNAKE_CASE` | `REF_USER_ID`, `USERNAME` |
| Drizzle field | `camelCase` | `refUserId`, `username` |
| Export schema | `camelCase` (sama dengan nama file) | `export const refUser = ...` |
| Export types | `PascalCase` | `export type RefUser`, `export type NewRefUser` |

Setiap schema wajib menyertakan kolom audit:
```ts
usrCrt: varchar("USR_CRT", { length: 50 }).default("user"),
usrUpd: varchar("USR_UPD", { length: 50 }).default("user"),
dtmCrt: datetime("DTM_CRT").default(sql`CURRENT_TIMESTAMP`),
dtmUpd: datetime("DTM_UPD").default(sql`CURRENT_TIMESTAMP`),
```

---

## Route Files
| Hal | Konvensi | Contoh |
|---|---|---|
| Nama file | `kebab-case-route.ts` | `ref-user-route.ts` |
| Export variable | `camelCaseRoutes` | `refUserRoutes` |
| Elysia prefix | `/api/PascalCase` | `/api/RefUser` |
| Endpoint path | `/PascalCaseAction` | `/UserRegistration` |

---

## Service Files
| Hal | Konvensi | Contoh |
|---|---|---|
| Nama file | `kebab-case-service.ts` | `ref-user-service.ts` |
| Fungsi export | `camelCase` verb+noun | `registerUser`, `getUserById` |
| Input interface | `PascalCaseInput` | `UserRegistrationInput` |
| Result type | `PascalCaseResult` | `UserRegistrationResult` |
| Error code type | `PascalCaseErrorCode` | `UserRegistrationErrorCode` |
