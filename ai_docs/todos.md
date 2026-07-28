# Todos — satryapudja.site

> Backlog mentah per chapter. Lihat `rules.md` §2 untuk aturan pengisian.
> Planner mengangkat 1 item jadi CP (`NNN_subject_plan.md`), mencoret `[x]` + anotasi `-> NNN`.

## Chapter 1 — Fondasi Astro & Design System

- [ ] Setup project Astro (`npm create astro@latest`), `output: 'static'`
- [ ] Setup design tokens (CSS variables palet + font sesuai `IMPLEMENTATION_PLAN.md` §7)
- [ ] Setup Google Fonts (Cormorant Garamond + Libre Baskerville)
- [ ] Bangun 1 halaman contoh (beranda ATAU 1 artikel statis dengan data dummy) untuk direview user sebelum lanjut
- [ ] Repo GitHub dibuat, commit awal

## Chapter 2 — Backend & Database

- [ ] Setup Cloudflare Worker project + Hono
- [ ] Setup Cloudflare D1, jalankan migrasi skema `articles` (lihat `IMPLEMENTATION_PLAN.md` §2)
- [ ] Endpoint `POST /api/articles` (auth API key)
- [ ] Endpoint `GET /api/articles` + `GET /api/articles/:slug` (publik, hanya `status='published'`)
- [ ] Endpoint `POST /api/admin/login` (password statis → session)
- [ ] Endpoint `GET /api/admin/articles`, `PUT /api/admin/articles/:id`, `DELETE /api/admin/articles/:id` (auth session admin)
- [ ] Trigger Cloudflare Pages Deploy Hook dari dalam Worker setelah create/publish/edit

## Chapter 3 — Integrasi n8n

- [ ] Tentukan & simpan API key (generate, simpan di secret Worker + `Credential_information.md` sisi n8n)
- [ ] Node n8n baru: `HTTP: Create Article (satryapudja.site API)` menggantikan `HTTP: WordPress Create Post`
- [ ] Mapping payload: field n8n (title, content HTML, meta_description, category, tags, faq_schema, geo_score) → body `POST /api/articles`
- [ ] Uji end-to-end: 1x eksekusi n8n → artikel muncul di database → (kalau langsung publish) situs ter-update

## Chapter 4 — Halaman publik & SEO/GEO

- [ ] Halaman beranda (daftar artikel published)
- [ ] Halaman `/artikel/[slug]` (generate statis dari `GET /api/articles`)
- [ ] Halaman `/kategori/[kategori]`
- [ ] Halaman `/tentang`
- [ ] Pasang `astro-seo` (meta/OG/Twitter Card/canonical)
- [ ] Pasang `@astrojs/sitemap`
- [ ] Pasang `@astrojs/rss` (`/rss.xml`)
- [ ] `public/robots.txt` (`Allow: /`)
- [ ] `public/llms.txt` — generate saat build dari data artikel
- [ ] JSON-LD (`BlogPosting` + `Person` + `FAQPage`) di layout artikel

## Chapter 5 — Admin panel

- [ ] Halaman `/admin/login`
- [ ] Halaman `/admin` — list semua artikel (draft + published), status badge
- [ ] Form edit artikel (title, content, meta_description, category, tags, status)
- [ ] Tombol Publish (ubah status + trigger rebuild) & Hapus

## Chapter 6 — Deploy & verifikasi live

- [ ] Hubungkan repo ke Cloudflare Pages
- [ ] Custom domain `satryapudja.site` aktif di Cloudflare Pages
- [ ] Verifikasi: `robots.txt`, JSON-LD (`view-source`), sitemap, RSS, `llms.txt` semua benar di domain live
- [ ] Setup Google Search Console + Bing Webmaster Tools, submit sitemap
- [ ] Uji auth admin panel (akses tanpa login harus ditolak)
- [ ] Uji draft tidak bocor ke halaman publik/API publik
