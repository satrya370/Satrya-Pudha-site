# CP 001 — Fondasi Astro & Design System

## Sumber
Diangkat dari `todos.md` Chapter 1 (5 item digabung jadi 1 CP — saling bergantung, dan
"1 halaman contoh direview user" memang titik henti alami sebelum lanjut ke Chapter berikutnya).

## Keputusan struktur repo (baru, ditetapkan di CP ini)
```
satryapudja-blog/           (repo git tunggal)
├── frontend/               ← Astro (CP ini)
├── backend/                ← Cloudflare Worker (Chapter 2, belum dibuat)
├── IMPLEMENTATION_PLAN.md
├── Context.md
├── rules.md
└── ai_docs/
```
Alasan monorepo (1 repo, 2 folder) bukan 2 repo terpisah: deploy hook & koordinasi
Chapter 2-3 lebih simpel kalau frontend+backend versioned bersama; Cloudflare Pages bisa
di-set root directory `frontend/` tanpa masalah.

## Steps

| # | Step | Risk | Confidence | Token usage |
|---|---|---|---|---|
| 1 | `npm create astro@latest frontend` (template minimal, TypeScript strict) | low | high | low |
| 2 | Setup design tokens: `frontend/src/styles/tokens.css` (CSS variables palet + font dari `IMPLEMENTATION_PLAN.md` §7) | low | high | low |
| 3 | Import Google Fonts (Cormorant Garamond + Libre Baskerville) di layout dasar | low | high | low |
| 4 | Bangun 1 halaman contoh (beranda, data dummy) menerapkan token+font, cek larangan desain §7 | low | medium | medium |
| 5 | `git init` di root repo, commit awal | low | high | low |

Ringkasan CP: **risk low, confidence high, token usage medium** → lanjut langsung ke Worker
tanpa split sub-CP (sesuai `rules.md` §3).

## Definition of done
- [ ] `frontend/` berisi project Astro yang bisa di-`npm run dev` tanpa error
- [ ] Design tokens (warna + font) ter-setup sesuai spesifikasi, TIDAK ada hex/font di luar yang ditentukan
- [ ] 1 halaman contoh render benar di browser lokal, tidak melanggar larangan §7 (no gradient ungu-biru, no glassmorphism, no rounded-corner ekstrem, no ilustrasi hero generik, no shadow berlebihan)
- [ ] Tidak ada teks "n8n"/"GEO Builder"/pipeline di kode
- [ ] Repo git ter-init, commit awal ada
