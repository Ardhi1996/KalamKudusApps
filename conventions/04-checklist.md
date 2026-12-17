# Checklist Fitur Baru

Ketika diminta membuat fitur baru atau table baru:
- [ ] Buat schema di `src/db/schema/<name>.ts`
- [ ] Export dari `src/db/schema/index.ts`
- [ ] Buat service di `src/services/<name>-service.ts`
- [ ] Buat route di `src/routes/<name>-route.ts`
- [ ] Daftarkan route di `src/app.ts`
- [ ] Jalankan `bun run db:generate` untuk migration
