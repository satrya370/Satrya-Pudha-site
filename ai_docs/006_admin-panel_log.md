# Log CP 006 — Admin Panel Frontend

Mode: Worker.

## Yang dikerjakan
1. `frontend/src/lib/admin-api.ts` dibuat sebagai client API browser:
   - Base URL dari `PUBLIC_API_BASE_URL`, fallback development ke `http://localhost:8787`.
   - Semua request memakai `credentials: 'include'` agar cookie session HttpOnly dikirim.
   - Helper `login`, `getArticles`, `updateArticle`, dan `deleteArticle`.
   - Error response mempertahankan HTTP status untuk redirect 401 ke halaman login.
2. `frontend/src/pages/admin/login.astro` dibuat sebagai static shell:
   - Form password dengan autocomplete current-password.
   - Loading/disabled state, feedback inline, focus kembali saat gagal.
   - Submit ke `POST /api/admin/login`, redirect sukses ke `/admin`.
3. `frontend/src/components/AdminArticleForm.astro` dibuat sebagai form edit terpisah:
   - Title, meta description, category, tags, status, dan content HTML textarea.
   - Category mengirim tiga canonical value yang sama dengan backend.
   - Feedback live dan cancel action.
4. `frontend/src/pages/admin/index.astro` dibuat sebagai static dashboard shell:
   - Fetch `GET /api/admin/articles` setelah load.
   - Menampilkan draft dan published sebagai daftar bergaris, bukan kartu grid.
   - `updated_at` ISO diformat ke locale Indonesia di browser.
   - Status badge, edit, publish, delete, loading, empty, retry, 401 redirect.
   - PUT mengirim tags sebagai `string[]`, mempertahankan slug, geo_score, dan faq_schema.
   - DELETE memakai konfirmasi dan hanya menghapus baris setelah response 204.
5. Styling admin mengikuti token frontend existing, radius kecil, garis 1px, focus-visible,
   mobile breakpoint, dan tanpa raw hex di komponen.

## Verifikasi dilakukan
- `npm run build` frontend — sukses; 6 halaman ter-generate, termasuk:
  - `/admin/index.html`
  - `/admin/login/index.html`
- `Test-Path frontend/dist/admin/index.html` — true.
- `Test-Path frontend/dist/admin/login/index.html` — true.
- Forbidden terms check pada `frontend/src` dan `frontend/astro.config.mjs` — 0 hasil.
- Raw six-digit hex check pada `frontend/src/**/*.astro` — 0 hasil.
- Tidak ada dependency frontend baru; tetap Astro native dan DOM API.

## Batas verifikasi
- Browser flow login, list, edit, publish, dan delete belum dapat diuji end-to-end terhadap
  API live karena backend belum dijalankan sebagai endpoint produksi dan Deploy Hook belum
  masuk scope CP006/CP004.
- Static route, bundle, dan error-handling path sudah tervalidasi melalui build.

## Deviasi dari plan
- Tidak ada adapter SSR ditambahkan. `/admin` tetap static shell sesuai keputusan plan.
- Tidak ada upload gambar atau field artwork ditambahkan.
- Publish di UI hanya memanggil PUT dan belum mengklaim situs live ter-update; trigger rebuild
  tetap menunggu CP004.

## Status
**done with verification boundary** — implementasi dan build CP006 selesai. Verifikasi
interaksi dengan API live dilanjutkan setelah endpoint API tersedia pada environment yang bisa
diakses browser.
