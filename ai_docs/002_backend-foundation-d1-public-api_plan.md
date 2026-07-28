# CP 002 — Backend Foundation, D1 Schema, dan Public Article API

## Sumber
Diangkat dari `todos.md` Chapter 2 — Backend & Database, item 1-4:

- [x] Setup Cloudflare Worker project + Hono -> 002
- [x] Setup Cloudflare D1, jalankan migrasi skema `articles` -> 002
- [x] Endpoint `POST /api/articles` (auth API key) -> 002
- [x] Endpoint `GET /api/articles` + `GET /api/articles/:slug` (publik, hanya `status='published'`) -> 002

Item admin login, admin CRUD, dan deploy hook ditunda ke CP003/CP004 karena scope Chapter 2 terlalu besar untuk satu checkpoint (token usage tinggi, risk medium). CP002 berhenti pada titik "public API artikel berfungsi dan bisa diverifikasi lokal".

## Tujuan
Bangun fondasi backend di `backend/` (Cloudflare Worker + Hono), hubungkan ke D1, buat tabel `articles`, dan implementasikan endpoint publik serta endpoint create artikel yang diproteksi API key. Pada akhir CP002, frontend belum dihubungkan — verifikasi dilakukan via `wrangler dev` dan `curl`.

## Keputusan teknis
- **Framework backend**: Hono v4+ dengan adapter Cloudflare Workers.
- **Database**: Cloudflare D1, binding nama `DB`.
- **ORM/Query**: SQL mentah via `c.env.DB.prepare()` (tidak pakai ORM eksternal — minimalis, cukup untuk 1 tabel).
- **CORS**: public endpoint (`GET /api/articles`, `GET /api/articles/:slug`) mengizinkan origin `https://satryapudja.site` dan `http://localhost:4321` untuk keperluan dev frontend nanti. Endpoint `POST /api/articles` tidak memerlukan CORS browser karena dipanggil server-to-server, tapi tetap izinkan origin yang sama untuk kemudahan testing manual.
- **API key**: dibaca dari secret `ARTICLE_API_KEY`. Untuk CP002, secret ini akan dibuat secara lokal di `.dev.vars` sebagai placeholder. Secret produksi dan penyerahan ke n8n akan dikerjakan di CP Chapter 3.
- **Admin password**: belum diimplementasikan di CP002 — masuk CP003.
- **Deploy hook**: belum diimplementasikan di CP002 — masuk CP004.
- **Path routing**: semua endpoint berada di bawah `/api/*`; Hono di Worker akan di-mount pada route `/api/*` di `wrangler.toml` (atau via `fetch` handler yang memeriksa path).

## Steps

| # | Step | Risk | Confidence | Token usage |
|---|---|---|---|---|
| 1 | Inisialisasi project `backend/` dengan `npm create cloudflare@latest` atau setup manual Hono + Wrangler; konfigurasi `wrangler.toml` dengan `name = "satryapudja-api"`, compatibility date, dan D1 binding `DB` | low | high | low |
| 2 | Tulis migrasi D1 di `backend/migrations/0001_create_articles.sql` sesuai skema `IMPLEMENTATION_PLAN.md` §2; jalankan `wrangler d1 migrations apply` ke database lokal/dev | medium | high | low |
| 3 | Buat `backend/src/index.ts`: mount Hono app, basic error handling, 404 handler, dan healthcheck sederhana (`GET /api/health`) | low | high | low |
| 4 | Implementasi `POST /api/articles`: validasi field wajib (`slug`, `title`, `content`, `meta_description`, `category`, `tags`), validasi `category` hanya salah satu dari 3 kategori tetap, validasi `tags` array of string, default `status='draft'`, default `faq_schema=null`, insert ke D1, kembalikan JSON artikel yang baru dibuat | medium | medium | medium |
| 5 | Implementasi auth API key untuk `POST /api/articles`: baca header `X-API-Key`, bandingkan dengan `c.env.ARTICLE_API_KEY`, tolak dengan 401 kalau tidak cocok | medium | medium | low |
| 6 | Implementasi `GET /api/articles`: query `SELECT * FROM articles WHERE status = 'published'`, urutkan `created_at DESC`, parse `tags` dan `faq_schema` dari JSON string, kembalikan array | low | high | low |
| 7 | Implementasi `GET /api/articles/:slug`: query `SELECT * FROM articles WHERE slug = ? AND status = 'published'`, parse JSON field, kembalikan 404 kalau tidak ditemukan | low | high | low |
| 8 | Penanganan error D1 dan validasi: tangani unique constraint violation pada `slug` dengan 409, tangani JSON parse error dengan 400, tangani error tak terduga dengan 500 + log ke console (tanpa leak detail internal) | medium | medium | medium |
| 9 | Verifikasi lokal: jalankan `wrangler dev`, uji semua endpoint dengan `curl` (POST dengan API key benar/salah, GET list, GET by slug, GET slug tidak ada, duplicate slug), pastikan draft tidak muncul di GET publik | medium | medium | medium |
| 10 | Update dokumentasi: catat di `002_backend-foundation-d1-public-api_log.md` (akan diisi Worker saat eksekusi) dan update `index.md` status CP002 | low | high | low |

Ringkasan CP: **risk medium, confidence medium, token usage medium-high** — scope sengaja dibatasi agar tidak perlu split sub-CP A/B, tapi Worker wajib stop dan lapor kalau di tengah jalan token habis.

## Definition of done
- [ ] `backend/` berisi project Hono + Wrangler yang bisa `npm install` tanpa error.
- [ ] `wrangler.toml` memiliki binding D1 `DB` dan secret `ARTICLE_API_KEY` bisa dibaca dari `.dev.vars`.
- [ ] Migrasi `0001_create_articles.sql` berhasil di-apply ke D1 dev/local.
- [ ] `GET /api/health` merespons 200 saat `wrangler dev` berjalan.
- [ ] `POST /api/articles` dengan `X-API-Key` benar berhasil membuat artikel baru (default status `draft`).
- [ ] `POST /api/articles` tanpa `X-API-Key` atau dengan key salah ditolak 401.
- [ ] `POST /api/articles` dengan `category` di luar 3 kategori tetap ditolak 400.
- [ ] `POST /api/articles` dengan `slug` duplikat menghasilkan 409.
- [ ] `GET /api/articles` hanya mengembalikan artikel dengan `status='published'`.
- [ ] `GET /api/articles/:slug` hanya mengembalikan artikel published; kalau slug draft atau tidak ada, kembalikan 404.
- [ ] Semua respons JSON memiliki format konsisten dan tidak ada leak stack trace/error internal ke client.
- [ ] Tidak ada istilah "n8n"/"GEO Builder"/"pipeline"/"workflow" di kode backend maupun nama variabel/fungsi.

## Catatan untuk Worker
- Gunakan `import type { D1Database } from '@cloudflare/workers-types'` agar tipe `c.env.DB` terdeteksi.
- Hindari dependency tambahan di luar Hono dan Wrangler untuk CP002.
- `geo_score` disimpan sebagai integer nullable, tapi tidak perlu divalidasi secara ketat di CP002 — cukup terima number atau null.
- `faq_schema` diterima sebagai array of `{question, answer}` atau null; backend menyimpan sebagai JSON string di kolom `faq_schema`.
- `tags` diterima sebagai array of string; backend menyimpan sebagai JSON string di kolom `tags`.
- `created_at` dan `updated_at` di-generate di Worker dengan `new Date().toISOString()`.

## Yang sengaja TIDAK masuk CP002
- `POST /api/admin/login`, `GET /api/admin/articles`, `PUT /api/admin/articles/:id`, `DELETE /api/admin/articles/:id` → CP003.
- Trigger Cloudflare Pages Deploy Hook → CP004.
- Integrasi endpoint ke frontend Astro → CP004 atau Chapter 4.
- Pengaturan secret `ARTICLE_API_KEY` di produksi dan penyerahan ke project n8n → Chapter 3.
