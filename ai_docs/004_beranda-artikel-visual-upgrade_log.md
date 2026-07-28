# Log — CP 004 Beranda & Artikel Visual Upgrade

> Mengikuti `004_beranda-artikel-visual-upgrade_revision.md` dan
> `004_beranda-artikel-visual-upgrade_worker-brief.md`.
> **ID asli saat ditulis adalah 002 — di-rename ke 004 karena bentrok dengan CP backend
> paralel (`002_backend-foundation-d1-public-api`, `003_admin-auth-crud`). Lihat §Penomoran.**

## Status akhir: DITOLAK user, digantikan oleh CP 005 (`005_redesign-marble-paper_revision.md`).

## Ringkasan eksekusi

Tahap A (fondasi token, Fonts API, tekstur kertas, dark mode) dan Tahap B (masthead,
epigraf, featured article, index bernomor) serta sebagian besar Tahap C (layout artikel,
tipografi prose, halaman dummy) selesai dieksekusi dan lolos semua cek otomatis
(`npm run build`, grep istilah terlarang, grep hex mentah, grep Google Fonts CDN).

Step B6/C1 (artwork/karya seni domain publik) **ditunda** — dicatat sebagai item terbuka
di log ini, bukan dikerjakan.

## Kenapa ditolak

User memeriksa hasilnya langsung di browser dan menyatakan tegas: hasilnya tidak berbeda
dari CP001, terlalu banyak section berisi teks-dan-garis, tidak ada estetika, tidak ada
animasi — "kayak personal jurnal".

**Penilaian setelah tinjauan ulang: penolakan itu tepat.** Screenshot menunjukkan enam garis
horizontal dalam satu layar, epigraf mengambang di ruang kosong, nav kategori patah baris,
dan — paling menentukan — nol gambar sama sekali karena step artwork (B6) ditunda ke
"nanti" yang tidak pernah datang.

## Akar masalah (root cause, dicatat agar tidak terulang)

`IMPLEMENTATION_PLAN.md` §7 berisi **daftar larangan** (tidak ada gradient, shadow, radius
besar, ilustrasi, hero) **tanpa daftar apa yang harus ada**. Eksekusi CP ini menuruti
larangan secara harfiah tanpa pernah menetapkan elemen visual positif — hasilnya adalah
ketiadaan, bukan minimalis yang disengaja. Ditambah query awal ke `ui-ux-pro-max-skill`
memakai dial `--variance 6 --motion 3 --density 3` (seimbang/gerak minim/renggang) — secara
harfiah meminta hasil yang membosankan.

## Tindak lanjut

Lihat CP `005_redesign-marble-paper_revision.md` — pendekatan dibalik total: mulai dari
apa yang ADA di layar (kontras gelap-terang, gambar karya seni domain publik, animasi
scroll-driven), larangan `IMPLEMENTATION_PLAN.md` §7 dipakai sebagai filter di belakang,
bukan cetak biru.

## Penomoran

CP ini semula ditulis dengan ID `002` (dua sesi paralel, satu untuk frontend/visual, satu
untuk backend Chapter 2, memilih ID yang sama secara independen). Ditemukan tabrakan saat
menulis `index.md`: sesi backend sudah memakai `002` (`backend-foundation-d1-public-api`,
done) dan `003` (`admin-auth-crud`, pending). Semua file dan referensi internal CP ini
di-rename dari `002` → `004` sebelum status akhir dicatat. Tidak ada histori git yang
hilang (file masih untracked saat rename dilakukan).

## Update index.md

Baris 004: status `pending` → `revised` (ditolak user, dilanjutkan di CP 005), bukan `done`.
