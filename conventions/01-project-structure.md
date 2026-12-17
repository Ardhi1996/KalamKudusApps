# Project Structure

## Stack
- **Runtime**: Bun
- **Framework**: ElysiaJS
- **ORM**: Drizzle ORM
- **Database**: MySQL
- **Language**: TypeScript

---

## File & Folder Structure

```
src/
  app.ts              # Elysia app factory, semua route di-use() di sini
  index.ts            # Entry point (server listen)
  config/             # Environment config
  db/
    index.ts          # getDb() helper
    schema/           # Satu file per table
  routes/             # Satu file per domain
  services/           # Satu file per domain
```
