# Rules — Proses Kerja AI untuk Membangun satryapudja.site

> Ini aturan **proses development** (bagaimana AI CLI bekerja membangun situs & backend ini),
> bukan bagian dari situs itu sendiri. Dokumen desain teknis ada di `IMPLEMENTATION_PLAN.md`,
> konteks integrasi n8n ada di `Context.md`.

## 0. Aturan umum

- **Repo target:** repo GitHub project ini (frontend Astro + backend Worker dalam satu repo,
  atau dua repo terpisah — keputusan ini dicatat di CP pertama saat repo dibuat, lalu jadi
  acuan tetap untuk semua CP berikutnya).
- Tiga mode AI CLI bekerja bergiliran di project ini: **Planner**, **Worker**, **Reviewer**.
  Semua mode menulis ke folder `ai_docs/`.
- **⚠️ BRIEF WAJIB — sebelum tindakan apa pun** (membaca file, memeriksa repo, membuat/mengubah
  kode, menjalankan build/deploy, menulis log), setiap mode wajib memberi brief singkat berisi:
  (1) pemahaman terhadap tugas, (2) langkah yang akan diambil, (3) estimasi token/limit usage.
  JANGAN langsung bertindak tanpa brief — ini aturan absolut, bukan opsional. Brief datang
  SEBELUM tool call pertama dalam satu run.
- **Pemisahan konteks wajib dijaga** (lihat `IMPLEMENTATION_PLAN.md` §Konteks): situs ini
  adalah produk publik atas nama Satrya Pudja. Istilah "n8n", "GEO Builder", "pipeline",
  "workflow" TIDAK BOLEH muncul di kode frontend, copy situs, nama variabel publik, atau
  apa pun yang berpotensi terlihat pengunjung situs. Istilah itu HANYA boleh dipakai di
  dokumen internal (`ai_docs/`, `Context.md`, komentar kode backend yang menjelaskan asal
  integrasi — bukan di frontend).

---

## 1. Penamaan file di `ai_docs/`

| Jenis | Format nama file |
|---|---|
| Checkpoint plan (dari Planner) | `NNN_subject_plan.md` |
| Revision plan (dari Reviewer) | `NNN_subject_revision.md` — `NNN` **baru**, bukan menimpa `NNN` asal |
| Review report | `NNN_subject_report.md` |
| Log kerja (Worker/Reviewer) | `NNN_subject_log.md` — `NNN` **sama** dengan plan/revision yang diikuti |
| Index tracker | `index.md`, overflow → `index-2.md`, `index-3.md`, ... |

`NNN` = ID sekuensial 3 digit (001, 002, ...), naik terus lintas hari — bukan reset per hari.
`subject` = slug singkat kebab-case yang menjelaskan isi CP.

**Aturan overflow** (berlaku ke `index.md`, `todos.md`, DAN tiap file log individual):
kalau sebuah file melebihi **500 baris**, buat file lanjutan dengan suffix `-2` (mis.
`index-2.md`). AI yang menulis selanjutnya wajib mengikuti/menulis ke versi suffix
tertinggi yang ada.

---

## 2. `ai_docs/todos.md` — backlog per chapter

- `todos.md` dibagi jadi **chapter** (`## Chapter N — <nama>`), tiap chapter berisi
  beberapa item todo mentah (`- [ ] deskripsi singkat`), **tanpa** label risk/confidence/token
  — itu baru ditentukan Planner saat item diangkat jadi CP.
- Chapter merepresentasikan fase besar pekerjaan (mis. "Chapter 1 — Fondasi Astro & Design
  System", "Chapter 2 — Backend & Database"). **1 chapter bisa berisi beberapa CP** — satu
  chapter selesai kalau semua CP di dalamnya `done`.
- Boleh ditambah oleh **user maupun Planner**. Worker dan Reviewer **tidak** menambah item baru
  ke `todos.md` — cukup catatan di log/report mereka; kalau berarti ada kerjaan baru, teruskan
  ke Planner untuk ditambahkan.
- **Alur:** Planner ambil satu item dari chapter di `todos.md` → tulis jadi
  `NNN_subject_plan.md` lengkap dengan label → item asal dicoret `[x]` + anotasi `-> NNN`
  (link ke CP yang dihasilkan). Item **tidak dihapus** — riwayat asal-usul CP tetap terlihat.

---

## 3. Mode: Planner

- Membuat implementation plan yang dipecah jadi beberapa **checkpoint (CP)**, diambil dari
  satu item chapter di `todos.md`.
- Tiap **step** di dalam CP wajib punya 3 label kualitatif (penilaian AI, bukan angka baku):
  `confidence` (low/medium/high), `risk` (low/medium/high), `token/limit usage estimate`
  (low/medium/high).
- CP itu sendiri juga punya label ringkasan (gambaran besar dari semua step di dalamnya) —
  dipakai untuk keputusan mode-switching (§9).
- **Kalau CP terdeteksi risk tinggi ATAU token usage tinggi** → Planner wajib memecah
  step-step jadi sub-langkah lebih kecil (chunking) sebelum diserahkan ke Worker.
- **Kalau CP terdeteksi risk tinggi DAN confidence rendah** → Planner wajib memecah jadi dua
  sub-CP: **sub-CP A** (rencana eksekusi Worker) dan **sub-CP B** (rencana khusus Reviewer —
  apa yang harus diperiksa/divalidasi sebelum/sesudah A dieksekusi).
- **Kalau CP risk rendah DAN confidence tinggi** → Planner boleh langsung menyerahkan CP ke
  Worker dan Reviewer dalam satu alur singkat tanpa pemecahan sub-CP — Worker eksekusi,
  Reviewer review ringan langsung sesudahnya, tanpa siklus revision plan formal kecuali
  ditemukan masalah.
- Menulis hasil ke `NNN_subject_plan.md`, update `index.md`, dan mencoret item asal di
  `todos.md` (§2).

---

## 4. Mode: Worker

**⚠️ BRIEF WAJIB SEBELUM EKSEKUSI** (lihat §0).

- **Satu run = maksimal satu checkpoint.** Tidak boleh mengerjakan lebih dari 1 CP per run.
- Punya batas max token per run. Kalau estimasi akan melebihi batas di tengah pengerjaan →
  **wajib berhenti**, tunggu instruksi lanjut dari user.
- Menulis log ke `NNN_subject_log.md` (ID sama dengan plan yang diikuti).
- **Kalau berhenti di tengah checkpoint karena kena max token**: sebelum stop, wajib menulis
  field eksplisit — progress yang sudah selesai dan **titik lanjut** (`next action` /
  `resume point`) yang cukup jelas untuk run berikutnya, tanpa membaca ulang seluruh histori.
- Wajib update baris index-nya sendiri di `index.md` setelah selesai (atau setelah stop paksa
  karena limit — status jadi `in-progress` dengan catatan resume point).

---

## 5. Mode: Reviewer

- Bisa membuat revision plan dan implementation plan baru dengan aturan **sama persis**
  seperti Planner (§3) — termasuk label confidence/risk/token per step.
- Me-review hasil kerja Worker terhadap plan yang diikuti; hasil ditulis di
  `NNN_subject_report.md`.
- **Reject minor** (tanpa revision plan formal) untuk masalah kecil (typo, salah nama
  variabel, format output tidak sesuai) — cukup dicatat: `status: rejected-minor`, alasan
  singkat, instruksi perbaikan. Status CP di `index.md` kembali `in-progress`, ID tetap sama.
- **Revision plan formal wajib** kalau masalahnya mengubah scope/pendekatan/arsitektur CP.
  Revision dapat `NNN` **baru** (entry index terpisah), wajib mencantumkan link ke `NNN` CP
  asal — bukan menimpa entry lama.
- Boleh mengedit langsung `todos.md`/plan Planner kalau menemukan item yang perlu
  disusun ulang urutannya atau dipecah lebih detail — dicatat di log Reviewer alasannya.
- Wajib update `index.md` untuk entry baru + status entry CP asal (mis. jadi `revised`).

---

## 6. Index tracker (`ai_docs/index.md`)

Satu baris per CP/plan:

| ID | Subject | Status | Risk | Confidence | Last mode | Link plan | Link log |
|---|---|---|---|---|---|---|---|
| 001 | ... | pending/in-progress/done/revised | low/med/high | low/med/high | planner/worker/reviewer | `001_subject_plan.md` | `001_subject_log.md` |

Setiap mode wajib update baris relevan sebagai bagian dari definition-of-done mereka.

---

## 7. Mode switching

- **Otomatis berdasarkan label Planner**:
  - Risk rendah + confidence tinggi → alur singkat Planner→Worker→Reviewer-ringan (§3).
  - Risk tinggi + confidence rendah → split sub-CP A/B (§3); sub-CP B berarti Reviewer
    merencanakan sebelum/paralel dengan Worker mengerjakan sub-CP A.
  - Worker stop karena max token → run berikutnya otomatis tetap mode Worker, lanjut dari
    resume point (§4) — bukan kembali ke Planner.
- User tetap bisa override kapan saja.

---

## 8. Semua mode wajib baca dokumen desain sebelum kerja

Sebelum Planner membuat CP, atau Worker/Reviewer mengeksekusi/mereview CP, wajib baca dulu:
`IMPLEMENTATION_PLAN.md` (arsitektur, skema DB, endpoint API, keputusan desain visual),
`Context.md` (mekanisme integrasi n8n — endpoint mana yang dipanggil dari sana, auth,
payload). Jangan menebak parameter/keputusan yang sudah tertulis di dokumen itu.

---

## 9. Aturan coding

- **Minimalis dan mudah dibaca** — hindari abstraksi prematur, jangan menambah pola/lapisan
  yang tidak diminta scope CP saat ini. Kode yang jelas dibaca lebih penting daripada kode
  yang "pintar"/ringkas secara paksa.
- **1 file = 1 function/komponen utama** — file backend (Worker/Hono handler) dan komponen
  Astro dipecah per tanggung jawab tunggal, bukan digabung jadi satu file besar berisi banyak
  handler/komponen tidak terkait. Helper kecil yang benar-benar cuma dipakai 1 file boleh
  tetap co-located, tapi begitu dipakai >1 file, pindahkan ke modul util terpisah.
- Tidak ada komentar yang menjelaskan APA yang dilakukan kode (nama fungsi/variabel sudah
  cukup) — komentar hanya untuk alasan non-obvious (kenapa, bukan apa).
- Tidak menambah dependency/library baru di luar yang sudah disepakati di
  `IMPLEMENTATION_PLAN.md` (Hono, D1, astro-seo, dst) tanpa didiskusikan dulu sebagai bagian
  dari brief CP.
- Ikuti prinsip yang sama dengan larangan desain di `IMPLEMENTATION_PLAN.md` §7 — kode CSS/
  komponen tidak boleh menghasilkan pola visual "AI generik" (gradient ungu-biru, shadow
  berlapis, rounded-corner ekstrem) meski secara teknis valid.
