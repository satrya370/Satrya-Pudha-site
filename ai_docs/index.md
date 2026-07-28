# Index Checkpoint — satryapudja.site

> Lihat `rules.md` §6 untuk aturan pengisian. Overflow >500 baris → lanjut di `index-2.md`.
> Setiap mode (Planner/Worker/Reviewer) wajib update baris relevan setelah selesai kerja.

| ID | Subject | Status | Risk | Confidence | Last mode | Link plan | Link log |
|---|---|---|---|---|---|---|---|
| 001 | astro-fondasi-design-system | revised (review visual user: halaman terlalu sederhana → dilanjut di 004) | low | high | reviewer | `001_astro-fondasi-design-system_plan.md` | `001_astro-fondasi-design-system_log.md` |
| 002 | backend-foundation-d1-public-api | done | medium | medium | worker | `002_backend-foundation-d1-public-api_plan.md` | `002_backend-foundation-d1-public-api_log.md` |
| 003 | admin-auth-crud | done | high | medium | worker | `003_admin-auth-crud_plan.md` | `003_admin-auth-crud_log.md` |
| 004 | beranda-artikel-visual-upgrade | revised (ditolak user: hasil tidak berbeda dari 001, nol gambar/animasi → dilanjut di 005) | med | high | reviewer | `004_beranda-artikel-visual-upgrade_revision.md` | `004_beranda-artikel-visual-upgrade_log.md` |
| 005 | redesign-marble-paper | done (2 bug ditemukan & diperbaiki saat verifikasi visual — lihat log) | med | high | worker | `005_redesign-marble-paper_revision.md` | `005_redesign-marble-paper_log.md` |
| 006 | admin-panel-frontend | done (static UI/build selesai; API live belum diverifikasi) | high | medium | worker | `006_admin-panel_plan.md` | `006_admin-panel_log.md` |
| 007 | chapter4-public-pages-seo-geo | done (SSG/SEO/GEO selesai; API live/browser/domain belum diverifikasi) | medium | medium | worker | `007_chapter4-public-pages-seo-geo_plan.md` | `007_chapter4-public-pages-seo-geo_log.md` |

> **Catatan penomoran:** 002/003 adalah CP backend (Chapter 2), dikerjakan sesi paralel.
> 004 adalah revision plan dari 001 (`rules.md` §5); 005 adalah revision plan dari 004.
> ID `002`/`003` semula juga dipakai sesi frontend (bentrok) — sudah di-rename ke `004`/`005`
> sebelum status akhir dicatat, lihat `004_beranda-artikel-visual-upgrade_log.md` §Penomoran.
> Dokumen eksekusi CP 004: `004_beranda-artikel-visual-upgrade_worker-brief.md`.
> Pagar permanen lintas-CP: `CLAUDE.md` di root repo (terbaca otomatis tiap sesi).
> Referensi Deploy Hook di `todos.md` Chapter 2 sudah dikoreksi dari `-> 004` menjadi
> `-> 008`; CP008 adalah checkpoint berikutnya untuk fitur tersebut.
