# KalamKudusApps Backend

Fondasi backend API menggunakan **Bun**, **ElysiaJS**, **Drizzle ORM**, dan **MySQL**.

## Tech Stack
- **Runtime & Package Manager:** Bun
- **Web Framework:** ElysiaJS
- **ORM & Migration:** Drizzle ORM + Drizzle Kit
- **Database:** MySQL (`mysql2`)
- **Language:** TypeScript

## Struktur Folder

```text
.
├── drizzle/                 # File migrasi SQL hasil generate Drizzle Kit
├── src/
│   ├── config/
│   │   └── env.ts           # Konfigurasi environment variables
│   ├── db/
│   │   ├── schema/          # Definisi schema tabel Drizzle (MySQL)
│   │   └── index.ts         # Connection pool mysql2, instance Drizzle & health check
│   ├── routes/
│   │   └── health.ts        # Endpoint GET /health
│   ├── app.ts               # Konfigurasi aplikasi ElysiaJS & error handling
│   └── index.ts             # Entry point server
├── .env.example             # Template environment variables
├── drizzle.config.ts        # Konfigurasi Drizzle Kit
└── package.json
```

## Setup Lokal

1. **Install dependencies**
   ```bash
   bun install
   ```

2. **Konfigurasi environment**
   Salin `.env.example` menjadi `.env`, lalu sesuaikan nilai `PORT` dan kredensial MySQL (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`):
   ```bash
   cp .env.example .env
   ```

3. **Sinkronisasi / Migrasi Database**
   - Generate file migrasi dari schema:
     ```bash
     bun run db:generate
     ```
   - Terapkan migrasi ke database MySQL:
     ```bash
     bun run db:migrate
     ```
   - Atau push schema langsung saat development:
     ```bash
     bun run db:push
     ```

4. **Jalankan Server**
   - Mode development (watch):
     ```bash
     bun run dev
     ```
   - Mode production:
     ```bash
     bun run start
     ```

## AI Coding Conventions

Rules dan konvensi project disimpan di dua tempat tergantung IDE yang digunakan:

- **Kiro IDE** — rules dibaca otomatis dari `.kiro/steering/`
- **IDE lain** (Cursor, Windsurf, dll) — muat manual folder `conventions/` di awal sesi

Kedua folder berisi file yang identik:

| File | Isi |
|---|---|
| `01-project-structure.md` | Stack dan struktur folder |
| `02-naming-conventions.md` | Penamaan schema, route, service |
| `03-patterns.md` | Pattern fitur baru & error handling |
| `04-checklist.md` | Checklist sebelum commit fitur baru |

Kalau menambah rules baru, tambahkan file baru di **kedua** folder sekaligus.

---

## Endpoint Dasar
- `GET /` — Informasi dasar status server
- `GET /health` — Verifikasi status server dan koneksi database MySQL via Drizzle
