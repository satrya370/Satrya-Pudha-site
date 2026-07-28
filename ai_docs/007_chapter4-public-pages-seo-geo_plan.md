# CP 007 — Chapter 4: Halaman Publik & SEO/GEO

> Diangkat dari `todos.md` Chapter 4 — Halaman publik & SEO/GEO. Mode: Planner.
> Wajib dibaca sebelum eksekusi: `IMPLEMENTATION_PLAN.md` (§1, §6, §8, §9), `Context.md`,
> `rules.md`. Lihat juga `CLAUDE.md` (root) untuk pagar permanen frontend.

## Sumber

```
## Chapter 4 — Halaman publik & SEO/GEO
- [ ] Halaman beranda (daftar artikel published)
- [ ] Halaman /artikel/[slug] (generate statis dari GET /api/articles)
- [ ] Halaman /kategori/[kategori]
- [ ] Halaman /tentang
- [ ] Pasang astro-seo (meta/OG/Twitter Card/canonical)
- [ ] Pasang @astrojs/sitemap
- [ ] Pasang @astrojs/rss (/rss.xml)
- [ ] public/robots.txt (Allow: /)
- [ ] public/llms.txt — generate saat build dari data artikel
- [ ] JSON-LD (BlogPosting + Person + FAQPage) di layout artikel
```

## Konteks yang sudah ada (jangan dibangun ulang)

CP005 (`005_redesign-marble-paper_revision.md`) sudah membangun beranda ("Marble & Paper":
Cover, FeaturedEssay, EssayIndex, ClosingSection) dan `ArticleLayout.astro` + halaman
`/artikel/[slug]` — **tapi semua masih memakai data dummy** dari
`src/lib/sample-articles.ts`. CP ini **tidak mendesain ulang visual** — hanya mengganti
sumber data dari dummy ke API asli, menambah halaman yang belum ada, dan memasang tooling
SEO/GEO. Larangan visual `IMPLEMENTATION_PLAN.md` §7 dan `CLAUDE.md` tetap berlaku penuh.

Backend (CP002/003, sesi paralel) sudah live secara lokal dengan kontrak berikut
(diverifikasi langsung dari `backend/src/index.ts`, bukan ditebak):

```
GET /api/articles          → Array<ArticleResponse>   (hanya status='published')
GET /api/articles/:slug    → ArticleResponse           (404 kalau draft/tidak ada)

ArticleResponse (publik, TANPA geo_score):
{
  id: number
  slug: string
  title: string
  content: string                 // HTML
  meta_description: string        // SATU-SATUNYA field ringkasan — lihat §1 di bawah
  category: string                // persis 3 nilai VALID_CATEGORIES
  tags: string[]                  // sudah di-parse, bukan JSON string
  status: 'draft' | 'published'
  faq_schema: {question, answer}[] | null   // sudah di-parse
  created_at: string               // ISO 8601
  updated_at: string                // ISO 8601
}
```

## 1. Keputusan desain yang perlu ditetapkan sekarang (sebelumnya ambigu)

- **Tidak ada kolom `excerpt` terpisah di skema** (dikonfirmasi `IMPLEMENTATION_PLAN.md` §2
  dan ditandai sebagai open question di `Context.md` §5). **Keputusan CP ini:
  `meta_description` dipakai dobel fungsi** — jadi `<meta name="description">` DAN teks
  excerpt yang terlihat di beranda/index. Konsekuensi nyata: penulis konten (manusia atau
  n8n di sisi lain — istilah itu tidak boleh muncul di kode) harus menulis
  `meta_description` yang enak dibaca sebagai teaser, bukan cuma padat-keyword. Dicatat di
  sini supaya keputusan ini tidak diasumsikan diam-diam.
- **Base URL API saat build** — **sudah ada konvensi**, dikonfirmasi dari
  `006_admin-panel_log.md`: env var `PUBLIC_API_BASE_URL`, fallback development
  `http://localhost:8787`. CP ini **memakai konvensi yang sama persis** (bukan
  keputusan baru) supaya konsisten dengan `frontend/src/lib/admin-api.ts` dari CP006.
  Untuk membedakan dari client admin (browser, cookie session), fetch di CP ini dibuat di
  modul terpisah `src/lib/public-api.ts` — build-time, tanpa auth, tanpa `credentials`.
- **Tanggal**: `created_at`/`updated_at` dari API adalah ISO 8601. Tampilan tanggal
  berbahasa Indonesia ("28 Juli 2026") **diformat di build time di sisi Astro**, bukan
  diminta dari API — satu fungsi format terpusat, dipakai semua halaman (`rules.md` §9,
  dipakai >1 file → modul util).
- **Validasi category saat fetch**: `category` dari API bertipe `string` polos (bukan union
  literal TypeScript). Wajib divalidasi terhadap `CATEGORIES` (`src/lib/categories.ts`) saat
  build — kalau ada nilai category yang tidak dikenali, **build harus gagal jelas** (throw),
  bukan diam-diam merender `undefined` untuk `CATEGORY_ARTWORK[category]`.

## Label CP (ringkasan)

| Aspek | Nilai | Alasan |
|---|---|---|
| Risk | **medium** | Mengubah arsitektur data (dummy → fetch API asli saat build) — kegagalan bisa membuat seluruh build gagal, tapi gagalnya *terlihat* (build error), bukan silent. JSON-LD butuh ekstra ketelitian karena ini inti proyek (GEO). |
| Confidence | **medium** | Kontrak API sudah diverifikasi dari kode nyata (bukan tebakan), tapi belum pernah dicoba fetch sungguhan dari Astro build ke Worker lokal dalam project ini. |
| Token usage | **medium-high** | 8 deliverable berbeda. **Wajib chunking** (`rules.md` §3) — dieksekusi 7 tahap, lihat §3. |

Risk medium + confidence medium → tidak perlu split sub-CP A/B formal, tapi step tetap
dipecah kecil dan tiap tahap punya gate verifikasi sebelum lanjut (pola yang terbukti
berhasil di CP005 — jangan ulangi kegagalan CP004 yang klaim selesai tanpa verifikasi nyata).

## 2. Dependency baru (sudah disepakati `IMPLEMENTATION_PLAN.md` §8, bukan keputusan baru)

`astro-seo`, `@astrojs/sitemap`, `@astrojs/rss` — ketiganya sudah eksplisit disebut nama di
`IMPLEMENTATION_PLAN.md` §8, jadi tidak melanggar `rules.md` §9 (larangan dependency di luar
yang disepakati). API diverifikasi via context7 terhadap dokumentasi resmi:

- `@astrojs/sitemap`: integrasi di `astro.config.mjs` → `integrations: [sitemap()]`.
- `@astrojs/rss`: route handler `src/pages/rss.xml.js` yang `export function GET(context)`
  mengembalikan `rss({ title, description, site: context.site, items })`. **Bukan**
  `rss()` di dalam `getStaticPaths()` — API itu sudah dihapus total sejak Astro v4.
- `astro-seo`: komponen `<SEO />` diimpor per halaman/layout, prop `title`, `description`,
  `canonical`, `openGraph`, `twitter`. Dipasang di `BaseLayout.astro` supaya semua halaman
  otomatis dapat tag dasar, dengan override per halaman lewat props.

## 3. Steps (7 tahap eksekusi Worker)

### Tahap A — Lapis data (fondasi, semua tahap lain bergantung ini)

| # | Step | Confidence | Risk | Token |
|---|---|---|---|---|
| A1 | `src/lib/public-api.ts` — fungsi `getPublishedArticles()` dan `getArticleBySlug(slug)`, fetch ke `import.meta.env.PUBLIC_API_BASE_URL` (default `http://localhost:8787`, konvensi sama dengan `admin-api.ts` CP006), validasi `category` terhadap `CATEGORIES`, throw jelas kalau response bukan 200 atau category tidak dikenal | high | low | med |
| A2 | `src/lib/format-date.ts` — satu fungsi `formatDate(iso: string): string` → format Indonesia ("28 Juli 2026"), dipakai semua halaman | high | low | low |
| A3 | Ganti `index.astro`, `[slug].astro` dari `SAMPLE_ARTICLES` ke `getPublishedArticles()`/`getArticleBySlug()`. Excerpt di listing = `meta_description` (§1) | high | med | med |
| A4 | Hapus `src/lib/sample-articles.ts` setelah dipastikan nol referensi tersisa | high | low | low |

**Gate Tahap A**: `npm run build` sukses dengan backend lokal (`wrangler dev`) berjalan;
beranda & halaman artikel menampilkan data asli dari D1 (bukan dummy 3 artikel lama).

### Tahap B — Halaman baru

| # | Step | Confidence | Risk | Token |
|---|---|---|---|---|
| B1 | `src/pages/kategori/[kategori].astro` — `getStaticPaths()` dari `CATEGORIES`, filter artikel per kategori, reuse `EssayIndex.astro`/layout beranda agar konsisten visual (bukan desain baru) | high | low | med |
| B2 | `src/pages/tentang.astro` — copy ditulis ulang dari `author.bio` (bukan JSON mentah, `IMPLEMENTATION_PLAN.md` §6), bio jujur tanpa klaim kredensial palsu (§8 E-E-A-T) | high | low | med |

**Gate Tahap B**: kedua halaman baru diperiksa visual di browser (bukan cuma build hijau —
pelajaran wajib dari CP004/005), konsisten dengan bahasa visual Marble & Paper.

### Tahap C — SEO klasik

| # | Step | Confidence | Risk | Token |
|---|---|---|---|---|
| C1 | Install `astro-seo`, `@astrojs/sitemap`; tambah `sitemap()` ke `integrations` di `astro.config.mjs` | high | low | low |
| C2 | Pasang `<SEO />` di `BaseLayout.astro` (title/description/canonical dasar dari props existing), override `openGraph`/`article` di `ArticleLayout.astro` (title, meta_description, gambar hero, `article.publishedTime`/`modifiedTime` dari `created_at`/`updated_at`) | med | med | med |
| C3 | `public/robots.txt` — `User-agent: *`, `Allow: /`, `Sitemap: https://satryapudja.site/sitemap-index.xml` (persis `IMPLEMENTATION_PLAN.md` §8) | high | low | low |

**Gate Tahap C**: `npm run build`, buka `dist/sitemap-index.xml` dan `dist/robots.txt`,
`view-source` satu halaman artikel — pastikan tag OG/Twitter/canonical benar dan tidak
ter-mangle.

### Tahap D — RSS

| # | Step | Confidence | Risk | Token |
|---|---|---|---|---|
| D1 | `src/pages/rss.xml.js` — `GET(context)` fetch `getPublishedArticles()`, map ke `items` (`title`, `pubDate: new Date(created_at)`, `description: meta_description`, `link: /artikel/${slug}/`) | high | low | med |

**Gate Tahap D**: `dist/rss.xml` valid XML, item cocok jumlah artikel published.

### Tahap E — `llms.txt`

| # | Step | Confidence | Risk | Token |
|---|---|---|---|---|
| E1 | `src/pages/llms.txt.js` — endpoint statis yang generate teks dari `getPublishedArticles()` saat build (bukan file manual di `public/`, harus auto-update tiap ada artikel baru sesuai `IMPLEMENTATION_PLAN.md` §8) | med | low | med |

**Gate Tahap E**: `dist/llms.txt` ada, berisi daftar artikel published terbaru.

### Tahap F — JSON-LD (paling kritis untuk tujuan inti proyek — GEO)

| # | Step | Confidence | Risk | Token |
|---|---|---|---|---|
| F1 | `src/lib/json-ld.ts` — builder `buildBlogPostingSchema(article)`, `buildPersonSchema()`, `buildFaqSchema(faq_schema)` (null-safe, hanya render kalau `faq_schema` terisi) | med | med | med |
| F2 | Sisipkan `<script type="application/ld+json" set:html={JSON.stringify(schema)}>` di `ArticleLayout.astro` — **wajib pakai `set:html` dengan `JSON.stringify`, bukan template literal manual**, supaya karakter khusus (kutip, `<`, `&`) tidak merusak JSON atau bocor sebagai HTML tak ter-escape | med | med | med |
| F3 | `Person` schema wajib konsisten persis: nama "Satrya Pudja", bio, `sameAs` — sama persis di semua halaman (`IMPLEMENTATION_PLAN.md` §8 brand_entity) | high | low | low |

**Gate Tahap F (WAJIB, tidak boleh dilewat)**: build, `view-source` halaman artikel,
copy-paste isi `<script type="application/ld+json">` ke validator schema.org
(https://validator.schema.org/) atau Google Rich Results Test — pastikan valid, bukan cuma
"terlihat seperti JSON". Ini poin yang paling gampang gagal diam-diam kalau cuma dicek
`npm run build` hijau.

### Tahap G — Verifikasi akhir (checklist `IMPLEMENTATION_PLAN.md` §9)

| # | Step | Confidence | Risk | Token |
|---|---|---|---|---|
| G1 | Jalankan seluruh checklist §9 poin 1-3, 5, 8 yang relevan untuk Chapter 4 (poin 6-7 soal Deploy Hook/live domain di luar scope, itu Chapter 6) | high | low | low |

## 4. Definition of done

- [ ] `npm run build` sukses fetch dari backend lokal, nol data dummy tersisa di kode
- [ ] `/kategori/[kategori]` dan `/tentang` ada, konsisten visual dengan beranda
- [ ] `sitemap-index.xml`, `robots.txt` (`Allow: /`), `rss.xml`, `llms.txt` semua ada di `dist/`
- [ ] JSON-LD tervalidasi via validator eksternal, bukan cuma "terlihat seperti JSON"
- [ ] Tanggal publish/update terlihat sebagai teks di halaman, bukan cuma di JSON-LD
- [ ] Nama "Satrya Pudja" + bio konsisten persis di semua halaman
- [ ] Nol istilah terlarang (`grep -ri "n8n\|geo builder\|pipeline\|workflow"`)
- [ ] Nol hex mentah di komponen baru
- [ ] Diuji visual di browser 375/768/1440px untuk 2 halaman baru — bukan cuma build hijau
- [ ] `ai_docs/007_..._log.md` ditulis, `index.md` baris 007 diupdate, `todos.md` Chapter 4 dicoret

## 5. Yang sengaja TIDAK masuk CP ini

- Redesain visual — sudah selesai di CP005, CP ini hanya sambung data + tooling SEO.
- Verifikasi di domain live (`robots.txt`/JSON-LD/sitemap benar-benar tayang) → Chapter 6,
  butuh deploy dulu.
- Google Search Console/Bing submit → Chapter 6.

## 6. Catatan lintas-sesi

Referensi Deploy Hook di `todos.md` Chapter 2 semula menunjuk `-> 004`, tetapi ID tersebut
dipakai CP frontend visual. Sebelum eksekusi CP007, referensi itu sudah dikoreksi menjadi
`-> 008`; CP008 menjadi checkpoint Deploy Hook berikutnya. ID tersebut tetap perlu dicek
ulang dari `index.md` sebelum plan CP008 dibuat.
