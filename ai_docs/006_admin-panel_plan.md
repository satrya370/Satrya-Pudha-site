# CP 006 — Admin Panel Frontend

## Sumber
Diangkat dari `todos.md` Chapter 5 — Admin panel:

- [x] Halaman `/admin/login` -> 006
- [x] Halaman `/admin` — list semua artikel (draft + published), status badge -> 006
- [x] Form edit artikel (title, content, meta_description, category, tags, status) -> 006
- [x] Tombol Publish (ubah status + trigger rebuild) & Hapus -> 006

CP006 memakai endpoint backend yang sudah selesai di CP003. Deploy Hook backend tetap
menjadi scope CP004; tombol Publish di UI hanya mengubah status melalui `PUT`, lalu CP004
akan menambahkan trigger rebuild di sisi Worker.

## Tujuan
Bangun antarmuka admin yang memungkinkan satu pengguna login, melihat seluruh artikel,
mengedit artikel, mengubah draft menjadi published, dan menghapus artikel tanpa
membocorkan data admin ke halaman publik.

## Keputusan arsitektur
- **Output frontend tetap static**. `frontend/astro.config.mjs` tidak diubah menjadi
  output server dan tidak menambah adapter SSR pada CP ini.
- `/admin/login` dan `/admin` adalah static shell. Browser mengambil data live dari Worker
  API setelah login; keamanan data tetap berada di endpoint backend CP003, bukan pada
  ketersembunyian route frontend.
- Request browser memakai `credentials: 'include'` agar cookie session HttpOnly dikirim.
  Frontend tidak membaca atau menyimpan token session di localStorage.
- Base URL API berasal dari environment variable frontend, misalnya
  `PUBLIC_API_BASE_URL`; development diarahkan ke `http://localhost:8787` dan produksi ke
  `https://api.satryapudja.site`. Jangan hardcode secret apa pun di frontend.
- Karena route admin adalah shell static, akses tanpa login tetap dapat membuka HTML kosong,
  tetapi semua data dan operasi admin harus menerima 401 dari Worker. Setelah 401 UI
  mengarahkan pengguna ke `/admin/login`.
- Gunakan Astro native `<script type="module">` dan DOM API, tanpa React/Vue/Svelte,
  supaya tidak menambah dependency dan tetap mengikuti struktur frontend sekarang.
- Form content memakai `<textarea>` biasa untuk HTML artikel. Tidak ada WYSIWYG editor.
- Kategori memakai union/peta yang sudah ada di `src/lib/categories.ts`; value yang dikirim
  ke API harus tiga string canonical berbahasa Inggris, bukan gloss Indonesia.
- Tags di form berupa input comma-separated lalu diubah menjadi `string[]` sebelum PUT.
- `geo_score` ditampilkan read-only sebagai referensi admin bila tersedia, tetapi tidak
  dikirim ke halaman publik dan tidak menjadi field edit utama.

## User flows

### Login
1. Pengguna membuka `/admin/login`.
2. Mengisi password dan submit.
3. Frontend `POST /api/admin/login` dengan JSON `{ "password": "..." }` dan
   `credentials: 'include'`.
4. Response 200 mengarahkan ke `/admin`; 400/401 menampilkan error inline yang singkat.
5. Password tidak dimasukkan ke URL, localStorage, sessionStorage, atau log browser.

### Dashboard
1. `/admin` memanggil `GET /api/admin/articles` dengan credentials.
2. Response 200 ditampilkan sebagai daftar bergaris, bukan grid kartu.
3. Setiap baris menampilkan title, category, status badge, tanggal `updated_at` yang
   diformat frontend, dan action edit/delete.
4. Response 401 mengarahkan ke `/admin/login`; network error menampilkan retry state.

### Edit dan publish
1. Tombol edit mengisi form dengan data artikel terpilih.
2. Submit mengirim seluruh field editable ke `PUT /api/admin/articles/:id`.
3. Status `published` menjadi aksi Publish; response 200 memperbarui daftar dan memberi
   feedback sukses.
4. CP006 tidak menganggap publish sudah live sebelum CP004 memasang Deploy Hook.

### Delete
1. Tombol hapus meminta konfirmasi native yang jelas menyebut judul artikel.
2. Setelah setuju, frontend mengirim `DELETE /api/admin/articles/:id`.
3. Response 204 menghapus baris dari UI; 404/401/error ditampilkan tanpa menghapus UI
   secara optimistik.

## Steps

| # | Step | Risk | Confidence | Token usage |
|---|---|---|---|---|
| 1 | Tambahkan konfigurasi `PUBLIC_API_BASE_URL` untuk dev/prod dan helper fetch lokal yang selalu memakai `credentials: 'include'`, memproses JSON/error/401 secara konsisten | medium | high | low |
| 2 | Bangun `frontend/src/pages/admin/login.astro` dengan form password, error inline, loading/disabled state, focus-visible, target sentuh minimal 44px, dan redirect sukses ke `/admin` | medium | high | low |
| 3 | Bangun `frontend/src/pages/admin/index.astro` sebagai dashboard static shell: fetch list admin, loading, empty, error/retry, 401 redirect, daftar artikel bergaris, status badge, tanggal, edit/delete actions | high | medium | medium |
| 4 | Bangun komponen/form admin terpisah untuk edit artikel: title, content textarea, meta_description, category select, tags input, status select, feedback sukses/error, dan reset state | high | medium | medium |
| 5 | Implementasikan publish/update: serialize form ke payload backend, pertahankan slug/id, cegah double submit, tampilkan status hasil PUT, dan jelaskan bahwa publish belum live sebelum Deploy Hook CP004 | medium | high | medium |
| 6 | Implementasikan delete dengan konfirmasi, request DELETE, handling 204/401/404/error, dan refresh state tanpa kehilangan artikel lain | medium | high | low |
| 7 | Samakan visual admin dengan design system: font/token existing, garis 1px, radius maksimum 4px, tanpa gradient/glass/shadow berlapis, responsive 375/768/1024/1440 | medium | high | medium |
| 8 | Tambahkan accessibility: label form eksplisit, error terhubung ke field, keyboard flow, focus-visible ring, `aria-live` untuk feedback, dan tidak mengandalkan warna saja untuk status | medium | high | low |
| 9 | Verifikasi browser flow terhadap Worker test/dev API: login sukses/gagal, session cookie, list draft+published, edit, publish, delete, 401 redirect, network error, mobile layout, dan tidak ada data admin di halaman publik | high | medium | high |
| 10 | Jalankan `npm run build`, forbidden-term checks, raw-hex check, dan update log/index CP006 | low | high | medium |

Ringkasan CP: **risk high, confidence medium, token usage high**. Step dipecah karena
CP menyentuh auth browser, state form, API error handling, dan responsive UI. Worker wajib
menjalankan test secara bertahap dan menulis resume point bila batas token tercapai.

## Definition of done
- [ ] `/admin/login` ter-build sebagai route static dan form password berfungsi.
- [ ] Login sukses memanggil endpoint backend dengan `credentials: 'include'` lalu redirect
  ke `/admin`; password tidak disimpan di browser storage atau URL.
- [ ] Login salah/invalid menampilkan error inline tanpa stack trace atau detail secret.
- [ ] `/admin` mengambil semua artikel dari `GET /api/admin/articles`, termasuk draft dan
  published, setelah session cookie tersedia.
- [ ] Akses API 401 mengarahkan ke `/admin/login`; error jaringan punya retry state.
- [ ] Dashboard menampilkan title, category, status, `updated_at` terformat, edit, dan
  delete dalam daftar bergaris yang usable di mobile.
- [ ] Form edit mengirim canonical category, tags sebagai `string[]`, content HTML textarea,
  dan status draft/published ke PUT.
- [ ] Publish mengubah status menjadi published melalui PUT; UI tidak mengklaim situs live
  ter-update sebelum CP004 selesai.
- [ ] Delete hanya menghapus baris setelah response 204, dengan konfirmasi terlebih dahulu.
- [ ] Semua interactive element memiliki focus-visible; form memiliki label dan feedback
  yang dapat dibaca screen reader.
- [ ] Tidak ada `geo_score` atau data draft yang dirender ke halaman publik.
- [ ] `npm run build` frontend sukses tanpa error/warning baru.
- [ ] Tidak ada istilah internal terlarang atau raw hex di komponen Astro.
- [ ] Verifikasi responsive pada 375, 768, 1024, dan 1440px tidak menghasilkan horizontal
  scroll.

## Yang sengaja TIDAK masuk CP006
- Cloudflare Pages Deploy Hook dan trigger rebuild → CP004.
- Mengubah output frontend menjadi SSR/menambah adapter Cloudflare → keputusan arsitektur
  terpisah jika static shell tidak cukup.
- WYSIWYG editor, upload gambar, media library, autosave, pagination, dan multi-user role.
- Perubahan skema database atau endpoint backend CP003.
