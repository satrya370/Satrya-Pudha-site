# CP 005 — Revision Plan: Redesign "Marble & Paper"

> **Merevisi:** CP 004 (`004_beranda-artikel-visual-upgrade_revision.md`) — **DITOLAK user.**
> **Alasan penolakan (kata user):** hasilnya tidak berbeda dari CP001, terlalu banyak section
> teks, tidak ada estetika, tidak ada animasi, "kayak personal jurnal".
> **Penilaian saya: penolakan itu benar.** Lihat §1.

---

## 1. Post-mortem CP004 — kenapa gagal

Screenshot hasil CP004 diperiksa langsung di browser (1440px). Temuan konkret:

1. **Enam garis horizontal dalam satu layar.** Bukan desain — tumpukan pembatas.
2. **Konten terkunci di kolom 46rem di tengah**, sementara garis aksen atas melebar penuh
   viewport → terbaca rusak, bukan disengaja.
3. **Epigraf mengambang di ruang kosong besar** → terlihat seperti kecelakaan layout.
4. **Nav kategori patah ke baris kedua** dengan ragged kanan berantakan.
5. **Nol titik fokus visual.** Tidak ada satu objek pun untuk dilihat mata.
6. **Nol gambar, nol animasi.** Step B6 (artwork) ditunda, jadi satu-satunya elemen yang
   akan membedakannya secara visual tidak pernah ada.
7. Semua permukaan warna beige yang sama → tanpa kedalaman, tanpa layer, tanpa kontras.

### Akar masalah (ini yang harus diperbaiki, bukan cuma gejalanya)

`IMPLEMENTATION_PLAN.md` §7 adalah **daftar larangan tanpa daftar keberadaan**: tidak ada
gradient, tidak ada shadow, tidak ada radius >4px, tidak ada ilustrasi, tidak ada hero,
tidak ada yang "terasa template". Mengeksekusi daftar itu secara harfiah menghasilkan
**ketiadaan** — dan ketiadaan bukan desain.

Kesalahan saya: saya patuh pada larangan dan tidak pernah menetapkan **apa yang ADA**.
Ditambah dial query yang saya set sendiri ke `--variance 6 --motion 3 --density 3` — secara
harfiah meminta "seimbang, gerak minim, renggang". Saya meminta hasil membosankan dan
mendapatkannya.

**CP ini membalik pendekatan: mulai dari apa yang ADA di layar, larangan jadi filter di
belakang — bukan sebaliknya.**

---

## 2. Riset — `ui-ux-pro-max-skill`, query ulang dengan dial benar

Dial: `--variance 9` (bold/asymmetric), `--motion 8` (complex), `--density 4`.

| Style match | Yang diambil |
|---|---|
| **Parallax Storytelling** | Scroll-driven narrative, 3-5 layer, full-screen chapter, `position: sticky`, Intersection Observer, depth perception |
| **Kinetic Typography** | Teks oversized **sebagai elemen visual utama**, reveal per huruf, scroll-triggered, split text |
| **Storytelling-Driven** | Struktur bab, image-text alternating, section transitions |
| **Skeuomorphism** | Tekstur/grain, material depth — dipakai terbatas untuk marmer & kertas |

**Ditolak sadar dari rekomendasi database** (ketiganya tetap menyodorkan pola yang sama):
- Accent pink `#EC4899` + "Editorial black" → pola generik yang dilarang `IMPLEMENTATION_PLAN.md` §7.
- Font Outfit / Space Grotesk → tidak nyambung dengan filsafat; Cormorant tetap dipakai.
- Acid Yellow `#DFE104` (Kinetic Brutalism) → terlalu keras untuk topik.
- Glassmorphism / ambient blob (Modern Dark) → dilarang §7 poin 2 & 4.

---

## 3. Konsep desain: **"Marble & Paper"**

Situs ini adalah dialog antara **dua material**:
**marmer** (pemikiran klasik — dingin, gelap, terpahat) dan
**kertas** (tulisannya sendiri — hangat, terang, terbaca).

Ini tesis visualnya. Bukan dekorasi yang ditempel, tapi alasan kenapa tiap elemen ada.
Kontras dua material inilah yang memberi halaman kedalaman, ritme, dan drama — persis yang
hilang di CP004.

### 3.1 Perubahan paling menentukan: palet dapat ujung gelap

Masalah CP004 bukan warnanya salah, tapi **cuma ada satu ujung**. Semua permukaan terang.
Tanpa gelap, tidak ada kontras; tanpa kontras, tidak ada drama.

```css
--paper:        #F5F1E8;   /* ADA — kertas hangat */
--ink:          #2A2724;   /* ADA — teks */
--marble:       #1A1614;   /* BARU — near-black hangat, section gelap */
--marble-soft:  #241F1B;   /* BARU — elevasi dalam section gelap */
--stone:        #C9C2B4;   /* BARU — abu-beige dingin, tone marmer */
--accent:       #B38B6D;   /* ADA — garis/dekorasi SAJA, bukan teks */
--accent-strong:#7A5C43;   /* ADA — teks beraksen di atas terang */
--accent-light: #D4A57F;   /* BARU — teks beraksen di atas gelap */
```

Palet lama **tidak dibuang** — diberi ujung gelap yang selama ini hilang.
`IMPLEMENTATION_PLAN.md` §7 sendiri sudah menyebut `#1C1917` untuk dark mode; ini konsisten
dengan keluarga warna hangat yang sama, bukan arah baru.

### 3.2 Struktur beranda — 4 bagian, bukan 6 tumpukan teks

```
┌──────────────────────────────────────────────────────┐
│ ██████████████ COVER · 100vh · --marble ████████████ │
│ ███                                                  │
│ ███   SATRYA                    ┌──────────────┐    │
│ ███   PUDJA                     │              │    │
│ ███   ˄ Cormorant 12vw          │  BUST MARMER │    │
│ ███     reveal per huruf        │  chiaroscuro │    │
│ ███                             │  parallax    │    │
│ ███   Filsafat · Psikologi      │  drift       │    │
│ ███                             └──────────────┘    │
│ ███   ↓ scroll                                       │
└──────────────────────────────────────────────────────┘
        ˄ INI COVER MAJALAH, BUKAN HERO SaaS.
          Tidak ada tombol CTA, tidak ada value prop,
          tidak ada kartu fitur. Cuma nama + patung + 1 baris.

┌──────────────────────────────────────────────────────┐
│  --paper                                             │
│  ┌────────────────┐                                  │
│  │                │  CLASSICAL & MODERN              │
│  │  gambar bleed  │                                  │
│  │  keluar tepi   │  Akrasia Aristoteles:            │
│  │  kiri layar    │  Bertindak Melawan               │
│  │                │  Pengetahuan                     │
│  │                │  ˄ 3.5rem, blok teks menimpa     │
│  └────────────────┘    gambar sedikit (overlap)      │
│                        excerpt · 28 Juli 2026        │
└──────────────────────────────────────────────────────┘
        ˄ ASIMETRIS + OVERLAP = kedalaman.
          Bukan dua kolom rapi bersebelahan.

┌──────────────────────────────────────────────────────┐
│  --paper · INDEKS ESAI (baris berselang-seling)      │
│                                                       │
│  01 ─────────────────────────────  [img]             │
│     Stoic Ethics: Mengapa Kebajikan Penting          │
│     ˄ 2.25rem — bukan 1.25rem seperti CP004          │
│                                                       │
│  [img]  ────────────────────────────────  02         │
│         Kesadaran dan Materi                          │
│                                                       │
│  hover: gambar scale 1.04, garis aksen menggambar    │
│         kiri→kanan, judul geser 8px                   │
└──────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────┐
│ ██████████ PENUTUP · --marble ██████████████████████ │
│ ███   satu kalimat posisi penulis, besar             │
│ ███   → Tentang    → RSS                             │
└──────────────────────────────────────────────────────┘
```

**Jumlah section turun dari 6 → 4**, dan tiap section punya alasan visual berbeda
(gelap-cover → terang-featured → terang-indeks → gelap-penutup). Ritme gelap/terang inilah
yang menggantikan tumpukan garis horizontal.

### 3.3 Tipografi — di sinilah Cormorant akhirnya berguna

| Elemen | Ukuran | Catatan |
|---|---|---|
| Nama di cover | `clamp(4rem, 12vw, 11rem)` | Cormorant 600, `letter-spacing: -0.02em`, `line-height: 0.9` |
| Judul featured | `clamp(2.25rem, 5vw, 3.5rem)` | Naik dari 2.5rem |
| Judul indeks | `clamp(1.5rem, 3vw, 2.25rem)` | **Naik dari 1.25rem** — ini penyebab utama indeks CP004 terasa seperti daftar belanja |
| Body | `1.0625rem` | Tetap |
| Meta | `0.75rem` uppercase, tracking `0.12em` | Tetap, Public Sans |

Di 12vw, kontras stroke dan terminal tajam Cormorant akhirnya terlihat. Di CP004 ia dipakai
1.5rem dan jadi serif generik — font mahal dipakai murah.

### 3.4 Animasi — nol dependency baru

Semua pakai CSS scroll-driven + Intersection Observer. **Tidak perlu GSAP.**

| Efek | Teknik |
|---|---|
| Nama cover muncul per huruf | `@keyframes` + `animation-delay` bertingkat per `<span>` |
| Parallax patung | `animation-timeline: view()` + `translateY`/`scale` |
| Reveal blok teks saat scroll | `animation-timeline: view()`, `opacity` + `translateY(24px)` |
| Cover memudar saat scroll keluar | `animation-timeline: view()` + `opacity`/`scale` |
| Hover kartu indeks | `transform: scale(1.04)` gambar + garis aksen `background-size` 0→100% |
| Transisi antar halaman | `<ClientRouter />` (sudah terpasang) |

Semua dibungkus `@media (prefers-reduced-motion: no-preference)`.
Browser tanpa `animation-timeline` → elemen tampil statis (degradasi wajar, tanpa polyfill).

### 3.5 Gambar — ini yang tidak boleh ditunda lagi

**Kegagalan terbesar CP004: step artwork ditunda, jadi tidak ada gambar sama sekali.
Di CP ini, gambar dikerjakan LEBIH DULU, bukan terakhir.**

- Sumber CC0/domain publik: The Met Open Access, Rijksmuseum, Art Institute of Chicago,
  Getty Open Content, Smithsonian Open Access.
- Materi: bust marmer Yunani/Romawi (cover + featured), engraving astronomi antik
  (Philosophy of Science), studi arang/anatomi (Psychological Opinion).
- Treatment: grayscale + kontras naik, di-blend ke `--marble`/`--stone` agar menyatu palet.
- Disimpan di `frontend/src/assets/artwork/` + `CREDITS.md` (judul, institusi, URL).
- Wajib `<Image />` dari `astro:assets`, `width`/`height` eksplisit, `alt` bermakna.

---

## 4. Yang tetap dijaga

- Nol dependency npm baru.
- Nol istilah `n8n`/`pipeline`/`workflow` di `frontend/`.
- Nol hex mentah di komponen — semua via token.
- `output: 'static'` — HTML statis penuh, JSON-LD tidak bisa di-strip.
- Kontras teks ≥ 4.5:1 (termasuk semua kombinasi baru di atas `--marble`).
- Tidak ada gradient ungu-biru, glassmorphism, radius ekstrem, shadow berlapis, blob.
- Tidak ada CTA/kartu fitur/testimoni — cover ≠ hero SaaS.

## 5. Penyimpangan dari `IMPLEMENTATION_PLAN.md` §7 — butuh persetujuan user

| § | Aturan asli | Penyimpangan | Alasan |
|---|---|---|---|
| §7 poin 4 | Tidak ada ilustrasi hero | Cover 100vh dengan foto patung | Objek 3D nyata bersejarah, bukan ilustrasi generik. Ini satu-satunya cara memberi titik fokus visual. |
| §7 poin 6 | Tidak ada hero besar | Cover majalah 100vh | Dibatasi ketat: tanpa CTA, tanpa value prop, tanpa kartu fitur — pembeda dari template SaaS |
| §7 palet | 9 token terang | +4 token (`--marble`, `--marble-soft`, `--stone`, `--accent-light`) | Tanpa ujung gelap tidak ada kontras. Konsisten dengan `#1C1917` yang §7 sendiri sebut untuk dark mode. |
| §7 tipografi | 2 keluarga | +Public Sans (sudah disetujui di CP004) | Tetap |

## 6. Steps

### Tahap A — Gambar & token (dikerjakan PERTAMA)
| # | Step | Conf | Risk | Token |
|---|---|---|---|---|
| A1 | Unduh 4-5 karya CC0, simpan di `src/assets/artwork/` + `CREDITS.md` | med | med | med |
| A2 | Tambah token gelap §3.1 ke `tokens.css`, verifikasi kontras tiap pasangan | high | low | low |
| A3 | Utilitas animasi bersama di `src/styles/motion.css` (reveal, parallax, drift) | high | low | low |

### Tahap B — Cover & beranda
| # | Step | Conf | Risk | Token |
|---|---|---|---|---|
| B1 | `Cover.astro` — 100vh, `--marble`, nama 12vw reveal per huruf, patung + parallax | med | med | high |
| B2 | `FeaturedEssay.astro` — asimetris, gambar bleed kiri, teks overlap | med | med | med |
| B3 | `EssayIndex.astro` — baris berselang-seling, judul 2.25rem, hover interaktif | high | med | med |
| B4 | `ClosingSection.astro` — `--marble`, kalimat posisi, link | high | low | low |
| B5 | Rakit `index.astro`; **hapus** `Epigraph.astro` & `Masthead.astro` lama | high | low | low |

### Tahap C — Halaman artikel
| # | Step | Conf | Risk | Token |
|---|---|---|---|---|
| C1 | Hero artikel: gambar + judul overlay, konsisten bahasa visual cover | high | med | med |
| C2 | Nav sticky ringkas muncul setelah scroll (pengganti masthead lama) | med | med | med |
| C3 | Prose: drop cap, pull-quote, reveal on scroll | high | low | med |

### Tahap D — Verifikasi (WAJIB, tidak boleh dilewat lagi)
| # | Step | Conf | Risk | Token |
|---|---|---|---|---|
| D1 | **Screenshot Playwright 375/768/1440 + tunjukkan ke user sebelum klaim selesai** | high | low | med |
| D2 | Cek kontras semua pasangan baru; keyboard nav; reduced-motion | high | low | low |

**Aturan baru yang mengikat Worker:** CP ini **tidak boleh** ditandai selesai berdasarkan
"build sukses". Wajib ada screenshot yang dilihat mata sendiri lebih dulu. Kegagalan CP004
lolos justru karena semua cek otomatis hijau sementara halamannya jelek.

## 7. Definition of done

- [ ] Screenshot 375/768/1440 diperiksa langsung, bukan hanya `npm run build` hijau
- [ ] Ada gambar nyata di halaman (bukan ditunda)
- [ ] Ada animasi nyata (reveal, parallax, hover)
- [ ] Ritme gelap/terang terlihat — bukan satu bidang beige
- [ ] Maksimum 4 section di beranda
- [ ] Nol istilah terlarang · nol hex mentah · kontras ≥4.5:1
- [ ] User menyatakan puas secara eksplisit **sebelum** status jadi `done`

## 8. Catatan: tabrakan ID lintas-sesi (sudah diperbaiki)

Sesi backend paralel memakai ID `002` (`backend-foundation-d1-public-api`, done) dan `003`
(`admin-auth-crud`, pending) untuk pekerjaan Chapter 2. CP frontend yang awalnya bernomor
`002` (beranda-artikel-visual-upgrade) dan `003` (redesign ini) ditemukan bentrok dengan
keduanya. Diperbaiki dengan rename ke `004` dan `005` — lihat `ai_docs/index.md` untuk
penomoran final.
