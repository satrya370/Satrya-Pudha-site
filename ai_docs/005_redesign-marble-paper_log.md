# Log — CP 005 Redesign "Marble & Paper"

> Mengikuti `005_redesign-marble-paper_revision.md`. Merevisi CP 004 (ditolak user).

## Status: selesai, diverifikasi visual di browser (bukan hanya `npm run build` hijau).

## Keputusan user sebelum eksekusi

Ditanya via `AskUserQuestion` dengan preview ASCII 3 arah (Marble & Paper / Galeri Gelap
sepenuhnya / Buang krem-kontras tinggi). **User memilih "Marble & Paper"** — ritme
gelap-terang-terang-gelap, palet krem dipertahankan dengan ujung gelap baru.

## Ringkasan eksekusi

### Gambar — dikerjakan PERTAMA (pelajaran dari kegagalan CP004)
- Diambil 4 karya domain publik langsung dari The Met Open Access API (`isPublicDomain: true`
  diverifikasi per objek sebelum diunduh): kepala marmer dewi Yunani (cover), potret marmer
  Kaisar Konstantinus (featured + kategori Classical & Modern Philosophy), globe langit
  1579 (Philosophy of Science), studi kepala ca. 1780 (Psychological Opinion & Perspective).
- Disimpan di `src/assets/artwork/` + `CREDITS.md` berisi judul/tanggal/institusi/sumber.
- Semua lewat `<Image />` — build otomatis konversi ke WebP (1.3-3.2MB → 5-120KB per varian).

### Token & fondasi
- `tokens.css`: ditambah `--marble`, `--marble-soft`, `--stone`, `--accent-light`. Kontras
  dihitung eksplisit (bukan ditaksir): teks krem di atas marble 15.94:1, accent-light di
  atas marble 8.12:1 — keduanya lolos WCAG AAA.
- `motion.css` baru: utilitas `.reveal`, `.parallax-drift`, `.cover-fade`, `.letter-reveal`
  — semua `animation-timeline: view()` CSS murni, nol dependency JS baru, dibungkus
  `prefers-reduced-motion: no-preference`.

### Komponen baru (menggantikan seluruh komponen CP004)
`Cover.astro` (100vh, nama 12vw reveal per huruf, patung + parallax drift), `FeaturedEssay.astro`
(asimetris, gambar + kartu teks overlap), `EssayIndex.astro` (baris berselang-seling,
thumbnail, hover), `ClosingSection.astro`, `SiteNav.astro` (pengganti Masthead lama — sticky,
muncul setelah scroll >60vh, menyimpan nav kategori + toggle dark mode).

Komponen lama dihapus setelah dipastikan nol referensi tersisa: `Masthead.astro`,
`Epigraph.astro`, `FeaturedArticle.astro`, `ArticleIndex.astro`.

`ArticleLayout.astro` diberi hero gambar 70vh (judul overlay di atas gambar gelap),
konsisten dengan bahasa visual cover.

## Bug ditemukan & diperbaiki selama verifikasi visual (bukan cuma build)

Ini poin penting: **CP004 gagal justru karena semua cek otomatis hijau sementara hasilnya
jelek.** CP ini menambahkan gate eksplisit: dilarang klaim selesai tanpa screenshot yang
dilihat langsung. Dua bug nyata ditemukan lewat proses itu:

1. **Dead space raksasa di FeaturedEssay.** Teknik "bleed gambar ke tepi viewport" pakai
   `margin-left: calc(-1 * (100vw - 100%) / 2)` — salah, karena `100%` di situ resolve ke
   lebar kolom grid sempit (34rem), bukan container penuh, sehingga tinggi gambar meledak
   jadi 1732px dan menyeret ruang kosong besar di sebelah kartu teks. Diperbaiki: ganti ke
   `height: 30rem` tetap + `margin-left: -1.5rem` (membatalkan padding container, bukan
   viewport-relative). Baris turun dari 1732px → 735px, diverifikasi lewat pengukuran DOM
   langsung (`getBoundingClientRect`), bukan cuma dilihat sekilas.
2. **Dark mode reset saat navigasi artikel.** `data-theme` di-set sekali oleh inline script
   di awal load, tapi `<ClientRouter />` melakukan soft-navigation yang tidak menjalankan
   ulang script itu — tema kembali ke default di halaman artikel. Diperbaiki dengan
   listener `astro:after-swap` yang menerapkan ulang tema dari `localStorage` setiap swap.
   Diverifikasi: toggle ke dark → klik artikel → `document.documentElement.dataset.theme`
   tetap `"dark"`.

## Catatan alat — bukan bug situs

Screenshot Playwright `fullPage: true` merender elemen `.reveal`/`.parallax-drift` dalam
keadaan macet di frame animasi awal (opacity 0) karena Chromium menghitung
`animation-timeline: view()` secara salah saat menyusun capture halaman-penuh dari banyak
posisi scroll. Ini artefak alat capture, **bukan** bug yang akan dilihat pengguna nyata —
dikonfirmasi dengan screenshot per-viewport setelah scroll manual, di mana semua section
tampil benar. Verifikasi visual berikutnya untuk halaman dengan animasi scroll-driven
sebaiknya pakai screenshot per-viewport, bukan `fullPage`.

## Verifikasi dijalankan

- `npm run build` → sukses, 4 halaman, gambar teroptimasi otomatis ke WebP.
- Cek otomatis: nol istilah terlarang, nol hex mentah, nol Google Fonts CDN, `--accent`
  tidak dipakai sebagai warna teks.
- **Screenshot manual di 1440px**: cover, featured (sebelum & sesudah fix dead space),
  essay index, closing — semua diperiksa mata langsung.
- **Screenshot manual di 375px**: cover, featured, essay index (nomor tersembunyi sesuai
  desain, tidak ada overflow horizontal), closing — semua diperiksa mata langsung.
- **Halaman artikel** (`/artikel/akrasia-aristoteles`) diperiksa — hero, drop cap, judul
  overlay semua sesuai desain.
- **Dark mode**: toggle diklik langsung, kontras diperiksa visual, persistensi lintas
  navigasi ClientRouter diverifikasi dan bug-nya diperbaiki (lihat di atas).
- Kontras token gelap dihitung eksplisit lewat kode (WCAG relative luminance), bukan ditaksir.

## Item yang belum diuji (di luar scope verifikasi visual sesi ini)

- Keyboard navigation (`:focus-visible`) belum diuji manual dengan Tab.
- Belum ada uji lighthouse/performance untuk beban total halaman (gambar sudah WebP kecil,
  tapi belum diukur end-to-end).
- Halaman `/kategori/[kategori]`, `/tentang`, `/rss.xml` belum ada — di luar scope CP ini
  (Chapter 4).

## Update index.md

Baris 005: status → `done` (dengan catatan item belum diuji di atas). Baris 004: `revised`.
