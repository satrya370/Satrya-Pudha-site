# CP 004 — Revision Plan: Peningkatan Visual Beranda & Halaman Artikel

> **Jenis:** Revision plan (Reviewer, `rules.md` §5)
> **Merevisi:** CP `001_astro-fondasi-design-system` — status CP001 diubah jadi `revised`.
> **Alasan revisi formal (bukan reject-minor):** perubahan ini mengubah **scope & pendekatan**
> visual CP001 (menambah art direction, sistem tipografi baru, aset gambar, halaman artikel),
> bukan sekadar typo/penamaan. Sesuai `rules.md` §5 → wajib `NNN` baru, bukan menimpa 001.

## Label CP (ringkasan)

| Aspek | Nilai | Alasan |
|---|---|---|
| Risk | **medium** | Murni presentasional — tidak menyentuh backend/skema/API. Risiko utama: hasil akhir tetap terasa generik, atau aset gambar merusak performa. Keduanya reversible. |
| Confidence | **high** | Arah sudah dikonfirmasi user, dan divalidasi silang ke `ui-ux-pro-max-skill` (style match: *Editorial Grid / Magazine*). |
| Token/limit usage | **medium-high** | Dua halaman + sistem token + aset. **Wajib chunking** (`rules.md` §3) → dieksekusi dalam 3 tahap, lihat §5. |

Karena `token usage = high` → step dipecah jadi sub-langkah kecil sesuai `rules.md` §3.
Karena `risk` tidak tinggi **dan** `confidence` tinggi → **tidak** perlu split sub-CP A/B.

---

## 1. Kenapa CP001 perlu direvisi

Halaman hasil CP001 secara teknis benar (token terpasang, font benar, palet sesuai
`IMPLEMENTATION_PLAN.md` §7) tapi ditolak user karena **terlalu sederhana**. Diagnosis teknis:

1. **Skala tipografi rata.** `site-name` 1.5rem vs `article h2` 1.75rem — nyaris sama besar.
   Tidak ada titik masuk mata, halaman terbaca sebagai daftar, bukan publikasi.
2. **Cormorant Garamond dipakai di ukuran yang salah.** Ini *display serif* — kontras stroke
   tinggi dan terminal tajamnya baru muncul di `≥3rem`. Di 1.5rem ia jadi serif generik.
3. **Tidak ada ritme.** Semua item artikel identik. Tidak ada hierarki editorial.
4. **Aksen `--accent` nyaris tak terpakai** — hanya label kategori kecil + hover.
5. **Krem terbaca sebagai "flat beige"**, bukan "kertas". Tidak ada tekstur/kedalaman.
6. **`body` 1.125rem terlalu besar untuk Libre Baskerville** — font ini punya x-height besar;
   di 18px terasa gemuk dan measure jadi ~72 karakter (di atas rentang nyaman 60-68).

## 2. Riset & referensi (dasar keputusan, bukan selera)

**Sumber 1 — `ui-ux-pro-max-skill`** (referensi yang dimandatkan `IMPLEMENTATION_PLAN.md` §7):
- Style match: **Editorial Grid / Magazine** — Performance ⚡ Excellent, Accessibility ✓ WCAG AAA,
  CSS Grid 10/10, Complexity Low. Device teknis yang disebut: `::first-letter` drop cap,
  named grid areas, pull quote, `figure/figcaption`, section divider, asymmetric grid.
- **Temuan penting:** palet default database untuk style ini adalah `#18181B` + accent
  `#EC4899` — dicatat sebagai *"Editorial black + accent pink"*. Ini **persis pola yang
  dilarang** `IMPLEMENTATION_PLAN.md` §7. Palet hangat kita **dipertahankan**, rekomendasi
  warna database **ditolak sadar**.
- Style pendukung: **Anti-Polish / Raw Aesthetic** — paper texture overlay, `--texture-opacity`,
  Kraft Brown `#C4A77D`. Warna itu praktis identik dengan `--accent: #B38B6D` milik kita →
  konvergen, bukan konflik. Ini jalur sah menuju "estetik/seni" tanpa jatuh ke 3D generik.
- Dial yang dipakai: `--variance 6` (balanced/modern), `--motion 3` (subtle), `--density 3` (spacious).

**Sumber 2 — publikasi filsafat/psikologi modern sebagai pembanding art direction:**
Aeon, Psyche, Noema, The Point, Lapham's Quarterly, The Paris Review. Benang merahnya:
tipografi serif berskala besar + **karya seni domain publik**, bukan ilustrasi vektor.
Ini yang menjawab permintaan "seni/estetik" secara autentik.

**Sumber 3 — dokumentasi Astro 7 (diverifikasi via context7, bukan asumsi):**
- View Transitions memakai **`<ClientRouter />`** dari `astro:transitions`.
  ⚠️ Database skill masih menyebut `<ViewTransitions />` — **itu nama lama, jangan dipakai.**
- **Fonts API sudah stabil** di Astro 7: `fontProviders.google()` di `astro.config.mjs` +
  komponen `<Font />` dari `astro:assets`. Ini menggantikan `<link>` ke Google CDN
  yang sekarang ada di `BaseLayout.astro`.
- `astro:assets` `<Image />` untuk optimasi gambar (wajib, jangan `<img>` untuk aset lokal).

---

## 3. Keputusan desain

### 3.1 Art direction: "Masthead Majalah" (dikonfirmasi user)

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  rule tebal 2px
  SATRYA PUDJA                Filsafat · Psikologi
  ˄ display, Cormorant 600     ˄ meta, uppercase tracked
───────────────────────────────────────────────────  hairline 1px
  "Hidup yang tak diperiksa tak layak dijalani"      epigraf, italic
───────────────────────────────────────────────────
  [ARTIKEL FEATURED — judul 2.5rem, excerpt, tanggal]
═══════════════════════════════════════════════════
  01   Judul artikel                        27 Jul
  ─────────────────────────────────────────────────
  02   Judul artikel                        25 Jul
```

Rule ganda (tebal → tipis) adalah device masthead cetak klasik; itu yang memberi "otoritas
publikasi" tanpa menambah satu komponen pun.

### 3.2 Sistem tipografi baru (ganti nilai di `tokens.css`)

Fluid pakai `clamp()` — tidak ada breakpoint keras untuk ukuran teks.

| Token | Nilai | Pemakaian |
|---|---|---|
| `--text-display` | `clamp(2.5rem, 7vw, 4.25rem)` | Masthead nama situs |
| `--text-feature` | `clamp(1.75rem, 4vw, 2.5rem)` | Judul artikel featured |
| `--text-article` | `clamp(2rem, 5vw, 3rem)` | Judul di halaman artikel |
| `--text-title` | `1.25rem` | Judul di index list |
| `--text-body` | `1.0625rem` | Body — **turun dari 1.125rem**, lihat §1 poin 6 |
| `--text-meta` | `0.75rem` + `letter-spacing: 0.12em` + uppercase | Kategori, tanggal, nav |
| `--measure` | `36rem` | Lebar baca body (~64 karakter) |
| `--leading-display` | `1.05` | Judul besar harus rapat |
| `--leading-body` | `1.7` | Tetap |

**Keputusan font: tetap 2 keluarga.** Meta memakai Libre Baskerville uppercase + tracking
lebar, bukan menambah sans ketiga — menghormati `rules.md` §9 (jangan menambah dependency/
keputusan di luar `IMPLEMENTATION_PLAN.md` tanpa diskusi). Lihat §6 kalau kamu mau meninjau ini.

### 3.3 Tekstur kertas (disetujui user)

SVG `feTurbulence` inline sebagai data-URI (nol request tambahan), `opacity: 0.035`,
`mix-blend-mode: multiply`, `position: fixed`, `pointer-events: none`, `aria-hidden`.
Efeknya nyaris tak disadari secara sadar tapi mengubah krem dari "warna" jadi "material".

### 3.4 Jawaban untuk "estetik / seni / 3D tapi tetap nyambung"

Ini permintaan yang bersinggungan dengan `IMPLEMENTATION_PLAN.md` §7 poin 4
(*larangan ilustrasi hero generik / ikon 3D isometrik*). Analisis: yang dilarang di sana
adalah **3D generik tanpa makna** (blob, orang abstrak melayang, ikon isometrik).
Yang diusulkan di bawah adalah kebalikannya — **objek tiga dimensi nyata yang secara
historis melekat pada filsafat itu sendiri.**

**Opsi A — Karya seni domain publik, treatment duotone (REKOMENDASI).**
- **Materi:** foto patung marmer klasik (bust Yunani/Romawi), engraving astronomi/anatomi
  antik, studi arang. Patung marmer = objek 3D asli dengan chiaroscuro nyata — memberi
  kedalaman dan "seni" tanpa satu pun ciri AI-generik.
- **Sumber legal (semua bebas pakai, wajib dicatat atribusinya di repo):**
  The Met Open Access (CC0), Rijksmuseum Rijksstudio, Art Institute of Chicago (CC0),
  Getty Open Content, Smithsonian Open Access (CC0).
- **Treatment:** duotone — bayangan dipetakan ke `#2A2724`, highlight ke `#F5F1E8`, lalu
  grain §3.3 menimpanya. Hasilnya foto menyatu jadi bagian palet, bukan tempelan.
- **Penempatan (disiplin — ini situs baca, bukan galeri):**
  - 1 karya di beranda, mendampingi masthead (bukan hero besar).
  - 1 karya sebagai hero halaman artikel.
  - Emblem kecil per kategori.
  - ❌ **Tidak** ada thumbnail per item di daftar artikel — itu akan mengubahnya jadi
    grid kartu, yang dilarang `IMPLEMENTATION_PLAN.md` §7 poin 6.
- **Pemetaan kategori → jenis karya:**
  | Kategori | Jenis karya |
  |---|---|
  | Classical & Modern Philosophy | Bust marmer, patung portrait |
  | Philosophy of Science | Engraving astronomi, orrery, plat Haeckel |
  | Psychological Opinion & Perspective | Studi arang wajah/tangan, gambar anatomi |

**Opsi B — Kedalaman pseudo-3D (opsional, murah).**
Parallax halus + scale pada karya seni saat scroll (`transform` saja, 300-400ms, `power1.out`,
wajib hormati `prefers-reduced-motion`). Memberi dimensi tanpa WebGL. Sesuai dial `--motion 3`.

**Opsi C — WebGL/`<canvas>` 3D asli — DITOLAK untuk v1.** Alasan: menambah JS berat ke situs
yang seluruh nilainya ada di HTML statis murni (§GEO), tidak terbaca crawler, dan justru
paling berisiko terasa "AI generik". Bisa ditinjau ulang jauh di belakang.

### 3.5 Kategori bilingual (jawaban user: "bilingual, nativenya Inggris")

- **Kanonik = Inggris.** Nilai di database, URL (`/kategori/philosophy-of-science`), dan
  JSON-LD tetap Inggris — konsisten dengan `Context.md` dan skema `IMPLEMENTATION_PLAN.md` §5.
- **Tampilan = Inggris primer + gloss Indonesia sekunder**, hanya di tempat yang ruangnya cukup
  (header halaman kategori, nav). Di label meta kecil: Inggris saja.
  ```
  Philosophy of Science
  Filsafat Ilmu              ← gloss, --text-meta, --muted-foreground
  ```
- Implementasi: satu modul `src/lib/categories.ts` berisi peta kanonik→gloss. Satu sumber
  kebenaran, dipakai beranda + halaman kategori + halaman artikel (`rules.md` §9: dipakai
  >1 file → wajib modul terpisah, bukan co-located).

### 3.6 Perbaikan teknis yang ikut dibereskan

| Perubahan | Alasan |
|---|---|
| Google Fonts CDN `<link>` → Astro Fonts API | Self-host, hilangkan request pihak ketiga, preload otomatis, LCP lebih baik |
| `<ClientRouter />` + `transition:name="masthead"` | Masthead tidak berkedip saat pindah halaman. Progressive enhancement — HTML tetap statis penuh |
| `astro:assets` `<Image />` | Wajib untuk semua karya seni; `alt` diisi deskripsi + atribusi |
| `prefers-reduced-motion` | Belum ada sama sekali di CP001 |
| Focus ring visible | Belum ada; `--ring` sudah didefinisikan tapi tak dipakai |

---

## 4. Yang TIDAK berubah (pagar eksplisit)

- Palet warna `IMPLEMENTATION_PLAN.md` §7 — **tidak diubah sedikit pun**, hanya dipakai lebih berani.
- Pasangan font Cormorant Garamond + Libre Baskerville.
- `output: 'static'`, arsitektur, skema DB, endpoint API — **tidak disentuh**.
- Larangan §7 poin 1-6 tetap berlaku penuh.
- Tidak ada dependency npm baru. Semua di atas pakai fitur bawaan Astro 7 + CSS.
- Tidak ada istilah "n8n"/"pipeline"/"GEO Builder" di kode maupun copy (`rules.md` §0).

---

## 5. Steps (chunked — 3 tahap eksekusi Worker)

> `rules.md` §4: satu run Worker = satu CP, dan wajib berhenti kalau mendekati batas token
> dengan menulis *resume point*. Tiga tahap di bawah adalah titik henti alami — Worker boleh
> menyelesaikan Tahap A lalu stop, dan run berikutnya lanjut di Tahap B (`rules.md` §7).

### Tahap A — Fondasi (tanpa perubahan halaman yang terlihat)

| # | Step | Confidence | Risk | Token |
|---|---|---|---|---|
| A1 | Tulis ulang `src/styles/tokens.css`: tambah skala tipografi §3.2, skala spasi (spacious, 24-96px), `--measure`, `--rule-thick`/`--rule-hair` | high | low | low |
| A2 | Pindahkan font ke Astro Fonts API — `fonts: [...]` di `astro.config.mjs`, `<Font />` di `BaseLayout`, hapus `<link>` Google CDN | high | low | low |
| A3 | Komponen `src/components/PaperTexture.astro` (§3.3), dipasang sekali di `BaseLayout` | high | low | low |
| A4 | `src/lib/categories.ts` — peta kanonik→gloss Indonesia (§3.5) | high | low | low |
| A5 | Base: `prefers-reduced-motion`, `:focus-visible` pakai `--ring`, `::selection` | high | low | low |

### Tahap B — Beranda

| # | Step | Confidence | Risk | Token |
|---|---|---|---|---|
| B1 | `src/components/Masthead.astro` — nama display + rule ganda + nav kategori + `transition:name` | high | low | med |
| B2 | `src/components/Epigraph.astro` — epigraf (teks final: lihat §6 Q2) | high | low | low |
| B3 | `src/components/FeaturedArticle.astro` — artikel terbaru, judul `--text-feature` | high | low | med |
| B4 | `src/components/ArticleIndex.astro` — daftar bernomor, grid `[nomor \| konten \| tanggal]`, tanggal di gutter, collapse di mobile | high | med | med |
| B5 | Rakit ulang `src/pages/index.astro` dari komponen di atas (data dummy tetap — API baru ada di Chapter 2) | high | low | low |
| B6 | Sisipkan 1 karya seni pendamping masthead via `<Image />` (§3.4 Opsi A) | med | med | med |

### Tahap C — Halaman artikel

| # | Step | Confidence | Risk | Token |
|---|---|---|---|---|
| C1 | `src/layouts/ArticleLayout.astro` — hero karya seni, judul `--text-article`, byline, tanggal publish **terlihat di teks** (`IMPLEMENTATION_PLAN.md` §8) | high | low | med |
| C2 | Tipografi konten artikel: `--measure`, drop cap `::first-letter`, gaya `blockquote` pull-quote, `figure/figcaption`, hierarki h2/h3 | high | med | med |
| C3 | `src/pages/artikel/[slug].astro` dengan `getStaticPaths()` + data dummy | high | low | med |
| C4 | Footer artikel: bio penulis ringkas + kategori (sinyal E-E-A-T, `IMPLEMENTATION_PLAN.md` §8) | high | low | low |
| C5 | `<ClientRouter />` di `BaseLayout` + `transition:name` pada masthead | med | low | low |

**Catatan risk `med` pada B4/B6/C2:** B4 karena grid gutter mudah pecah di viewport sempit
(wajib uji 375px). B6 karena aset gambar bisa jadi beban LCP (wajib `<Image />` + dimensi
eksplisit, `loading="eager"` hanya untuk yang di atas fold). C2 karena drop cap sering rusak
kalau paragraf pertama diawali tag inline — beri guard CSS.

---

## 6. Keputusan user — SUDAH DIJAWAB

| Ref | Pertanyaan | Jawaban user | Dampak |
|---|---|---|---|
| Q1 | Karya seni domain publik duotone? | **Ya — Opsi A + B** (duotone **+ parallax halus**) | Tahap B6 & C1 aktif. Parallax pakai CSS `animation-timeline: view()` — nol JS, nol dependency. Deviasi dari §7 poin 4 **disetujui eksplisit user**. |
| Q2 | Epigraf | ⏳ **Belum final** — 3 kandidat diajukan, user memilih | Tahap B2 pakai placeholder `{{EPIGRAPH}}` kalau belum dipilih saat Worker mulai |
| Q3 | Font ketiga untuk meta | **Ya — tambah 1 grotesque** → **Public Sans** | Menggantikan keputusan "tetap 2 font" di §3.2. Public Sans **hanya** untuk label meta, tidak untuk judul/body |
| Q4 | Dark mode | **Sekarang**, satu paket dengan penulisan ulang token | Tambah step A5 (toggle + anti-FOUC) dan blok `:root[data-theme='dark']` di A1 |

**Catatan penyimpangan tercatat dari `IMPLEMENTATION_PLAN.md`:**
- §7 poin 4 (larangan ilustrasi/3D) — dideviasikan untuk karya seni domain publik. Disetujui user.
- §7 tipografi (2 keluarga font) — ditambah Public Sans khusus meta. Disetujui user.
- §7 dark mode ("fase belakangan") — dimajukan ke CP ini. Disetujui user.

## 6b. Temuan aksesibilitas dari CP001 (bug nyata, diperbaiki di CP ini)

`src/pages/index.astro` memakai `color: var(--accent)` (`#B38B6D`) untuk `.article-category`
di atas `--background` (`#F5F1E8`). Rasio kontras terukur **2.73:1** — **gagal WCAG AA**
(minimum 4.5:1).

Perbaikan: tambah token `--accent-strong: #7A5C43` (**5.42:1**, lolos) khusus untuk teks.
`--accent` tetap ada tapi **hanya boleh** untuk garis, border, dan dekorasi non-teks.
Aturan ini dicatat permanen di `CLAUDE.md` §5.

## 6c. Dokumen eksekusi

Skrip langkah-demi-langkah dengan kode siap tempel ada di
**`004_beranda-artikel-visual-upgrade_worker-brief.md`** — dokumen itu yang dipakai Worker,
bukan file ini. File ini = alasan & keputusan; worker brief = cara.

Pagar permanen project (berlaku lintas CP) dicatat di **`CLAUDE.md`** di root repo,
yang otomatis terbaca setiap sesi.

---

## 7. Definition of done

- [ ] `npm run build` sukses, nol warning baru.
- [ ] Diuji di 375 / 768 / 1024 / 1440px — tanpa horizontal scroll.
- [ ] Kontras teks ≥ 4.5:1 diverifikasi (khususnya `--muted-foreground` di `--background`).
- [ ] `:focus-visible` terlihat di semua link; navigasi keyboard utuh.
- [ ] `prefers-reduced-motion` dihormati.
- [ ] Semua `<Image />` punya `alt` bermakna + atribusi tercatat.
- [ ] Nol kemunculan istilah "n8n"/"GEO Builder"/"pipeline"/"workflow" di `frontend/`.
- [ ] Palet masih persis `IMPLEMENTATION_PLAN.md` §7 — tidak ada hex liar di komponen.
- [ ] Font dirender dari Astro Fonts API, bukan `<link>` Google CDN.
- [ ] Ditinjau langsung di browser oleh user (`IMPLEMENTATION_PLAN.md` §9 poin 1 & 4).
- [ ] `ai_docs/004_..._log.md` ditulis; baris `index.md` untuk 001 dan 004 di-update.

## 8. Dokumen terkait

- CP asal: `001_astro-fondasi-design-system_plan.md`
- `IMPLEMENTATION_PLAN.md` §7 (desain visual), §8 (SEO/GEO), §9 (verifikasi)
- `rules.md` §3 (aturan plan), §5 (aturan revision), §9 (aturan coding)
