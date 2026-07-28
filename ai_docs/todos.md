# Todos — satryapudja.site

> Backlog mentah per chapter. Lihat `rules.md` §2 untuk aturan pengisian.
> Planner mengangkat 1 item jadi CP (`NNN_subject_plan.md`), mencoret `[x]` + anotasi `-> NNN`.

## Chapter 1 — Fondasi Astro & Design System

- [x] Setup project Astro (`npm create astro@latest`), `output: 'static'` -> 001
- [x] Setup design tokens (CSS variables palet + font sesuai `IMPLEMENTATION_PLAN.md` §7) -> 001
- [x] Setup Google Fonts (Cormorant Garamond + Libre Baskerville) -> 001
- [x] Bangun 1 halaman contoh (beranda dengan data dummy) untuk direview user sebelum lanjut -> 001
- [x] Repo git lokal dibuat, commit awal -> 001 (catatan: repo GitHub remote belum dibuat — commit baru lokal, push ke GitHub menyusul saat dibutuhkan untuk Cloudflare Pages di Chapter 6)
- [x] Tingkatkan kualitas visual beranda (hasil review user: terlalu sederhana) — masthead majalah, skala tipografi, tekstur kertas -> 004 (ditolak) -> 005
- [x] Bangun halaman artikel `/artikel/[slug]` versi statis-dummy untuk validasi pengalaman baca sebelum Chapter 4 -> 004 (ditolak) -> 005

## Chapter 2 — Backend & Database

- [x] Setup Cloudflare Worker project + Hono -> 002
- [x] Setup Cloudflare D1, jalankan migrasi skema `articles` (lihat `IMPLEMENTATION_PLAN.md` §2) -> 002
- [x] Endpoint `POST /api/articles` (auth API key) -> 002
- [x] Endpoint `GET /api/articles` + `GET /api/articles/:slug` (publik, hanya `status='published'`) -> 002
- [x] Endpoint `POST /api/admin/login` (password statis → session) -> 003
- [x] Endpoint `GET /api/admin/articles`, `PUT /api/admin/articles/:id`, `DELETE /api/admin/articles/:id` (auth session admin) -> 003
- [ ] Trigger Cloudflare Pages Deploy Hook dari dalam Worker setelah create/publish/edit -> 008

## Chapter 3 — Integrasi n8n

- [ ] Tentukan & simpan API key (generate, simpan di secret Worker + `Credential_information.md` sisi n8n)
- [ ] Node n8n baru: `HTTP: Create Article (satryapudja.site API)` menggantikan `HTTP: WordPress Create Post`
- [ ] Mapping payload: field n8n (title, content HTML, meta_description, category, tags, faq_schema, geo_score) → body `POST /api/articles`
- [ ] Uji end-to-end: 1x eksekusi n8n → artikel muncul di database → (kalau langsung publish) situs ter-update

## Chapter 4 — Halaman publik & SEO/GEO

- [x] Halaman beranda (daftar artikel published) -> 007 (ganti sumber dari dummy CP005 ke API asli)
- [x] Halaman `/artikel/[slug]` (generate statis dari `GET /api/articles`) -> 007
- [x] Halaman `/kategori/[kategori]` -> 007
- [x] Halaman `/tentang` -> 007
- [x] Pasang `astro-seo` (meta/OG/Twitter Card/canonical) -> 007
- [x] Pasang `@astrojs/sitemap` -> 007
- [x] Pasang `@astrojs/rss` (`/rss.xml`) -> 007
- [x] `public/robots.txt` (`Allow: /`) -> 007
- [x] `public/llms.txt` — generate saat build dari data artikel -> 007
- [x] JSON-LD (`BlogPosting` + `Person` + `FAQPage`) di layout artikel -> 007

## Chapter 5 — Admin panel

- [x] Halaman `/admin/login` -> 006
- [x] Halaman `/admin` — list semua artikel (draft + published), status badge -> 006
- [x] Form edit artikel (title, content, meta_description, category, tags, status) -> 006
- [x] Tombol Publish (ubah status + trigger rebuild) & Hapus -> 006

## Chapter 6 — Deploy & verifikasi live

- [ ] Hubungkan repo ke Cloudflare Pages
- [ ] Custom domain `satryapudja.site` aktif di Cloudflare Pages
- [ ] Verifikasi: `robots.txt`, JSON-LD (`view-source`), sitemap, RSS, `llms.txt` semua benar di domain live
- [ ] Setup Google Search Console + Bing Webmaster Tools, submit sitemap
- [ ] Uji auth admin panel (akses tanpa login harus ditolak)
- [ ] Uji draft tidak bocor ke halaman publik/API publik
