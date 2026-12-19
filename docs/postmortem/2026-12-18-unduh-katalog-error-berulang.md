# Postmortem — Tombol "Unduh Katalog PDF" berhasil sekali, lalu error lagi (18 Des 2026)

## Ringkasan

Owner melaporkan (±18:35–18:40 WIB): unduhan katalog **berhasil sekali**, lalu
percobaan ulang beberapa menit kemudian menampilkan pesan lama:

> "Maaf, layanan unduh katalog sedang tidak tersedia. Silakan coba kembali beberapa saat lagi."

Pesan ini **hanya ada pada kode PR #18–#20** (kebijakan rate-limit *fail-closed*).
Di PR #21 (commit `7e746d07`) pesan tersebut beserta seluruh jalur 503 dari
rate-limiter **sudah dihapus** — kode baru tidak pernah bisa menghasilkan pesan itu.

**Addendum (±20:05 WIB):** owner melaporkan pesan yang sama "masih muncul" setelah
perbaikan. Investigasi lanjutan mengonfirmasi root cause-nya: **seluruh percobaan yang
gagal dilakukan lewat URL deployment lama** `jambisolarpanel-d9i0vs4sp-…` (redeploy
PR #20 pukul 08:51 WIB), bukan lewat domain produksi — yang justru terverifikasi sehat
(200 OK dua kali: 19:29 & 19:59 WIB). Detail bukti di bagian **Addendum**.

## Kronologi (WIB, 18 Des 2026)

- **08:38** — Owner melaporkan tombol unduh mati total (503 `rate_limiter_not_configured`)
  → ditangani Task 41 (PR #21, kebijakan baru "selalu membatasi, tidak pernah mati").
- **±08:50** — Owner menyetel env `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` di Vercel.
- **08:51:57** — Deployment `dpl_HUhWNjPU1…` (PR #20, commit `1de1bc15`) dibuat lewat
  tombol **Redeploy** — memuat snapshot env Upstash yang baru saja diset.
  **URL deployment ini** (`jambisolarpanel-d9i0vs4sp-…`) kemudian terbukti menjadi sumber
  semua laporan "error masih muncul" (lihat Addendum).
- **08:53** — Muncul cluster error baru: `[api/catalog/pdf] rate limiter tidak tersedia:
  store_error` (panggilan REST Upstash gagal walau env sudah terisi) — total 10 kejadian
  dari 5 pengguna hingga 19:52.
- **08:59:57** — Deployment PR #21 (`dpl_ZfG2…`, commit `7e746d07`) READY → produksi.
- **±18:3x** — Percobaan unduh owner #1: **BERHASIL** (PDF turun sempurna).
- **18:39:52** — Percobaan unduh owner #2: **503 `store_error`** — error tercatat pada
  deployment `dpl_HUhWNjPU1…` (kode PR #20), dengan pesan lama persis seperti yang
  dilihat owner di layar.
- **19:21:54** — Merge PR #22 (dokumen postmortem ini) → deployment produksi baru `dpl_8MEKYX…`.
- **19:31:25** — Redeploy terbaru dipromosikan ke produksi (`dpl_66Ni3…`) — produksi
  dipastikan kembali memuat kode fail-open PR #21.
- **19:25:44 / 19:49:47 / 19:52:48** — Percobaan owner #3–#5: **503 `store_error`** lagi,
  semuanya pada deployment lama `dpl_HUhWNjPU1…` **lewat URL deployment lama**
  `jambisolarpanel-d9i0vs4sp-…` (terlihat pada field `domain` runtime log).
- **±19:56** — Owner melaporkan "masih muncul" lewat chat.
- **19:59:45** — Verifikasi eksternal dari IP segar:
  `GET https://jambisolarpanel.vercel.app/api/catalog/pdf` → **200 OK**, PDF 2,86 MB,
  render 14 detik — produksi sehat; log hanya `warn` fallback counter lokal.

## Analisis

1. Pesan yang dilihat owner pada percobaan kedua hanya bisa dihasilkan oleh **kode
   fail-closed PR #18–#20**; string tersebut tidak ada lagi di kode PR #21 (server
   maupun client — dikonfirmasi via pencarian kode).
2. **TERKONFIRMASI** (semula hipotesis): field `domain` pada runtime log Vercel
   menunjukkan seluruh permintaan yang gagal menuju URL deployment lama
   `jambisolarpanel-d9i0vs4sp-desvandi101-1509s-projects.vercel.app` — hasil Redeploy
   08:51 (kode PR #20 fail-closed). URL deployment lama tetap dapat dibuka owner karena
   browser ter-login Vercel (Deployment Protection lolos untuk anggota tim; pengunjung
   anonim diblokir SSO). Produksi **tidak pernah** di-rollback — ini murni pengujian
   pada URL yang salah, **bukan** bug kode PR #21.
3. Kegagalan store Upstash masih terjadi pada **semua deployment baru** (warn
   `store_error` 19:44, 19:45, 19:59 WIB di domain produksi) → nilai env perlu
   diverifikasi formatnya: URL harus `https://xxxx.upstash.io` (bukan `redis://`),
   token diambil dari bagian **REST API** di konsol Upstash — atau env dihapus
   (lihat Tindakan).
4. Dengan kode PR #21, kegagalan store Upstash **tidak lagi mematikan tombol** —
   otomatis fallback ke counter lokal per-instance dengan kuota sama (5 unduhan/IP/5 menit);
   hanya presisi lintas instance yang berkurang.

## Addendum — Bukti runtime log (18 Des, 19:25–19:59 WIB)

| WIB | Field `domain` | Deployment | Kode | Hasil |
|---|---|---|---|---|
| 19:25:44 | `jambisolarpanel-d9i0vs4sp-…` (URL deployment lama) | `dpl_HUhWNjPU1…` | PR #20 fail-closed | `error store_error` → 503 pesan lama |
| 19:49:47 | `jambisolarpanel-d9i0vs4sp-…` (URL deployment lama) | `dpl_HUhWNjPU1…` | PR #20 fail-closed | `error store_error` → 503 pesan lama |
| 19:52:48 | `jambisolarpanel-d9i0vs4sp-…` (URL deployment lama) | `dpl_HUhWNjPU1…` | PR #20 fail-closed | `error store_error` → 503 pesan lama |
| 19:44:47, 19:45:18 | `jambisolarpanel.vercel.app` (produksi) | `dpl_8MEKYX…` | PR #21 fail-open | `warn store_error` → fallback lokal, tanpa 503 |
| 19:59:36 | `jambisolarpanel.vercel.app` (produksi) | `dpl_66Ni3…` | PR #21 fail-open | `warn` fallback → **200 OK PDF 2,86 MB / 14 dtk** |

Pesan lama di layar owner dihasilkan konstanta `MSG_RATE_LIMIT_UNAVAILABLE` pada route
versi PR #18–#20 (dihapus sejak PR #21). Kode client — lama maupun baru — sama-sama
menampilkan `message` dari respons server, sehingga siapa pun yang membuka URL
deployment lama tetap melihat pesan lama tersebut.

## Tindakan

**Selesai (otomatis oleh sistem):**
- [x] Merge PR #21 → produksi memakai kebijakan fail-open (dipastikan lagi 19:31 WIB).
- [x] Produksi diverifikasi sehat dua kali dari IP segar (19:29 & 19:59 WIB).

**Panduan operasional owner:**
1. **Selalu uji di domain produksi** — `https://jambisolarpanel.vercel.app/katalog`.
   Jangan menguji lewat tombol *Visit*/URL deployment dari dashboard; URL deployment
   **lama** membawa kode lama selamanya. Tab/bookmark yang dipakai sepanjang hari ini
   kemungkinan besar masih `jambisolarpanel-d9i0vs4sp-…` — tutup dan ganti.
2. **Hapus deployment lama** di dashboard Vercel: *Deployments* → pilih `dpl_HUhWNjPU1…`
   (URL `jambisolarpanel-d9i0vs4sp-…`) → menu **⋯** → **Delete**, agar URL basi tidak bisa
   dibuka lagi. Deployment produksi lama lainnya (`dpl_ehHGz8h1…`) boleh ikut dibersihkan.
   Deployment **terkini** boleh dibiarkan (kodenya identik dengan produksi).
3. **Env Upstash masih rusak** (semua deployment baru masih `warn store_error`) — pilih
   salah satu:
   - **Perbaiki**: URL format `https://xxxx.upstash.io` (BUKAN `redis://`), token dari
     bagian **REST API** konsol Upstash; setelah mengubah env, **Redeploy deployment
     TERBARU** (bukan yang lama).
   - **Atau hapus saja** `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` — tombol
     tetap hidup dengan counter lokal per-instance, kuota sama 5 unduhan/IP/5 menit.
4. Jangan memakai **Instant Rollback / Promote** pada deployment lama saat ingin
   "redeploy" — gunakan **Redeploy** pada deployment terbaru, atau push/merge commit baru
   (otomatis deploy).
5. Jika tombol menampilkan "Terlalu banyak permintaan unduh katalog. Mohon tunggu
   beberapa menit sebelum mencoba lagi." — itu kuota normal 5 unduhan/IP/5 menit,
   bukan error; tunggu ±5 menit lalu coba lagi.

## Update — 19 Des 2026: env Upstash terverifikasi sehat (insiden ditutup)

Verifikasi produksi pagi 19 Des (±08:48–08:57 WIB), deployment terkini
`dpl_D35KmKnt…` (PR #24 — lapis utama rate limit kini via SDK resmi `@upstash/redis`,
READY 19:56 WIB 18 Des):

- **9 unduhan uji** ke `https://jambisolarpanel.vercel.app/api/catalog/pdf` →
  semua **200 OK**: PDF 2.856.842 byte (2,86 MB), 8 halaman, render 7–12 detik,
  nama file `Katalog-Jambi-Solar-Panel-2026-12-19.pdf` (stempel tanggal Jakarta) benar.
- **Nol warning fallback** di runtime log (dicari dengan istilah "rate-limit",
  "store", "upstash" pada jendela 50 menit, termasuk unduhan pada instance dingin
  baru): tidak ada "belum diset" maupun "store bersama gagal: store_error" → env
  `UPSTASH_REDIS_REST_URL`/`_TOKEN` terisi BENAR dan pipeline INCR + EXPIRE NX + TTL
  ke store bersama **berhasil** — rate limit berjalan mode **shared** (counter bersama
  lintas instance), bukan fallback lokal.
- **Tidak ada cluster error baru** sejak 18 Des 19:52 WIB; seluruh error `store_error`
  yang tersisa tercatat pada deployment lama `dpl_HUhWNjPU1…` yang **sudah dihapus**
  dari dashboard — Tindakan 2 selesai.
- Rekonstruksi (bukan bukti langsung): error store berhenti tepat pada batas deployment
  PR #24 (snapshot env dibuat SETELAH perubahan env di dashboard) — konsisten dengan
  owner memperbaiki format env ±19:55 WIB sesuai Tindakan 3 (URL `https://…upstash.io`,
  token bagian REST API) tepat sebelum deployment itu dibuat.
- Catatan verifikasi kuota: 6 unduhan beruntun dari lingkungan pengujian tidak
  memunculkan 429 karena IP egress-nya berotasi antar koneksi (tiap unduhan terhitung
  sebagai subjek IP berbeda) — bukan kegagalan kuota. Logika kuota tertutup oleh 36 tes
  vitest + skenario e2e lokal (unduhan ke-6 → 429 + Retry-After). Verifikasi sederhana
  dari jaringan rumah (IP stabil): 5 klik pertama berhasil, klik ke-6 dalam 5 menit →
  429 "Terlalu banyak permintaan…" + Retry-After.

## Status

- [x] Produksi melayani PDF (diverifikasi 19:29 & 19:59 WIB, IP segar; 9× lagi pada 19 Des)
- [x] Kode fail-open PR #21 melayani produksi (deployment 19:31 WIB)
- [x] Root cause "error masih muncul" terkonfirmasi: pengujian lewat URL deployment
      lama PR #20 — bukan bug produksi
- [x] Owner: uji selalu di `jambisolarpanel.vercel.app`; deployment lama
      `dpl_HUhWNjPU1…` sudah dihapus dari dashboard (19 Des)
- [x] Owner: env Upstash DIPERBAIKI — store bersama terverifikasi sehat 19 Des,
      mode shared aktif (lihat Update 19 Des)
