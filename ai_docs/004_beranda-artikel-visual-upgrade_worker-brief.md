# CP 004 — Worker Brief (Skrip Eksekusi)

> **Untuk Worker.** Ini pendamping `004_beranda-artikel-visual-upgrade_revision.md`.
> Revision plan = KENAPA & APA. Dokumen ini = **PERSIS BAGAIMANA**.
>
> **Semua keputusan desain sudah final. Jangan mendesain ulang, jangan berimprovisasi,
> jangan "memperbaiki" nilai yang tertulis di sini.** Kalau ada yang tidak tercantum,
> BERHENTI dan tanya user — jangan mengarang.
>
> Baca `CLAUDE.md` (root) lebih dulu. Larangan di sana berlaku penuh di setiap step.

## Status keputusan user (sudah dijawab, jangan ditanya ulang)

| Ref | Keputusan | Nilai final |
|---|---|---|
| Q1 | Karya seni | **Opsi A + B** — foto domain publik duotone **+ parallax halus** |
| Q2 | Epigraf | ⏳ **BELUM DIJAWAB** — user pilih dari 3 kandidat. Lihat §Tahap B2. |
| Q3 | Font meta | **Boleh tambah 1 grotesque** → **Public Sans**, hanya untuk label meta |
| Q4 | Dark mode | **Dikerjakan sekarang**, satu paket dengan penulisan ulang token |

⚠️ **Q2 belum final.** Kalau saat kamu mulai user belum memilih, kerjakan Tahap A dan
sisanya, dan untuk B2 pakai placeholder `{{EPIGRAPH}}` + catat di log sebagai item terbuka.
**Jangan mengarang teks epigraf sendiri.**

---

## Urutan eksekusi — kerjakan berurutan, jangan melompat

Tiga tahap. **Setelah tiap tahap, jalankan `npm run build` dan pastikan sukses sebelum
lanjut.** Kalau token menipis, berhenti di batas tahap dan tulis resume point (`rules.md` §4).

---

# TAHAP A — Fondasi

## A1. Tulis ulang `frontend/src/styles/tokens.css`

**Ganti seluruh isi file** dengan ini. Nilai sudah dihitung dan diverifikasi kontrasnya —
jangan mengubah satu angka pun.

```css
:root {
  --background: #f5f1e8;
  --foreground: #2a2724;
  --card: #faf8f3;
  --muted: #e8e2d6;
  --muted-foreground: #6b6459;
  --border: #ddd5c7;
  --accent: #b38b6d;
  --accent-strong: #7a5c43;
  --accent-foreground: #ffffff;
  --ring: #7a5c43;

  --font-heading: 'Cormorant Garamond', Georgia, serif;
  --font-body: 'Libre Baskerville', Georgia, serif;
  --font-meta: 'Public Sans', system-ui, sans-serif;

  --text-display: clamp(2.5rem, 7vw, 4.25rem);
  --text-feature: clamp(1.75rem, 4vw, 2.5rem);
  --text-article: clamp(2rem, 5vw, 3rem);
  --text-title: 1.25rem;
  --text-body: 1.0625rem;
  --text-meta: 0.75rem;

  --leading-display: 1.05;
  --leading-title: 1.25;
  --leading-body: 1.7;
  --tracking-meta: 0.12em;

  --space-2xs: 0.5rem;
  --space-xs: 0.75rem;
  --space-sm: 1rem;
  --space-md: 1.5rem;
  --space-lg: 2.5rem;
  --space-xl: 4rem;
  --space-2xl: 6rem;

  --measure: 36rem;
  --content-max-width: 46rem;
  --radius: 2px;
  --rule-thick: 2px;
  --rule-hair: 1px;
}

:root[data-theme='dark'] {
  --background: #1c1917;
  --foreground: #e8e2d6;
  --card: #262220;
  --muted: #2e2a26;
  --muted-foreground: #a69c8d;
  --border: #3a342e;
  --accent: #c9a184;
  --accent-strong: #c9a184;
  --accent-foreground: #1c1917;
  --ring: #c9a184;
}

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-body);
  font-size: var(--text-body);
  line-height: var(--leading-body);
  -webkit-font-smoothing: antialiased;
}

h1,
h2,
h3,
h4 {
  font-family: var(--font-heading);
  font-weight: 600;
  line-height: var(--leading-title);
  margin: 0 0 0.5em;
  text-wrap: balance;
}

p {
  text-wrap: pretty;
}

a {
  color: var(--accent-strong);
}

:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 3px;
}

::selection {
  background: var(--accent-strong);
  color: var(--accent-foreground);
}

.meta {
  font-family: var(--font-meta);
  font-size: var(--text-meta);
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: var(--tracking-meta);
  color: var(--muted-foreground);
}

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

**Aturan pemakaian yang WAJIB dipatuhi di semua komponen berikutnya:**
- `--accent-strong` untuk **teks** beraksen. `--accent` **hanya** untuk garis/border/dekorasi.
  (`--accent` = 2.73:1 di light mode → gagal WCAG untuk teks.)
- `--font-meta` (Public Sans) **hanya** untuk label meta: kategori, tanggal, nav, nomor index.
  **Jangan** dipakai untuk judul atau body.

- Confidence: high · Risk: low · Token: low

## A2. Font via Astro Fonts API

**Ganti seluruh isi `frontend/astro.config.mjs`:**

```js
// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

export default defineConfig({
  site: 'https://satryapudja.site',
  output: 'static',
  fonts: [
    {
      name: 'Cormorant Garamond',
      cssVariable: '--font-cormorant',
      provider: fontProviders.google(),
      weights: [400, 600, 700],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      name: 'Libre Baskerville',
      cssVariable: '--font-baskerville',
      provider: fontProviders.google(),
      weights: [400, 700],
      styles: ['normal', 'italic'],
      subsets: ['latin'],
      fallbacks: ['Georgia', 'serif'],
    },
    {
      name: 'Public Sans',
      cssVariable: '--font-public-sans',
      provider: fontProviders.google(),
      weights: [500, 600],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
  ],
});
```

Di `BaseLayout.astro`: **hapus ketiga `<link>` Google Fonts** (preconnect + stylesheet),
ganti dengan:

```astro
---
import { Font } from 'astro:assets';
---
<Font cssVariable="--font-cormorant" preload />
<Font cssVariable="--font-baskerville" preload />
<Font cssVariable="--font-public-sans" />
```

⚠️ Astro membuat variabel CSS-nya sendiri (`--font-cormorant` dst). Di `tokens.css` kita
punya nama sendiri (`--font-heading` dst). **Jembatani keduanya** — tambahkan di `:root`
pada `tokens.css` setelah A2 selesai:

```css
--font-heading: var(--font-cormorant), Georgia, serif;
--font-body: var(--font-baskerville), Georgia, serif;
--font-meta: var(--font-public-sans), system-ui, sans-serif;
```

(menggantikan tiga baris `--font-*` di A1 yang memakai nama string).

Verifikasi: build, buka `dist/index.html`, pastikan **tidak ada** `fonts.googleapis.com`.

- Confidence: high · Risk: low · Token: low

## A3. `frontend/src/components/PaperTexture.astro`

File baru. Nol dependency, nol request jaringan.

```astro
<div class="paper-texture" aria-hidden="true"></div>

<style>
  .paper-texture {
    position: fixed;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    opacity: 0.035;
    mix-blend-mode: multiply;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E");
  }

  :global(:root[data-theme='dark']) .paper-texture {
    mix-blend-mode: screen;
    opacity: 0.025;
  }
</style>
```

Pasang sekali di `BaseLayout.astro`, sebagai elemen pertama di dalam `<body>`.
Pastikan konten halaman punya `position: relative; z-index: 2` agar tidak tertutup.

- Confidence: high · Risk: low · Token: low

## A4. `frontend/src/lib/categories.ts`

```ts
export const CATEGORIES = {
  'Classical & Modern Philosophy': 'Filsafat Klasik & Modern',
  'Philosophy of Science': 'Filsafat Ilmu',
  'Psychological Opinion & Perspective': 'Opini & Perspektif Psikologi',
} as const;

export type CategoryName = keyof typeof CATEGORIES;

export function categorySlug(category: CategoryName): string {
  return category.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function categoryGloss(category: CategoryName): string {
  return CATEGORIES[category];
}
```

**Aturan tampilan (§3.5 revision plan):** nama Inggris = primer di semua tempat.
Gloss Indonesia hanya ditampilkan di header halaman kategori dan nav — **tidak** di
label meta kecil pada daftar artikel.

- Confidence: high · Risk: low · Token: low

## A5. Toggle dark mode

- Simpan pilihan di `localStorage` dengan key `theme`.
- Terapkan lewat atribut `data-theme` di `<html>`.
- **Wajib**: script inline kecil di `<head>` **sebelum** body dirender, untuk mencegah
  flash tema salah (FOUC):

```astro
<script is:inline>
  const stored = localStorage.getItem('theme');
  const theme = stored ?? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
</script>
```

- Tombol toggle: taruh di masthead, kanan atas. Wajib `aria-label` yang jelas.
  Ikon SVG inline (Heroicons/Lucide, salin path-nya — **jangan install package**, jangan emoji).
- Minimal 44×44px area sentuh.

- Confidence: high · Risk: med · Token: med
  *(risk med: FOUC dan interaksi dengan `<ClientRouter />` di C5 — setelah C5, verifikasi
  ulang tema tidak ter-reset saat pindah halaman.)*

### ✅ Gate Tahap A
`npm run build` sukses · tidak ada `fonts.googleapis.com` di `dist/` · halaman lama masih
render (boleh terlihat belum berubah banyak) · toggle dark mode berfungsi tanpa flash.

---

# TAHAP B — Beranda

Semua komponen baru di `frontend/src/components/`. **Satu file satu komponen** (`rules.md` §9).

## B1. `Masthead.astro`

Struktur (urutan dari atas):
1. Garis `var(--rule-thick)` solid `var(--accent)` — selebar container.
2. Baris: nama situs `Satrya Pudja` (`--text-display`, `--font-heading`, weight 600,
   `--leading-display`) di kiri; di kanan label meta `Filsafat · Psikologi` + tombol tema.
3. Garis `var(--rule-hair)` solid `var(--border)`.
4. Nav kategori — 3 kategori dari `categories.ts`, class `.meta`, link ke `/kategori/[slug]`.

Wajib: `transition:name="masthead"` pada elemen `<header>` terluar.

Aturan: nama situs **bukan** `<h1>` di beranda kalau halaman punya judul lain — di beranda
ia boleh `<h1>`; di halaman artikel, `<h1>` milik judul artikel dan masthead pakai `<p>`.
Buat ini prop: `as={'h1' | 'p'}`.

- Confidence: high · Risk: low · Token: med

## B2. `Epigraph.astro`

⚠️ **Teks belum final** (lihat Status Keputusan di atas). Kandidat:
- A: `Hidup yang tak diperiksa tak layak dijalani.`
- B: `Menulis untuk mengetahui apa yang sebenarnya saya pikirkan.`
- C: `Yang sulit bukan menemukan jawaban, melainkan bertahan cukup lama di dalam pertanyaan.`

Kalau user belum memilih: render `{{EPIGRAPH}}` dan catat sebagai item terbuka di log.
**Jangan memilih sendiri, jangan mengarang teks lain.**

Gaya: `--font-heading`, italic, ~`1.375rem`, `color: var(--muted-foreground)`,
`max-width: var(--measure)`, padding vertikal `--space-lg`, diapit garis hairline.

- Confidence: high · Risk: low · Token: low

## B3. `FeaturedArticle.astro`

Props: `article` (slug, title, excerpt, category, date), `artwork` (opsional).
Struktur: label kategori (`.meta`, `--accent-strong`) → judul `<h2>` `--text-feature`
(link, `text-decoration: none`) → excerpt (`--muted-foreground`, `max-width: var(--measure)`)
→ tanggal (`.meta`).
Ditutup garis `var(--rule-thick)` `var(--border)` di bawah.

Hover judul: underline tumbuh 200ms. Gunakan `background-image` linear-gradient 1px +
`background-size` transition — **jangan** animasikan `width`/`height` (`CLAUDE.md` §2, perf).

- Confidence: high · Risk: low · Token: med

## B4. `ArticleIndex.astro`

Daftar bergaris bernomor. **BUKAN grid kartu** (`CLAUDE.md` §2 poin 6).

Desktop (≥768px) — CSS Grid per item:
```css
.item {
  display: grid;
  grid-template-columns: 3rem 1fr 6rem;
  gap: var(--space-md);
  align-items: baseline;
  padding: var(--space-md) 0;
  border-bottom: var(--rule-hair) solid var(--border);
}
```
Kolom: nomor urut (`.meta`, `--accent`) | judul + kategori | tanggal (`.meta`, rata kanan).

Mobile (<768px): jadi satu kolom — urutan kategori → judul → tanggal. Nomor disembunyikan
(`display: none`), bukan dipaksa muat.

Nomor diformat 2 digit (`01`, `02`) dari index array.
⚠️ Uji di 375px. Grid gutter paling sering pecah di sini.

- Confidence: high · Risk: med · Token: med

## B5. Rakit ulang `frontend/src/pages/index.astro`

Susun: `Masthead` → `Epigraph` → `FeaturedArticle` (artikel index 0) →
`ArticleIndex` (sisanya) → footer.
Data dummy tetap di file ini (API baru ada di Chapter 2). Tambah 2-3 artikel dummy lagi
supaya index terlihat berirama. Kategori dummy **wajib** salah satu dari 3 nilai di
`categories.ts` — jangan mengarang kategori baru.
Semua CSS layout lama di `index.astro` dipindah ke komponen masing-masing.

- Confidence: high · Risk: low · Token: low

## B6. `Artwork.astro` — karya seni + parallax

**Sumber gambar (WAJIB domain publik / CC0, jangan ambil dari Google Images):**
The Met Open Access, Rijksmuseum Rijksstudio, Art Institute of Chicago, Getty Open Content,
Smithsonian Open Access.

Simpan di `frontend/src/assets/artwork/`. Buat `frontend/src/assets/artwork/CREDITS.md`
berisi judul karya, institusi, dan URL sumber untuk tiap file.

Komponen: `<Image />` dari `astro:assets`, dibungkus container `overflow: hidden`.
Wajib `alt` deskriptif (mis. `"Bust marmer Romawi, potret seorang filsuf"`).
⚠️ `alt` **tidak boleh** menyebut istilah terlarang `CLAUDE.md` §1.

**Duotone** (murni CSS, nol pemrosesan gambar):
```css
.artwork img {
  filter: grayscale(1) contrast(1.1);
  mix-blend-mode: multiply;
}
.artwork {
  background: var(--accent);
}
```

**Parallax — CSS scroll-driven, NOL JavaScript, NOL GSAP:**
```css
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .artwork img {
      animation: artwork-drift linear both;
      animation-timeline: view();
      animation-range: entry 0% exit 100%;
    }
    @keyframes artwork-drift {
      from { transform: scale(1.08) translateY(-1.5%); }
      to   { transform: scale(1.08) translateY(1.5%); }
    }
  }
}
```
`scale(1.08)` mencegah celah di tepi saat translate. Browser tanpa dukungan
`animation-timeline` cukup menampilkan gambar diam — itu perilaku yang diterima,
jangan tambahkan polyfill.

**Disiplin penempatan** (`revision` §3.4): 1 karya di beranda mendampingi masthead,
1 hero per artikel, emblem kecil per kategori.
❌ **JANGAN** memberi thumbnail pada tiap item di `ArticleIndex` — itu mengubahnya jadi
grid kartu yang dilarang.

Perf: gambar di atas fold → `loading="eager"`. Sisanya `loading="lazy"`.
Selalu beri `width`/`height` eksplisit agar CLS = 0.

- Confidence: med · Risk: med · Token: med

### ✅ Gate Tahap B
Build sukses · beranda diuji di 375/768/1024/1440px tanpa horizontal scroll ·
tidak ada grid kartu · `grep` hex mentah nol hasil.

---

# TAHAP C — Halaman artikel

## C1. `frontend/src/layouts/ArticleLayout.astro`

Urutan: `Masthead` (dengan `as="p"`) → hero `Artwork` → label kategori → `<h1>`
(`--text-article`) → byline `Satrya Pudja` + **tanggal publish terlihat sebagai teks**
(bukan hanya metadata — `IMPLEMENTATION_PLAN.md` §8, sinyal freshness) → konten → footer artikel.

- Confidence: high · Risk: low · Token: med

## C2. Tipografi konten artikel

Di `ArticleLayout`, bungkus slot konten dalam `.prose` dan gunakan `:global()`:
- `max-width: var(--measure)`, `font-size: var(--text-body)`, `line-height: var(--leading-body)`
- `h2`/`h3` dengan `margin-top: var(--space-lg)`
- `blockquote` = pull quote: tanpa background, tanpa border-radius; garis kiri 2px
  `var(--accent)`, teks `--font-heading` italic, ukuran ~`1.375rem`
- `figure`/`figcaption`: caption `.meta`, rata tengah
- Drop cap pada paragraf pertama:

```css
.prose > p:first-of-type::first-letter {
  float: left;
  font-family: var(--font-heading);
  font-size: 3.5em;
  line-height: 0.82;
  font-weight: 600;
  padding-right: 0.08em;
  color: var(--accent-strong);
}
```

⚠️ **Guard drop cap**: `::first-letter` rusak kalau paragraf diawali tag inline
(`<strong>`, `<em>`). Konten datang dari database sebagai HTML, jadi ini nyata. Batalkan
drop cap kalau paragraf pertama tidak diawali teks polos — pakai `:not()` semampunya, dan
catat batasannya di log.

- Confidence: high · Risk: med · Token: med

## C3. `frontend/src/pages/artikel/[slug].astro`

`getStaticPaths()` dari data dummy. **Pindahkan data dummy ke
`frontend/src/lib/sample-articles.ts`** supaya beranda dan halaman artikel memakai sumber
yang sama (`rules.md` §9: dipakai >1 file → modul terpisah). Perbarui B5 agar mengimpor
dari sini.
Tiap artikel dummy butuh field `content` berisi HTML beberapa paragraf + satu `<h2>` +
satu `<blockquote>`, supaya gaya C2 benar-benar teruji.

- Confidence: high · Risk: low · Token: med

## C4. Footer artikel

Bio ringkas Satrya Pudja (2-3 kalimat, sinyal E-E-A-T) + link kategori + link `/tentang`.
Nama penulis **wajib persis** `Satrya Pudja` di semua tempat (`IMPLEMENTATION_PLAN.md` §8,
konsistensi entitas). Jangan menyingkat, jangan memberi gelar/kredensial palsu.

- Confidence: high · Risk: low · Token: low

## C5. View Transitions

Di `<head>` `BaseLayout.astro`:
```astro
---
import { ClientRouter } from 'astro:transitions';
---
<ClientRouter />
```
❌ **BUKAN** `<ViewTransitions />` — nama itu sudah tidak berlaku di Astro 7.

Masthead sudah punya `transition:name="masthead"` dari B1.
⚠️ **Setelah ini, uji ulang toggle dark mode (A5)** — navigasi ClientRouter bisa
mereset `data-theme`. Kalau ter-reset, pindahkan penerapan tema ke listener
`astro:after-swap`.

- Confidence: med · Risk: low · Token: low

---

## Definition of done (semua wajib dicentang)

- [ ] `cd frontend && npm run build` sukses, nol warning baru
- [ ] `grep -ri "n8n\|geo builder\|pipeline\|workflow" frontend/src frontend/astro.config.mjs` → nol hasil
- [ ] `grep -rn "#[0-9a-fA-F]\{6\}" frontend/src --include=*.astro` → nol hasil
- [ ] Tidak ada `fonts.googleapis.com` di `dist/`
- [ ] Diuji 375 / 768 / 1024 / 1440px — tanpa horizontal scroll
- [ ] Dark mode: tidak ada flash, tetap bertahan saat pindah halaman
- [ ] `:focus-visible` terlihat di semua link/tombol
- [ ] `--accent` tidak dipakai sebagai warna teks di mana pun
- [ ] Semua `<Image />` punya `alt` bermakna; `CREDITS.md` terisi
- [ ] `ai_docs/004_beranda-artikel-visual-upgrade_log.md` ditulis
- [ ] `ai_docs/index.md` baris 004 → `done`
- [ ] Item terbuka (mis. teks epigraf kalau masih `{{EPIGRAPH}}`) dicatat jelas di log

## Kalau ragu

BERHENTI dan tanya user. Jangan mengarang warna, teks copy, kategori, nama API Astro,
atau keputusan desain yang tidak tertulis di dokumen ini.
