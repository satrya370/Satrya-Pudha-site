# CP 003 — Admin Authentication dan Article CRUD

## Sumber
Diangkat dari `todos.md` Chapter 2 — Backend & Database:

- [x] Endpoint `POST /api/admin/login` (password statis -> session) -> 003
- [x] Endpoint `GET /api/admin/articles`, `PUT /api/admin/articles/:id`, `DELETE /api/admin/articles/:id` (auth session admin) -> 003

CP003 melanjutkan backend CP002. Trigger Cloudflare Pages Deploy Hook tetap ditunda ke
CP004 agar perubahan data dan mekanisme deployment dapat diuji sebagai dua unit terpisah.

## Tujuan
Tambahkan autentikasi admin satu pengguna dan CRUD artikel yang hanya dapat diakses melalui
session cookie. Admin dapat melihat draft dan published, mengedit metadata/konten/status,
serta menghapus artikel. Endpoint publik dan API key untuk create artikel dari CP002 tidak
diubah.

## Keputusan teknis
- **Credential**: password dibaca dari secret Worker `ADMIN_PASSWORD`; tidak disimpan di
  repo, D1, atau frontend.
- **Session**: signed stateless cookie menggunakan Web Crypto HMAC-SHA-256. Payload hanya
  memuat versi token dan expiry; signature dibuat dari `ADMIN_PASSWORD`, sehingga password
  yang diganti otomatis membatalkan session lama tanpa tabel session tambahan.
- **Cookie**: `HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=604800` (7 hari).
  Pada test lokal, validasi cookie tetap diuji melalui `SELF.fetch`; flag `Secure` tidak
  menghalangi request test.
- **Login response**: password benar mengembalikan 200 dan Set-Cookie; password salah,
  body invalid, atau password kosong mengembalikan 401/400 sesuai kasus.
- **Admin authorization**: middleware memverifikasi format, expiry, dan HMAC cookie pada
  setiap route `/api/admin/articles*`. Request tanpa/invalid/expired cookie selalu 401.
- **CRUD update**: `PUT` menerima field editable `title`, `content`, `meta_description`,
  `category`, `tags`, `status`, `geo_score`, dan `faq_schema`; `slug` tidak diubah melalui
  CP003 agar URL publik tidak berubah tanpa keputusan terpisah. Semua field wajib tetap
  divalidasi dengan aturan CP002.
- **Status**: hanya `draft` atau `published`; perubahan status belum memanggil Deploy Hook
  karena mekanisme itu menjadi scope CP004.
- **Delete**: hard delete sesuai endpoint `DELETE`; response sukses `204` tanpa body.
- **Dependency**: tidak menambah library runtime. Signing dan verifikasi memakai Web Crypto
  bawaan Workers. Test tetap memakai `vitest` dan `@cloudflare/vitest-pool-workers` dari
  CP002.

## Steps

| # | Step | Risk | Confidence | Token usage |
|---|---|---|---|---|
| 1 | Tambahkan binding secret `ADMIN_PASSWORD` ke konfigurasi test/dev tanpa menyimpan password produksi; generate/update Worker type declarations bila diperlukan | medium | high | low |
| 2 | Buat helper session terisolasi: base64url encode/decode, HMAC-SHA-256 signing, constant-time signature comparison, expiry 7 hari, dan cookie parsing | high | medium | medium |
| 3 | Implementasi `POST /api/admin/login`: parse JSON, validasi password, set signed HttpOnly cookie jika benar, dan jangan membocorkan apakah credential tertentu valid | medium | high | low |
| 4 | Buat middleware admin session untuk memproteksi seluruh route admin artikel; tolak cookie hilang, signature berubah, payload rusak, dan expiry lewat dengan 401 | high | medium | medium |
| 5 | Implementasi `GET /api/admin/articles`: query semua artikel termasuk draft, urut `updated_at DESC`, parse `tags`/`faq_schema`, dan hanya setelah middleware lolos | low | high | low |
| 6 | Implementasi `PUT /api/admin/articles/:id`: validasi ID numerik, payload editable, kategori, tags, status, FAQ schema, update `updated_at`, lalu return artikel terbaru; 404 untuk ID tidak ada | medium | high | medium |
| 7 | Implementasi `DELETE /api/admin/articles/:id`: validasi ID, hapus artikel setelah auth, 204 jika berhasil, 404 jika tidak ada | low | high | low |
| 8 | Tambahkan integration tests runtime Cloudflare untuk login sukses/gagal, akses tanpa session, akses dengan session, invalid/expired cookie, list draft+published, update, validation, 404, dan delete | high | high | medium |
| 9 | Jalankan `npm test`, `npx tsc --noEmit`, audit dependency, dan forbidden-term check; update log CP003 serta index setelah seluruh verifikasi lulus | low | high | medium |

Ringkasan CP: **risk high, confidence medium, token usage medium-high**. Step dipecah
menjadi unit kecil karena session cryptography dan cookie security adalah bagian paling
berisiko. Tidak dibuat sub-CP reviewer terpisah karena pendekatan sudah dipilih dan dapat
diverifikasi penuh dengan integration test lokal resmi Cloudflare.

## Definition of done
- [ ] Secret `ADMIN_PASSWORD` dibaca dari environment Worker dan tidak ada password produksi
  di source, migration, test output, atau frontend.
- [ ] `POST /api/admin/login` dengan password benar menghasilkan 200 dan session cookie yang
  memiliki `HttpOnly`, `Secure`, `SameSite=Strict`, `Path=/`, dan expiry 7 hari.
- [ ] Login dengan password salah, body invalid, atau password kosong ditolak tanpa detail
  credential yang bocor.
- [ ] Session cookie hilang, rusak, signature tidak cocok, atau expired menghasilkan 401.
- [ ] `GET /api/admin/articles` mengembalikan draft dan published setelah login, tetapi 401
  tanpa session.
- [ ] `PUT /api/admin/articles/:id` dapat mengubah field editable dan `updated_at`, serta
  menolak kategori/status/tags/FAQ yang invalid.
- [ ] `PUT` tidak mengubah `slug` dan mengembalikan 404 untuk ID tidak ada.
- [ ] `DELETE /api/admin/articles/:id` menghapus artikel dan mengembalikan 204; ID tidak ada
  menghasilkan 404.
- [ ] Endpoint publik CP002 tetap hanya mengembalikan artikel published.
- [ ] `npm test` lulus untuk seluruh test CP002 dan CP003.
- [ ] `npx tsc --noEmit` dan `npm audit --audit-level=high` lulus.
- [ ] Tidak ada istilah internal terlarang di kode frontend atau kode yang dikirim ke publik.

## Yang sengaja TIDAK masuk CP003
- Trigger Cloudflare Pages Deploy Hook setelah publish/edit → CP004.
- Halaman `/admin/login` dan UI CRUD Astro → Chapter 5.
- Integrasi secret/API key dengan project eksternal → Chapter 3.
- Perubahan slug artikel → keputusan terpisah setelah kebutuhan redirect ditetapkan.
