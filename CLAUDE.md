# CLAUDE.md — Aturan Tetap Project satryapudja.site

> Dibaca otomatis setiap sesi. Ini **pagar permanen**, bukan tugas.
> Tugas spesifik ada di `ai_docs/`. Baca file ini sampai habis sebelum tool call pertama.

## 0. Wajib dibaca sebelum kerja

Sebelum mengubah apa pun: `IMPLEMENTATION_PLAN.md`, `rules.md`, `Context.md`,
lalu plan CP yang sedang dikerjakan di `ai_docs/`.
**Jangan menebak keputusan yang sudah tertulis di dokumen itu.**

**BRIEF WAJIB** (`rules.md` §0): sebelum tool call pertama dalam satu run, tulis brief
singkat berisi (1) pemahaman tugas, (2) langkah yang akan diambil, (3) estimasi token.
Ini absolut, bukan opsional.

## 1. Larangan mutlak — melanggar = pekerjaan ditolak

1. **JANGAN menulis kata `n8n`, `GEO Builder`, `pipeline`, `workflow`, `automation`
   di mana pun dalam folder `frontend/`** — termasuk komentar kode, nama variabel, nama file,
   dan `alt` text. Situs ini identitasnya "blog Satrya Pudja", bukan hasil automasi.
   Istilah itu hanya boleh di `ai_docs/`, `Context.md`, `IMPLEMENTATION_PLAN.md`, `rules.md`.
2. **JANGAN menambah dependency npm apa pun** tanpa persetujuan user lebih dulu.
   Dilarang keras: Tailwind, GSAP, framer-motion, React/Vue/Svelte, UI library apa pun.
   Yang sudah disepakati: `astro`, dan nanti `astro-seo`, `@astrojs/sitemap`, `@astrojs/rss`.
3. **JANGAN menulis nilai warna mentah** (`#hex`, `rgb()`, `hsl()`) di dalam komponen.
   Selalu `var(--nama-token)`. Semua warna hidup di `src/styles/tokens.css`.
4. **JANGAN mengubah palet warna.** Nilainya dikunci di `IMPLEMENTATION_PLAN.md` §7.
5. **JANGAN memakai `<img>` untuk aset lokal.** Pakai `<Image />` dari `astro:assets`.
6. **JANGAN menyentuh backend/skema DB/endpoint API** kecuali CP-nya memang tentang itu.

## 2. Larangan visual — "desain AI generik" (`IMPLEMENTATION_PLAN.md` §7)

Melanggar salah satu = ditolak, walau kodenya valid:

1. Tidak ada gradient ungu-biru (atau gradient dekoratif apa pun).
2. Tidak ada glassmorphism / `backdrop-filter` dekoratif.
3. Tidak ada `border-radius` besar. **Maksimum 4px.** Default project `--radius: 2px`.
4. Tidak ada ilustrasi hero generik: orang abstrak melayang, blob, ikon 3D isometrik.
5. Tidak ada `box-shadow` berlapis. Kalau butuh pemisah, pakai garis 1px `var(--border)`.
6. Tidak ada layout template SaaS (hero besar → 3 kartu fitur → testimoni → CTA).
   **Ini blog/majalah, bukan halaman produk.** Daftar artikel = daftar bergaris,
   BUKAN grid kartu.
7. Tidak ada emoji sebagai ikon.

## 3. Aturan coding (`rules.md` §9)

- **1 file = 1 komponen/fungsi utama.** Jangan menumpuk banyak komponen di satu file.
- Helper yang dipakai >1 file → pindahkan ke modul sendiri (`src/lib/`).
- **Jangan menulis komentar yang menjelaskan APA yang dilakukan kode.** Nama sudah cukup.
  Komentar hanya untuk alasan non-obvious (KENAPA).
- Minimalis. Jangan menambah abstraksi/lapisan/fitur yang tidak diminta CP saat ini.
- Jangan membuat file `README`/dokumentasi baru kecuali diminta.

## 4. Astro 7 — API yang benar (JANGAN pakai ingatan lama)

Project ini pakai **Astro 7.1.4**. Beberapa API berubah nama dari versi lama:

| Salah (versi lama) | Benar (Astro 7) |
|---|---|
| `<ViewTransitions />` | `<ClientRouter />` dari `astro:transitions` |
| `<link>` ke Google Fonts CDN | `fonts: [...]` di `astro.config.mjs` + `<Font />` dari `astro:assets` |
| `<img src="...">` | `<Image />` dari `astro:assets` |

Kalau ragu soal API Astro, **cek dokumentasi resmi via context7 — jangan menebak.**
Menebak nama API = build gagal.

## 5. Aksesibilitas — wajib, bukan bonus

- Kontras teks minimal **4.5:1**.
  ⚠️ `--accent` (`#B38B6D`) hanya **2.73:1** di atas `--background` — **DILARANG untuk teks.**
  Untuk teks beraksen pakai `--accent-strong` (`#7A5C43`, 5.42:1).
  `--accent` boleh untuk garis, border, dan elemen dekoratif non-teks.
- Semua elemen interaktif wajib punya `:focus-visible` yang terlihat (pakai `--ring`).
- Setiap animasi wajib dibungkus `@media (prefers-reduced-motion: no-preference)`.
- Setiap `<Image />` wajib `alt` bermakna (kosong `alt=""` hanya untuk gambar murni dekoratif).
- Target sentuh minimal 44×44px.
- Uji di lebar 375 / 768 / 1024 / 1440px. Tidak boleh ada horizontal scroll.

## 6. Definition of done setiap run

Belum selesai sampai semuanya beres:

1. `cd frontend && npm run build` sukses tanpa error/warning baru.
2. Cek larangan §1 poin 1 — pastikan nol hasil:
   `grep -ri "n8n\|geo builder\|pipeline\|workflow" frontend/src frontend/astro.config.mjs`
3. Cek larangan §1 poin 3 — nol hex mentah di komponen:
   `grep -rn "#[0-9a-fA-F]\{6\}" frontend/src --include=*.astro`
4. Tulis/perbarui `ai_docs/NNN_<subject>_log.md` (NNN = sama dengan plan yang diikuti).
5. Perbarui baris CP terkait di `ai_docs/index.md`.
6. **Satu run = maksimal satu CP.** Kalau token menipis di tengah jalan, BERHENTI dan tulis
   `resume point` yang jelas di log — run berikutnya lanjut dari situ (`rules.md` §4).

## 7. Kalau ragu

Berhenti dan tanya user. **Jangan mengarang keputusan desain, warna, teks copy, atau
struktur data.** Semua keputusan yang belum tertulis wajib dikonfirmasi dulu.
