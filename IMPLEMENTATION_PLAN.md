# Implementation Plan — satryapudja.site

> Dokumen ini adalah rencana teknis (desain arsitektur & keputusan). Proses kerja AI
> (Planner/Worker/Reviewer, CP, brief wajib, dsb) ada di `rules.md`. Konteks integrasi
> dengan workflow n8n ("Aritcle Geo Builder") ada di `Context.md` — baca ketiganya
> sebelum mengerjakan CP apa pun.

## Konteks
Situs blog pribadi Satrya Pudja (filsafat & psikologi reflektif), dipindah dari WordPress.com Free karena batasan krusial untuk AI-visibility (GEO/AEO): tag `<script>` JSON-LD di-strip, tidak bisa upload `llms.txt`, `robots.txt` tidak bisa dikustomisasi (sempat ketemu `Disallow: /` — situs lama sempat memblokir semua crawler).

**PENTING — pemisahan konteks (instruksi eksplisit user):** situs ini adalah **produk** (blog publik atas nama Satrya Pudja), terpisah total dari **cara produksinya** (workflow n8n yang menghasilkan draft artikel). Tidak boleh ada istilah "GEO Builder", "n8n", "pipeline", "workflow", atau jargon tooling internal mana pun muncul di desain/copy/branding situs ini. Detail mekanisme integrasi n8n ada di `Context.md`, TAPI istilah itu tidak boleh bocor ke frontend/copy situs.

Domain: `satryapudja.site` (aktif, registrar Rumahweb, expired 2027-07-28).

## Perubahan arsitektur penting (revisi dari draf awal)
Draf pertama pakai Astro Content Collections (artikel = file Markdown di repo, edit = commit git). **Ini diganti** — user eksplisit minta CRUD CMS beneran dengan backend, bukan alur git-Markdown. Draf ini menggantikannya total.

---

## 1. Arsitektur keseluruhan

```
┌─────────────┐      POST /api/articles       ┌──────────────────────┐
│  n8n (write │ ─────────────────────────────▶│  Backend: Cloudflare │
│  pipeline)  │      (API key auth)            │  Worker + Hono + D1  │
└─────────────┘                                └──────────┬───────────┘
                                                            │
                     ┌──────────────────────────────────────┤
                     │ trigger Deploy Hook setelah create/edit
                     ▼                                      │
          ┌─────────────────────┐                           │
          │  Cloudflare Pages   │◀── build: fetch semua ─────┘
          │  build Astro (SSG)  │    artikel dari API saat build
          └──────────┬──────────┘
                     │
                     ▼
        satryapudja.site (halaman statis: beranda, artikel, kategori)
        + /admin (SSR, login password, form edit → PUT/DELETE ke Worker)
```

Prinsip: **halaman publik tetap statis** (paling optimal untuk GEO — HTML polos, tercepat, JSON-LD tidak bisa di-strip apa pun). **Hanya `/admin` yang dinamis** (butuh data live + auth).

## 2. Backend — Cloudflare Worker + Hono + D1

**Kenapa stack ini**: TypeScript native (sesuai permintaan), tetap 100% gratis (tier Cloudflare Workers/D1 generous untuk blog personal), satu ekosistem dengan Cloudflare Pages yang sudah dipakai untuk hosting frontend — tidak perlu provider tambahan.

### Skema database (D1 / SQLite)
```sql
CREATE TABLE articles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,           -- HTML hasil konversi (reuse logic CP018 di sisi n8n)
  meta_description TEXT NOT NULL,
  category TEXT NOT NULL,          -- salah satu dari 3 kategori tetap (lihat §5)
  tags TEXT NOT NULL,              -- JSON array string, mis. '["philosophy","stoicism"]'
  status TEXT NOT NULL DEFAULT 'draft',  -- 'draft' | 'published'
  geo_score INTEGER,               -- skor GEO internal dari n8n, buat referensi admin (TIDAK ditampilkan ke publik)
  faq_schema TEXT,                 -- JSON array {question, answer}, boleh NULL
  created_at TEXT NOT NULL,        -- ISO 8601
  updated_at TEXT NOT NULL
);

CREATE INDEX idx_articles_status ON articles(status);
CREATE INDEX idx_articles_category ON articles(category);
```

### Endpoint API
| Method | Path | Auth | Fungsi |
|---|---|---|---|
| `POST` | `/api/articles` | API key (header `X-API-Key`) | Dipanggil n8n — buat artikel baru, default `status: draft` |
| `GET` | `/api/articles` | publik (baca saja, hanya `status='published'`) | Dipakai Astro saat build untuk generate halaman statis |
| `GET` | `/api/articles/:slug` | publik | Detail 1 artikel (dipakai build) |
| `GET` | `/api/admin/articles` | session admin | List **semua** artikel termasuk draft, buat admin panel |
| `PUT` | `/api/admin/articles/:id` | session admin | Edit artikel (termasuk ubah `status` draft→published) |
| `DELETE` | `/api/admin/articles/:id` | session admin | Hapus artikel |
| `POST` | `/api/admin/login` | — | Login admin (password statis, lihat §4) |

**Dua lapis auth berbeda, jangan disatukan:**
- n8n → backend: **API key statis** di header (disimpan sebagai secret Cloudflare Worker, disimpan juga di `Credential_information.md` sisi n8n).
- Admin panel → backend: **login password** (lihat §4), hasilnya session cookie/token pendek.

## 3. Trigger rebuild — menyambungkan CRUD ke situs statis

Setiap kali ada **create** (dari n8n) atau **edit yang mengubah status jadi `published`/edit konten artikel published** (dari admin panel), backend memanggil **Cloudflare Pages Deploy Hook** (URL webhook, dibuat sekali di pengaturan project Cloudflare Pages) via `fetch()` dari dalam Worker. Ini men-trigger Astro build ulang, yang saat build memanggil `GET /api/articles` untuk ambil semua artikel `published` dan generate halaman statis.

**Catatan penting**: draft (`status='draft'`) TIDAK memicu rebuild otomatis — cuma tersimpan di database, terlihat di admin panel, tidak muncul di situs publik sampai diubah jadi `published` (baik oleh n8n langsung kalau run mode publish, atau manual lewat admin panel setelah direview).

## 4. Admin panel (`/admin`)

- Route dinamis (`export const prerender = false` di Astro, atau halaman terpisah di luar output statis) — **satu-satunya bagian situs yang tidak statis**.
- **Auth: password statis tunggal** (dikonfirmasi user — karena hanya 1 pengguna). Disimpan sebagai secret di Worker (`ADMIN_PASSWORD`), dibandingkan saat login, hasil sukses → cookie session (HttpOnly, Secure, short-lived, mis. 7 hari).
- Fitur: list semua artikel (termasuk draft) dengan status badge, tombol edit (buka form: title, content, meta_description, category, tags, status), tombol hapus, tombol "Publish" (ubah status + trigger rebuild).
- **Tidak perlu WYSIWYG rich-text editor kompleks** di v1 — textarea untuk `content` (isinya HTML hasil konversi dari n8n) sudah cukup; bisa ditingkatkan belakangan kalau terasa kurang nyaman.

## 5. Kategori & tags (konsistensi dengan sistem lama)
Pertahankan 3 kategori yang sudah dipakai di `content-context.json` (sisi n8n) supaya konsisten:
- `Classical & Modern Philosophy`
- `Philosophy of Science`
- `Psychological Opinion & Perspective`

Ini bukan tabel terpisah (tidak perlu relasi kompleks untuk 3 kategori tetap) — cukup kolom `TEXT` dengan validasi di level API (tolak kalau bukan salah satu dari 3 itu).

## 6. Struktur halaman publik (arsitektur "majalah", bukan "landing page SaaS")

```
/                     → Beranda: daftar artikel published terbaru, tanpa hero besar generik.
                         Nama situs kecil di atas, 1 kalimat tagline reflektif,
                         lalu langsung daftar artikel (judul + excerpt + tanggal).
/artikel/[slug]       → Halaman artikel penuh (statis, generate saat build).
/kategori/[kategori]  → Filter per kategori.
/tentang              → Halaman "Tentang" — copy dari author.bio (ditulis ulang jadi
                         copy halaman, bukan JSON mentah).
/rss.xml              → Feed RSS.
/admin                → CRUD panel (satu-satunya halaman dinamis, lihat §4).
```

Navigasi minimal: nama situs, link kategori utama, link Tentang. Tidak ada mega-menu, tidak ada search bar mencolok di atas fold.

## 7. Keputusan desain visual (dikonfirmasi user)

| Aspek | Pilihan |
|---|---|
| Gaya visual | Minimalis-clean |
| Palet warna | Netral & muted — eksplisit BUKAN kombinasi hitam-editorial + aksen pink terang (pola umum blog/SaaS ala-AI) |
| Tipografi | Serif — pairing "Editorial Classic" (Cormorant Garamond + Libre Baskerville) |
| Referensi desain | `ui-ux-pro-max-skill` (`D:\ui-ux-pro-max-skill`), kategori Magazine/Blog + Minimalism & Swiss Style, disaring ulang agar tidak generik-AI |

### Palet warna final
```css
--background: #F5F1E8;      /* krem hangat, bukan putih tajam */
--foreground: #2A2724;      /* charcoal hangat, bukan hitam pekat */
--card: #FAF8F3;
--muted: #E8E2D6;
--muted-foreground: #6B6459;
--border: #DDD5C7;
--accent: #B38B6D;          /* taupe/cokelat hangat — pengganti pink */
--accent-foreground: #FFFFFF;
--ring: #B38B6D;
```
Dark mode (opsional, fase belakangan): jangan sekadar invert — tetap keluarga warna hangat (`#1C1917` background, bukan `#000000` pekat).

### Tipografi final
```css
font-family: 'Cormorant Garamond', serif;   /* heading */
font-family: 'Libre Baskerville', serif;    /* body */
```
Google Fonts: `family=Cormorant+Garamond:wght@400;500;600;700&family=Libre+Baskerville:wght@400;700`

### Larangan eksplisit — hindari ciri khas "desain AI generik"
1. Tidak ada gradient ungu-biru.
2. Tidak ada glassmorphism kecuali benar-benar fungsional.
3. Tidak ada rounded-corner seragam ekstrem (`16px+` di semua elemen) — Swiss Minimalism minim border-radius (`0-4px`).
4. Tidak ada ilustrasi hero generik (orang abstrak melayang, blob shapes, ikon 3D isometrik).
5. Tidak ada shadow berlebihan/berlapis.
6. Layout tidak boleh terasa seperti template SaaS landing page (hero besar → 3 kartu fitur → testimoni → CTA) — ini blog, bukan produk yang dijual.

## 8. SEO & GEO/AEO Optimization

### SEO klasik
- **`astro-seo`** (npm package) — kelola meta `title`/`description`, Open Graph, Twitter Card, canonical URL dalam satu komponen per halaman, diisi dari field database.
- **`@astrojs/sitemap`** — auto-generate `sitemap.xml` dari seluruh halaman hasil build statis.
- **`astro:assets`** (bawaan Astro) — optimasi gambar (ukuran, format, lazy-load, `alt` text wajib diisi).
- **Google Search Console + Bing Webmaster Tools** — setup manual 1x setelah situs live: verifikasi kepemilikan, submit sitemap.

### GEO/AEO (fokus utama proyek ini)
- **`public/robots.txt`**:
  ```
  User-agent: *
  Allow: /

  Sitemap: https://satryapudja.site/sitemap-index.xml
  ```
- **`public/llms.txt`** — di-generate saat build (script kecil yang query `GET /api/articles`, tulis daftar artikel ke file ini), bukan statis manual, supaya otomatis update tiap ada artikel baru.
- **JSON-LD** (`BlogPosting` + `Person` + `FAQPage` kalau `faq_schema` terisi) — ditulis ke `<head>` tiap halaman artikel statis via Astro layout. Karena HTML statis murni, **tidak ada yang bisa strip** (beda dari WordPress.com).
- **RSS feed** (`@astrojs/rss`) — penuhi kategori `signals.has_rss` di GEO Optimizer.
- **Tanggal publish/update terlihat di teks halaman**, bukan cuma di JSON-LD/metadata — sinyal freshness harus kebaca ganda.
- **Konsistensi entitas penulis** — nama "Satrya Pudja" + bio + `sameAs` (link sosial) sama persis di semua halaman (di teks visible, bukan cuma schema) — ini yang dinilai kategori `brand_entity` GEO Optimizer.

### Strategi mitigasi risiko "konten AI" (bukan trik teknis, ini kebijakan proses)
Google tidak menghukum konten karena dibuat AI — kebijakan spam mereka menyasar spesifik **"scaled content abuse"** (volume tinggi tanpa pengawasan manusia, semata mengelabui ranking). Mitigasi yang sudah built-in ke arsitektur ini:
1. **Draft-first, publish butuh keputusan sadar** — `status` default `draft`, admin panel memungkinkan review sebelum `published` (bukan auto-publish membabi-buta).
2. **Kedalaman argumen** — hasil kerja kualitas prosa (CP020 di sisi n8n) langsung berdampak di sini, bukan berdiri sendiri.
3. **E-E-A-T terlihat di halaman** — bio penulis & framing jujur (tanpa klaim kredensial palsu) tampil di `/tentang`, bukan cuma di JSON-LD.
4. **Jangan publish volume tinggi mendadak** — cadence publish wajar, bukan puluhan artikel sekaligus.
5. **Internal linking antar-artikel yang relevan** — dipertahankan dari aturan "artikel terkait" yang sudah ada di prompt Writer n8n.

## 9. Yang HARUS diverifikasi (jangan asumsi)
1. Desain benar-benar personal, bukan template — review 1 halaman contoh dulu sebelum lanjut ke seluruh situs.
2. `robots.txt` live benar-benar `Allow: /`.
3. JSON-LD di halaman live benar-benar utuh (`view-source`), tidak ter-mangle.
4. Font Cormorant Garamond/Libre Baskerville nyaman dibaca di ukuran body sebenarnya — cek di browser, bukan cuma mockup.
5. Tidak ada teks/komentar kode yang menyebut "n8n"/"GEO Builder"/istilah pipeline internal di kode maupun copy situs.
6. Deploy Hook benar-benar men-trigger rebuild dalam waktu wajar (uji end-to-end: create artikel via API → cek situs live ter-update).
7. Auth admin panel benar-benar menahan akses tanpa password (uji akses tanpa login harus ditolak).
8. `GET /api/articles` yang dipakai Astro saat build HANYA mengembalikan `status='published'` — draft tidak boleh bocor ke halaman publik.

## 10. Dokumen terkait
- `rules.md` — proses kerja AI (Planner/Worker/Reviewer, CP, aturan coding).
- `Context.md` — mekanisme integrasi dengan workflow n8n "Aritcle Geo Builder".
- `ai_docs/todos.md` — backlog per chapter.
- `ai_docs/index.md` — index tracker CP.
