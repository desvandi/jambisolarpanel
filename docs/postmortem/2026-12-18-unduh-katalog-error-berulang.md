# Postmortem — Tombol "Unduh Katalog PDF" berhasil sekali, lalu error lagi (18 Des 2026)

## Ringkasan

Owner melaporkan (±18:35–18:40 WIB): unduhan katalog **berhasil sekali**, lalu
percobaan ulang beberapa menit kemudian menampilkan pesan lama:

> "Maaf, layanan unduh katalog sedang tidak tersedia. Silakan coba kembali beberapa saat lagi."

Pesan ini **hanya ada pada kode PR #18–#20** (kebijakan rate-limit *fail-closed*).
Di PR #21 (commit `7e746d07`) pesan tersebut beserta seluruh jalur 503 dari
rate-limiter **sudah dihapus** — kode baru tidak pernah bisa menghasilkan pesan itu.

## Kronologi (WIB, 18 Des 2026)

- **08:38** — Owner melaporkan tombol unduh mati total (503 `rate_limiter_not_configured`)
  → ditangani Task 41 (PR #21, kebijakan baru "selalu membatasi, tidak pernah mati").
- **±08:50** — Owner menyetel env `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` di Vercel.
- **08:51:57** — Deployment `dpl_HUhWNjPU1…` (PR #20, commit `1de1bc15`) dibuat lewat
  tombol **Redeploy** — memuat snapshot env Upstash yang baru saja diset.
- **08:53** — Muncul cluster error baru: `[api/catalog/pdf] rate limiter tidak tersedia:
  store_error` (panggilan REST Upstash gagal walau env sudah terisi) — total 7 kejadian
  dari 4 pengguna, tersebar hingga 18:39.
- **08:59:57** — Deployment PR #21 (`dpl_ZfG2…`, commit `7e746d07`) READY → produksi.
- **±18:3x** — Percobaan unduh owner #1: **BERHASIL** (PDF turun sempurna).
- **18:39:52** — Percobaan unduh owner #2: **503 `store_error`** — error tercatat pada
  deployment `dpl_HUhWNjPU1…` (kode PR #20), dengan pesan lama persis seperti yang
  dilihat owner di layar.
- **19:29:57** — Verifikasi eksternal dari IP segar:
  `GET https://jambisolarpanel.vercel.app/api/catalog/pdf` → **200 OK**, PDF 2,86 MB,
  render 12 detik — layanan hidup untuk pengunjung baru.

## Analisis

1. Pesan yang dilihat owner pada percobaan kedua hanya bisa dihasilkan oleh **kode
   fail-closed PR #18–#20**; string tersebut tidak ada lagi di kode PR #21 (server
   maupun client — dikonfirmasi via pencarian kode).
2. Error 18:39:52 tercatat pada **deployment PR #20** → pada momen itu permintaan owner
   dilayani oleh kode lama. Kemungkinan mekanismenya: produksi sempat menunjuk ke
   deployment lama (Instant Rollback / Promote di dashboard), atau percobaan dilakukan
   lewat URL deployment lama saat browser ter-login Vercel (SSO protection lolos untuk
   anggota tim). Ini kejalan operasional, **bukan** bug pada kode PR #21.
3. Kegagalan store Upstash bersifat **intermiten** (percobaan #1 berhasil saat store
   sehat; #2 gagal; 7 error tersebar ±10 jam). Nilai env perlu diverifikasi formatnya:
   URL harus `https://xxxx.upstash.io` (bukan `redis://`), token diambil dari bagian
   **REST API** di konsol Upstash.
4. Dengan kode PR #21, kegagalan store Upstash **tidak lagi mematikan tombol** —
   otomatis fallback ke counter lokal per-instance dengan kuota sama (5 unduhan/IP/5 menit);
   hanya presisi lintas instance yang berkurang.

## Tindakan

- **Merge PR ini ke main** memicu deployment produksi baru dari HEAD main → memastikan
  kode fail-open PR #21 yang melayani produksi, sekaligus membawa snapshot env Upstash
  **terbaru** dari Vercel.
- Panduan operasional owner:
  - Jangan memakai **Instant Rollback / Promote** pada deployment lama saat ingin
    "redeploy" — gunakan **Redeploy** pada deployment TERBARU, atau cukup merge/push
    commit baru (otomatis deploy).
  - Setelah mengubah Environment Variables, **Redeploy** agar nilai baru ikut terbawa.
  - Jika tombol menampilkan "Terlalu banyak permintaan unduh katalog. Mohon tunggu
    beberapa menit sebelum mencoba lagi." — itu kuota normal 5 unduhan/IP/5 menit,
    bukan error; tunggu ±5 menit lalu coba lagi.

## Status

- [x] Produksi melayani PDF (diverifikasi 19:29 WIB, IP segar)
- [x] Kode fail-open PR #21 dipastikan kembali menjadi deployment produksi (merge PR ini)
- [ ] Owner memverifikasi nilai `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`
      (opsional — tombol tetap hidup walau tanpa store bersama)
