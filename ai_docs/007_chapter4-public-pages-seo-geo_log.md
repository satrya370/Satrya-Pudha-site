# Log CP 007 — Chapter 4: Halaman Publik & SEO/GEO

Mode: Worker.

## Yang dikerjakan
1. Dependency yang sudah disepakati di `IMPLEMENTATION_PLAN.md` §8 dipasang:
   `astro-seo`, `@astrojs/sitemap`, dan `@astrojs/rss`.
2. `frontend/src/lib/public-api.ts` dibuat sebagai client build-time terpisah dari
   `admin-api.ts`:
   - memakai `PUBLIC_API_BASE_URL` yang sama persis dengan CP006;
   - fallback tetap `http://localhost:8787`;
   - tidak memakai credentials/auth;
   - fetch list/detail endpoint publik;
   - validasi category memakai own properties dari `CATEGORIES` dan throw jelas untuk
     category tidak dikenal.
3. `frontend/src/lib/format-date.ts` dibuat dengan satu fungsi `formatDate()` untuk format
   tanggal Indonesia build-time.
4. Beranda dan halaman artikel diganti dari `SAMPLE_ARTICLES` ke data API:
   - excerpt beranda memakai `meta_description`;
   - tanggal visible memakai `created_at` yang diformat;
   - `getStaticPaths()` artikel memakai artikel published dari API;
   - `sample-articles.ts` dihapus setelah nol referensi tersisa.
5. `frontend/src/pages/kategori/[kategori].astro` dibuat untuk tiga kategori canonical,
   reuse `EssayIndex.astro` dan artwork kategori existing.
6. `frontend/src/pages/tentang.astro` dibuat dengan bio penulis visible dan copy reflektif,
   tanpa klaim kredensial palsu.
7. SEO klasik dipasang:
   - `astro-seo` di `BaseLayout.astro` untuk title, description, canonical, OG, Twitter;
   - `@astrojs/sitemap` di `astro.config.mjs`;
   - `public/robots.txt` dengan `Allow: /` dan sitemap URL.
8. Feed dan GEO artifacts dibuat:
   - `src/pages/rss.xml.ts` menghasilkan RSS dari artikel published;
   - `src/pages/llms.txt.ts` menghasilkan daftar artikel saat build.
9. JSON-LD dibuat di `src/lib/json-ld.ts` dan disisipkan ke `ArticleLayout.astro`:
   - `BlogPosting`;
   - `Person` dengan nama/bio konsisten;
   - `FAQPage` hanya jika `faq_schema` terisi.
10. Referensi Deploy Hook yang salah di `todos.md` dikoreksi dari `-> 004` menjadi `-> 008`
    karena CP004 adalah checkpoint frontend visual.

## Verifikasi dilakukan
- `npm run astro -- check` — 0 errors, 0 warnings, 0 hints.
- Fixture build SSG dengan HTTP API sementara berisi tiga artikel published — exit 0.
  Fixture dimatikan setelah build; tidak ada server/background process yang ditinggalkan.
- Fixture build menghasilkan 10 halaman dan artifacts:
  - beranda;
  - 3 halaman kategori;
  - tentang;
  - 3 halaman artikel;
  - `rss.xml`;
  - `llms.txt`;
  - `robots.txt`;
  - `sitemap-index.xml`.
- `dist/robots.txt` diverifikasi berisi `User-agent: *`, `Allow: /`, dan sitemap URL.
- `dist/llms.txt` diverifikasi berisi tiga artikel published.
- `dist/rss.xml` diverifikasi berisi tiga RSS item dengan title, link, description, tanggal,
  kategori, dan tags.
- JSON-LD artikel diparse sebagai JSON tanpa error; graph berisi `BlogPosting`, `Person`,
  dan `FAQPage`, FAQ berisi satu entry pada fixture.
- HTML artikel memuat tanggal visible `28 Juli 2026` dan tidak memuat `geo_score`.
- Dummy article references: 0.
- Forbidden terms di `frontend/src` dan `frontend/astro.config.mjs`: 0.
- Raw six-digit hex di komponen Astro: 0.

## Batas verifikasi
- Build default tanpa backend API menghasilkan error `fetch failed`, sesuai desain karena
  SSG memang membutuhkan API saat build. Fixture API dipakai untuk memverifikasi pipeline
  build tanpa mengulang lifecycle `wrangler dev` yang sebelumnya tidak stabil.
- JSON-LD sudah diparse dan divalidasi struktur lokal; validator schema.org/Google Rich
  Results eksternal belum dijalankan terhadap domain live. Verifikasi domain live masuk
  Chapter 6 setelah deployment.
- Visual browser untuk dua halaman baru belum dijalankan dalam sesi ini; layout memakai
  komponen existing dan build/static artifact sudah diverifikasi.

## Deviasi dari plan
- Tidak ada redesain visual; kategori reuse `EssayIndex` dan artwork existing.
- `categoryFromSlug` ditambahkan sebagai helper kategori, lalu route memakai `categorySlug`
  untuk memastikan parameter path selalu terisi.
- Fallback `context.site` RSS ditambahkan ke `https://satryapudja.site` agar type/build tetap
  valid ketika context tidak membawa site.
- Validasi category memakai `hasOwnProperty` untuk mencegah properti turunan object diterima
  sebagai kategori.

## Status
**done with verification boundary** — seluruh implementasi CP007 dan gate build lokal selesai.
Verifikasi API live, browser visual, dan domain/validator eksternal dilanjutkan pada Chapter 6.
