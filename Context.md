# Context.md — Mekanisme Integrasi dengan Workflow n8n

> Dokumen ini khusus menjelaskan **bagaimana situs ini terhubung ke workflow n8n**
> ("Aritcle Geo Builder", workflow ID `rwIbdIkIhoVE8nkG`, project terpisah di
> `d:\Agent_workspace\Website Geo Builder\`). Ditulis supaya siapa pun (AI atau manusia)
> yang mengerjakan sisi n8n ATAU sisi situs ini bisa memahami mekanisme penuh tanpa
> harus membaca ulang seluruh riwayat percakapan/keputusan sebelumnya.

## 1. Kenapa dua project ini terpisah

Workflow n8n = **pabrik** yang memproduksi draft artikel (riset, tulis, kritik, revisi,
skor GEO internal). Situs ini = **etalase publik** tempat artikel itu akhirnya dibaca orang.

Sebelumnya, "etalase"-nya adalah WordPress.com (Free plan). Itu diganti ke situs custom ini
karena WordPress.com Free punya batasan yang tidak bisa diperbaiki dari sisi n8n:
- Tag `<script>` (dipakai untuk JSON-LD schema) **dihapus otomatis** oleh WordPress.com saat
  konten disimpan — dikonfirmasi langsung lewat pengecekan konten tersimpan via REST API.
- Tidak bisa upload file custom (`llms.txt`) ke root domain — perlu plan Business ke atas.
- `robots.txt` tidak bisa dikustomisasi penuh — pernah ditemukan `Disallow: /` (situs
  memblokir SEMUA crawler, termasuk Googlebot) karena setting "discourage search engines"
  aktif, dan setting itu sendiri cuma toggle on/off, bukan kontrol penuh isi file.

Situs custom ini (Astro static + Cloudflare Worker/D1) menghilangkan SEMUA batasan itu —
kita yang kontrol 100% file `robots.txt`, `llms.txt`, dan output HTML termasuk `<script>`
JSON-LD-nya, karena tidak ada platform hosting yang mem-filter konten.

**Aturan tegas**: istilah "n8n", "GEO Builder", "pipeline", "workflow" TIDAK BOLEH bocor ke
kode frontend/copy situs yang publik. Situs ini identitasnya murni "blog Satrya Pudja",
bukan "demo hasil automasi". Dokumen ini (`Context.md`) sendiri boleh menyebutnya bebas
karena ini dokumen internal, bukan bagian dari situs yang di-deploy.

## 2. Alur data end-to-end

```
n8n: Form Trigger → Concept Brief → Research → Outline → Writer → Critic →
     GEO Score Gate → (Revise loop kalau perlu) → Schema Generator →
     Code: Build WordPress Payload  ← INI YANG DIGANTI
                    │
                    ▼  (setelah CP Chapter 3 selesai)
     HTTP: Create Article (satryapudja.site API)
                    │
                    ▼
     POST https://api.satryapudja.site/api/articles
     Header: X-API-Key: <API key, lihat §4>
     Body: {
       "slug": "...",
       "title": "...",
       "content": "<html>...</html>",   ← HTML hasil konversi, BUKAN markdown mentah
       "meta_description": "...",
       "category": "Classical & Modern Philosophy" | "Philosophy of Science" |
                    "Psychological Opinion & Perspective",
       "tags": ["philosophy", "stoicism"],
       "faq_schema": [{"question": "...", "answer": "..."}],   ← opsional, boleh null
       "status": "draft" | "published",   ← ditentukan dari Run Mode n8n
       "geo_score": 83                     ← skor internal n8n, HANYA buat referensi admin
     }
                    │
                    ▼
     Backend simpan ke D1 (tabel `articles`, lihat IMPLEMENTATION_PLAN.md §2)
                    │
                    ▼ (kalau status='published')
     Backend panggil Cloudflare Pages Deploy Hook
                    │
                    ▼
     Astro build ulang → fetch GET /api/articles (hanya published) →
     generate halaman statis → situs live ter-update
```

## 3. Mapping `Run Mode` (n8n) → `status` (situs ini)

Workflow n8n punya field `Run Mode` (CP017 di sisi n8n): `Live Run - Draft`,
`Live Run - Publish`, `Test`. Pemetaannya ke `status` di API situs ini:

| Run Mode (n8n) | `status` yang dikirim | Efek di situs |
|---|---|---|
| `Live Run - Draft` | `draft` | Tersimpan di database, TIDAK memicu rebuild, TIDAK muncul di halaman publik. Terlihat di `/admin` untuk direview manual. |
| `Live Run - Publish` | `published` | Memicu rebuild, langsung muncul di situs live. |
| `Test` | **jangan panggil endpoint ini sama sekali** | Mode Test di n8n untuk uji cepat pipeline — tidak ada artikel valid yang perlu disimpan permanen. |

**Konsekuensi desain**: node HTTP baru di n8n (Chapter 3) harus mengecek `ctx.publishMode`
sebelum memanggil endpoint — kalau `Test`, node ini dilewati sepenuhnya (sama seperti node
WordPress lama yang juga dilewati di jalur Test, lihat `017_run-mode-and-export_plan.md`
§5 di project n8n).

## 4. Auth — API key n8n→backend

- API key dibuat sekali, disimpan sebagai **secret Cloudflare Worker** (`ARTICLE_API_KEY`,
  tidak pernah muncul di kode/repo).
- Salinan yang sama disimpan di `Credential_information.md` milik project n8n (mengikuti
  pola yang sudah ada di project itu untuk API key lain), supaya node HTTP di n8n bisa
  memakainya sebagai header `X-API-Key`.
- Ini **auth terpisah** dari login admin panel (password statis, lihat
  `IMPLEMENTATION_PLAN.md` §4) — jangan disatukan, beda tujuan (mesin-ke-mesin vs
  manusia-ke-panel).

## 5. Field yang TIDAK ada padanan langsung — perlu keputusan saat Chapter 3 dikerjakan

Beberapa field yang dihasilkan n8n saat ini (mis. JSON-LD lengkap dari
`Code: Parse and Validate Schema`, WordPress-specific fields seperti `excerpt` terpisah
dari `meta_description`) perlu dipetakan ulang ke skema API situs ini — backend situs ini
yang generate JSON-LD sendiri dari field mentah (`title`, `meta_description`, `faq_schema`),
BUKAN menerima JSON-LD jadi dari n8n, supaya konsisten dengan struktur halaman yang di-render
Astro. Detail pemetaan pastinya diputuskan saat Planner menyusun CP untuk Chapter 3 — dokumen
ini cuma menandai bahwa keputusan itu belum final, jangan diasumsikan.

## 6. Yang boleh dan tidak boleh disentuh AI yang mengerjakan sisi n8n

- **Boleh**: menambah/mengubah node di workflow n8n (`rwIbdIkIhoVE8nkG`) untuk memanggil
  endpoint API situs ini, mengikuti `rules.md` DAN `Credential_information.md` milik project
  n8n (lihat `d:\Agent_workspace\Website Geo Builder\rules.md`).
- **Tidak boleh**: mengasumsikan struktur database/endpoint API situs ini tanpa membaca
  `IMPLEMENTATION_PLAN.md` §2 dulu — kalau ada perubahan skema di kemudian hari, dokumen itu
  (bukan dokumen ini) yang jadi rujukan utama, `Context.md` cuma menjelaskan mekanisme
  integrasinya secara umum.
- **Tidak boleh**: mengubah kode di project situs ini (`D:\Agent_workspace\satryapudja-blog\`)
  dari sesi kerja yang fokus di project n8n, atau sebaliknya — dua project, dua `rules.md`,
  dua `ai_docs/index.md` terpisah. Kalau satu perubahan butuh menyentuh keduanya (mis. tambah
  node n8n DAN tambah endpoint API), itu dua CP terpisah di dua project, dikoordinasikan
  manual oleh user/Planner masing-masing project — bukan satu CP lintas-project.
