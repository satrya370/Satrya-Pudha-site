# Log CP 002 — Backend Foundation, D1 Schema, dan Public Article API

Mode: Worker (eksekusi langsung dari plan, risk medium/confidence medium → tidak perlu
split sub-CP).

## Yang dikerjakan
1. Struktur `backend/` dibuat: `src/`, `migrations/`, `package.json`, `tsconfig.json`,
   `wrangler.toml`, `.dev.vars`.
2. Dependencies dipasang: `hono@^4.7.0`, `wrangler@^4.1.0`, `@cloudflare/workers-types@^5`,
   `typescript` (dev). Total 115 packages, 0 vulnerabilities.
3. `wrangler.toml` — nama Worker `satryapudja-api`, binding D1 `DB` ke database
   `satryapudja-db`, compatibility date 2025-07-10, `nodejs_compat` flag。
4. Migrasi `0001_create_articles.sql` — skema persis sesuai `IMPLEMENTATION_PLAN.md` §2:
   tabel `articles` dengan 12 kolom + 2 index (`idx_articles_status`,
   `idx_articles_category`). Migrasi berhasil di-apply ke D1 local.
5. `src/index.ts` — Hono app lengkap:
   - `GET /api/health` — health check.
   - `POST /api/articles` — auth API key via header `X-API-Key`, validasi field wajib
     (slug, title, content, meta_description, category, tags), validasi category hanya
     salah satu dari 3 kategori tetap, default status `draft`, parse tags & faq_schema ke
     JSON string sebelum insert, return 201 + artikel lengkap.
   - `GET /api/articles` — publik, hanya `status='published'`, urut `created_at DESC`.
   - `GET /api/articles/:slug` — publik, hanya published, 404 kalau draft atau tidak ada.
   - CORS: origin `satryapudja.site` + `localhost:4321` diizinkan untuk public endpoint.
   - OPTIONS preflight handler untuk kedua public route.
   - 404 catch-all.
6. `.dev.vars` — `ARTICLE_API_KEY=dev-api-key-change-in-production` (placeholder dev;
   secret produksi akan di-setup di Chapter 3).

## Verifikasi dilakukan
- `npx tsc --noEmit` — sukses, tidak ada error type.
- `npx wrangler d1 migrations apply satryapudja-db --local` — 4 command SQL berhasil
  (CREATE TABLE + 2 CREATE INDEX + 0 error).
- `npm test` — 8 integration test lulus dalam 974 ms memakai runtime resmi
  `@cloudflare/vitest-pool-workers`; tidak memakai server persisten atau port localhost:
  - `GET /api/health` → 200 "ok".
  - `POST /api/articles` tanpa/salah `X-API-Key` → 401.
  - Pembuatan artikel draft dan published → 201 dengan status yang tepat.
  - Slug duplikat → 409.
  - Category invalid → 400.
  - `GET /api/articles` hanya mengembalikan artikel published.
  - `GET /api/articles/:slug` mengembalikan artikel published.
  - Slug draft dan slug tidak ada → 404.
- `npm audit --audit-level=high` — 0 vulnerabilities.
- `rg -i "n8n|geo builder|pipeline|workflow" backend/src` → **kosong** (tidak ada istilah
  terlarang bocor ke kode backend).

## Deviasi dari plan
- `@cloudflare/workers-types` versi dinaikkan dari v4 ke v5 karena peer dependency
  wrangler@4.x. Tidak ada perubahan API yang memengaruhi kode.
- `typescript` ditambahkan sebagai devDependency (tidak disebut di plan) karena
  `tsc` tidak tersedia tanpa package ini. Tidak menambah dependency runtime.
- Verifikasi HTTP melalui `wrangler dev` diganti integration test resmi Cloudflare karena
  lifecycle child process `workerd` tidak stabil setelah restart paksa di environment ini.
  User menyetujui penambahan devDependency `vitest` dan
  `@cloudflare/vitest-pool-workers`.

## Status
**done** — seluruh endpoint CP002 terverifikasi, termasuk filter published dan proteksi
draft pada endpoint GET. Menunggu Planner mengangkat CP003 (admin auth + admin CRUD) dari
sisa item Chapter 2.
