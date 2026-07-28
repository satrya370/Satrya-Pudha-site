# Log CP 003 — Admin Authentication dan Article CRUD

Mode: Worker (eksekusi langsung dari plan, risk high/confidence medium → step sudah
dichunk dalam plan).

## Yang dikerjakan
1. Secret `ADMIN_PASSWORD` ditambahkan ke `.dev.vars` (placeholder dev), `vitest.config.ts`
   (binding test), `test/env.d.ts`, dan type `Bindings` di `src/index.ts`.
2. `src/lib/session.ts` — helper session stateless:
   - `createSessionCookie`: signing HMAC-SHA-256, payload `{v:1, exp}`, format
     `base64url(payload).base64url(signature)`, cookie `HttpOnly; Secure; SameSite=Strict;
     Path=/; Max-Age=604800` (7 hari).
   - `verifySession`: parse Cookie header, ekstrak token, validasi format, verifikasi
     signature dengan constant-time comparison, decode & validasi payload (versi & expiry).
     Semua error invalid base64/signature/expiry ditangani dengan return `false` (no leak).
3. `src/index.ts` — endpoint admin ditambahkan:
   - `POST /api/admin/login` — parse JSON body, validasi `password` string non-empty,
     bandingkan dengan `c.env.ADMIN_PASSWORD`, set signed session cookie jika benar,
     return 200 `{"ok":true}`; password salah return 401; body invalid return 400.
   - `adminAuth` middleware — verifikasi session cookie via `verifySession`, tolak 401
     kalau tidak valid. Dipakai di semua route `/api/admin/articles*`.
   - `GET /api/admin/articles` — query semua artikel (draft + published), urut
     `updated_at DESC`, hanya bisa diakses dengan session valid.
   - `PUT /api/admin/articles/:id` — validasi ID numerik, ambil artikel existing (404
     kalau tidak ada), validasi field editable (`title`, `content`, `meta_description`,
     `category`, `tags`, `status`, `geo_score`, `faq_schema`), update ke D1,
     `updated_at` diperbarui, return artikel terbaru. `slug` tidak bisa diubah.
   - `DELETE /api/admin/articles/:id` — validasi ID, cek existence (404 kalau tidak ada),
     hapus dari D1, return 204 tanpa body.
4. Validasi helper diekstrak: `validateCategory`, `validateTags`, `validateStatus`,
   `parseFaqSchema` — dipakai oleh endpoint publik (CP002) dan admin PUT.
5. `test/admin.test.ts` — 15 integration test (dijalankan via vitest-pool-workers):
   - Login benar → 200 + Set-Cookie dengan flag HttpOnly/Secure/SameSite=Strict.
   - Login password salah → 401 tanpa cookie.
   - Login password kosong / body invalid → 400.
   - Akses admin CRUD tanpa cookie → 401.
   - List admin (termasuk draft) setelah login, draft tidak muncul di GET publik.
   - Update artikel lengkap: field, status, geo_score, faq_schema berubah.
   - Update artikel invalid category → 400.
   - Update artikel ID tidak ada → 404.
   - Delete artikel → 204 + artikel hilang dari list.
   - Delete ID tidak ada → 404.
   - Cookie invalid (base64 korup, signature palsu) → 401.

## Verifikasi dilakukan
- `npx tsc --noEmit` — sukses, tidak ada error type.
- `npm test` — 23/23 test lulus (8 CP002 + 15 CP003) dalam 1.49 detik.
- `npm audit --audit-level=high` — 0 vulnerabilities.
- `rg -i "n8n|geo builder|pipeline|workflow" backend/src` → kosong (tidak ada istilah
  terlarang bocor).
- Session security: password admin tidak pernah muncul di response, log, atau output
  test; cookie menggunakan HMAC dengan key yang sama dengan password; signature palsu,
  base64 invalid, dan token expired semuanya mengembalikan 401 tanpa detail.
- Admin `GET /api/admin/articles` tidak bisa diakses tanpa session cookie valid.
- Endpoint publik CP002 tetap berfungsi dan hanya mengembalikan artikel published.

## Deviasi dari plan
- Tidak ada deviasi signifikan. TypeScript strictness pada `TextEncoder` di-resolve
  dengan wrapping `new Uint8Array(...)`.
- `PUT /api/admin/articles/:id` menerima field yang sama dengan `POST /api/articles`
  ditambah status/geo_score/faq_schema yang bisa diubah.
- Status change belum memicu Deploy Hook (sesuai plan — masuk CP004).

## Status
**done** — semua Definition of Done CP003 terpenuhi. Menunggu Planner mengangkat CP004
(Cloudflare Pages Deploy Hook) dari sisa item Chapter 2.
