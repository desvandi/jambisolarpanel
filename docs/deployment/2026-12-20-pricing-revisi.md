# Runbook Deployment — Revisi Harga & Code.gs v2.4 (20 Des 2026, pembaruan 21 Des 2026)

> **STATUS 23 DES 2026 — KEPUTUSAN OWNER: PEMISAHAN PENYESUAIAN KODE DAN HARGA.**
> Penyesuaian harga Google Sheets dilakukan SETELAH seluruh penyesuaian dan
> pengujian kode selesai. Selama pengembangan: Google Sheets produksi DAN
> harga produksi TIDAK diubah. Fallback harga di kode (pricing.ts,
> Code.gs DEFAULT_PRICING, snapshot rentalPackages) = snapshot LIVE produksi
> 2026-12-20 — BUKAN harga usulan revisi — agar tidak ada harga baru yang
> tampil selama sumber produksi masih memakai harga lama. Langkah 7–8
> (penerapan harga revisi) = FASE MIGRASI HARGA tersendiri: siapkan revisi
> Sheets berdasarkan workbook Competitive Pricing, rekonsiliasi seluruh
> harga, baru migrasi + deploy final (dengan persetujuan eksplisit owner).
> Saat fase itu berjalan, fallback di kode diperbarui SEKALIGUS dengan
> Sheets agar tidak ada jendela harga campuran.

Pekerjaan: sinkronisasi revisi harga (workbook Competitive Pricing) + hardening
pricing backend. Kode: PR `fix/pricing-sync-revisi-des`. **Seluruh langkah
produksi di bawah memerlukan persetujuan owner sebelum dieksekusi.**

## Ringkasan perubahan kode

| Area | Perubahan |
|---|---|
| `google-apps-script/Code.gs` (v2.4.0) | API key pindah ke Script Properties (`setupApiKey`, min. 24 karakter; verifikasi via `verifyApiKeySetup()`); sel kosong tidak lagi dikirim sebagai 0; validasi tulis + LockService + jejak audit `_AuditLog`; kegagalan audit log tercatat di log eksekusi (Cloud Logging) + field `warnings` pada respons |
| `src/app/api/pricing/route.ts` | Error Apps Script (HTTP 200 + body `error`) diterjemahkan → 502/400; payload error tidak di-cache & tidak masuk `lastGood`; POST: syarat sukses = `isAppsScriptSuccess(data)` — seluruh kegagalan upstream (HTTP non-2xx, body `null`/primitif/JSON kosong/HTML/`{}`/`{success:false}`/`{error}`) → **502 + `Cache-Control: no-store`**; POST memvalidasi body + menyematkan metadata aktor (identitas yang DIKLAIM) |
| `src/lib/pricing-fields.ts` (baru) | SATU sumber semantik field harga (nilai 0 sah untuk field `min: 0`) untuk katalog PDF, Server Component, dan client kalibrasi |
| `src/lib/pricing.ts` | Default fallback = snapshot LIVE produksi 2026-12-20 (panel Rp2,6jt; baterai Rp1,3jt/kWh; margin 35%; PPN 11%) — revisi harga ditunda ke fase migrasi terpisah; parsing remote zero-aware |
| `src/lib/server-pricing.ts` | Nilai 0 yang sah tidak lagi diganti default (dulu `marginPct=0` diam-diam jadi 35 di halaman publik) |
| `src/lib/rentalPackages.ts` | Snapshot statis sewa = turunan harga cash live produksi 2026-12-20 (aturan ÷36, ceil Rp50rb) — ikut ditunda bersama revisi harga |

## Harga revisi (referensi FASE MIGRASI HARGA — ditunda; verifikasi terhadap workbook owner)

> **STATUS VERIFIKASI WORKBOOK: BELUM TERVERIFIKASI.** Akses Google Drive
> plugin saat ini kurang scope (perlu re-connect dengan semua permission)
> sehingga tab Pricing/BOM/Packages pada workbook revisi belum bisa dibaca.
> Parameter di bawah berasal dari brief owner (bukan hasil bacaan workbook).
> Nilai workbook adalah acuan final bila berbeda — tabel rekonsiliasi lengkap
> ada di komentar PR #26.

Parameter yang berubah (nilai lain tetap = live produksi 2026-12-20):

| Parameter | Lama | Baru |
|---|---|---|
| panelPerUnit (LONGi 650 Wp) | 2.600.000 | 2.300.000 |
| batteryPerKwh (LiFePO4) | 1.300.000 | 2.500.000 |
| marginPct | 35 | 25 |
| ppnPct | 11 | **11 (tetap)** |

Harga paket (formula identik kode & Sheets — terverifikasi 8/8 sebelum revisi):

| Paket | Lama (live) | Baru (hitung) |
|---|---|---|
| plts-1.3 | 23.700.000 | 21.100.000 |
| plts-2.6 | 33.700.000 | 29.600.000 |
| plts-3.25 | 38.800.000 | 33.800.000 |
| plts-5.2 | 56.300.000 | 48.800.000 |
| plts-7.15 | 77.100.000 | 66.800.000 |
| plts-10.4 | 115.600.000 | 100.400.000 |
| plts-11.7 | 135.600.000 | 118.100.000 |
| plts-20.8 | 244.900.000 | 213.400.000 |
| Add-on baterai 4,8 kWh | 13.700.000 | 20.600.000 |

Angka "Baru (hitung)" = kalkulasi referensi dari parameter revisi. **Nilai
aktual tab Packages pada workbook revisi owner menjadi acuan final** bila
berbeda (mis. karena Harga Manual diisi / BOM diubah).

## Langkah deployment (urutan wajib)

> **MENGAPA URUTAN INI PENTING:** `setupApiKey()` TIDAK ADA pada Code.gs
> v2.3.1 — fungsi tersebut baru tersedia setelah Code.gs v2.4 dipaste dan
> DISIMPAN di editor. Editor Apps Script menjalankan kode yang sudah
> disimpan (bukan versi ter-deploy), sehingga langkah "simpan dulu tanpa
> deploy" AMAN: deployment produksi tetap melayani v2.3.1 sampai langkah 5.

### 1. Backup
- Salin isi Code.gs produksi lama dari editor Apps Script ke file lokal
  (mis. `backup/Code.gs.v2.3.1.2026-12-20.txt`).
- Di file lama, periksa nilai `const API_KEY` — bila masih nilai default
  bawaan (bisa dilihat pada backup/git history), nilai itu terekspos di
  repo publik → rotasi WAJIB (langkah 3 memakai key BARU). Jangan menulis
  nilai key lama di dokumentasi/log mana pun.

### 2. Pasang & simpan Code.gs v2.4 — TANPA deploy
- Paste isi `google-apps-script/Code.gs` baru → **Ctrl+S (simpan)**.
- **JANGAN deploy dulu.** Deployment yang sedang berjalan tetap melayani
  v2.3.1 — API produksi tidak terganggu selama window ini.

### 3. Jalankan `setupApiKey()` dengan key baru
- Generate key baru acak **≥ 24 karakter** (batas minimum sama di kode
  `setupApiKey()` dan runbook ini).
- Di editor Apps Script (v2.4 sudah tersimpan), pilih fungsi
  `setupApiKey` → Run → authorize. Key tersimpan di Script Properties
  (nama property: `PRICING_API_KEY`) dan TIDAK pernah muncul di source/log.

### 4. Verifikasi Script Properties (SEBELUM deploy)
- Project Settings → Script Properties → pastikan `PRICING_API_KEY` ada.
- Atau jalankan `verifyApiKeySetup()` dari editor → log eksekusi menunjukkan
  keberadaan + panjang key (nilai key sengaja tidak dicetak) + apakah panjang
  memenuhi minimum 24 karakter.
- Catat panjang key — nilai yang sama akan dipasang di env Vercel (langkah 6).

### 5. Deploy New version pada deployment yang SAMA
- Deploy → Manage deployments → ikon pensil (Edit) → Version: **New version**
  → Deploy. **Jangan membuat deployment baru** — URL Web App harus tetap sama.
- Smoke test dari browser:
  - `<URL>?key=<key-baru>` → JSON `success: true` + data harga.
  - `<URL>?key=salah` → `{"error":"API key tidak valid"}`.
- Catatan window transisi: sampai env Vercel diperbarui (langkah 6), situs
  masih mengirim key LAMA → Apps Script menolak → `/api/pricing` melayani
  stale-fallback (snapshot harga terakhir yang valid) — situs tetap hidup,
  hanya harga tidak memperbarui sementara. Selesaikan langkah 6 segera.

### 6. Update Vercel env + deploy situs
- Vercel → Project → Settings → Environment Variables:
  `GOOGLE_SCRIPT_API_KEY` = key baru (hasil rotasi, sama persis dengan
  Script Properties).
- Merge PR → deploy produksi otomatis dari `main`.

### 7. Terapkan harga revisi ke Google Sheets (data, bukan kode)
Salah satu dari:
- **Opsi A (disarankan):** paste tab Pricing/BOM/Packages dari workbook
  revisi "Competitive Pricing" ke spreadsheet master (nilai workbook final).
- **Opsi B (CLI):** POST ke `/api/pricing` dengan Basic Auth (halaman
  `/kalibrasi-harga` sudah dihapus Des 2026):
  `curl -u admin:$ADMIN_PASSWORD -H "Content-Type: application/json" \
     -d '{"data":{"panelPerUnit":2300000,"batteryPerKwh":2500000,"marginPct":25}}' \
     https://jambisolarpanel.vercel.app/api/pricing`
  Rumus tab Packages menghitung ulang harga final otomatis.
- Verifikasi tab Packages: kolom HARGA FINAL sesuai tabel referensi di atas.

### 8. Smoke test produksi
- `GET https://jambisolarpanel.vercel.app/api/pricing`:
  - `data.panelPerUnit` = 2.300.000, `data.marginPct` = 25,
    `data.batteryPerKwh` = 2.500.000, `data.ppnPct` = 11.
  - `packages["plts-1.3"]` = harga final baru (± 1 menit propagasi CDN).
- Halaman `/solar-home` menampilkan harga baru; `/sewa-plts` mengikuti
  (bulanan = cash ÷ 36, ceil Rp50rb).
- Tombol Unduh Katalog PDF menghasilkan PDF berharga sama dengan website.
- CTA WhatsApp menyertakan nama paket + harga terbaru.
- Cek tab `_AuditLog` di spreadsheet: perubahan tercatat (waktu, aktor).
  Baca kolom "Aktor" sebagai IDENTITAS YANG DIKLAIM, bukan identitas
  terverifikasi — lihat catatan audit log di bawah.

## Catatan jejak audit (`_AuditLog`) & keterbatasan aktor

- Baris audit: waktu ISO, aktor, sumber, perubahan (key, dari, ke).
- **Keterbatasan aktor (wajib dipahami saat membaca audit):** metadata
  `actor`/`source` dikirim via JSON body dan TIDAK dapat diverifikasi
  Apps Script. Autentikasi hanya membuktikan penguasaan API key (rahasia
  bersama) + `ADMIN_PASSWORD` (password admin bersama) — bukan identitas
  individu. Siapa pun pemegang kredensial tersebut dapat menuliskan nama
  aktor apa pun. Kolom "Aktor" = klaim, bukan fakta terverifikasi.
- Kegagalan mencatat audit TIDAK membatalkan penulisan harga, tetapi:
  (a) tercatat `console.error` di log eksekusi Apps Script (Cloud Logging,
  dapat ditelusuri), dan (b) respons POST menyertakan field `warnings`
  yang juga dicatat `console.warn` di log Vercel — dua jejak yang dapat
  dipantau & dilaporkan.

## Rollback (bila gagal) — JANGAN mengasumsikan key lama aman

Prinsip: **roll-forward lebih diutamakan daripada rollback.** Key lama
(nilai default v2.3.1) terekspos di git history repo publik → statusnya
KOMPROMI, bukan "cadangan aman".

1. **Apps Script** — rollback ke versi lama HANYA pilihan terakhir:
   - v2.3.1 memakai key hardcode yang SUDAH TEREKSPOS + TIDAK punya
     validasi tulis/LockService/audit → selama rollback, siapa pun yang
     membaca repo publik dapat menulis harga sembarangan lewat POST.
   - Bila terpaksa: perpendek window, pantau tab Pricing untuk perubahan
     tak dikenal (v2.3.1 tidak mencatat audit), dan redeploy v2.4 + key
     baru SEGERA setelah penyebab gagal ditangani.
2. **Vercel** — rollback deployment situs via dashboard. JANGAN mengembalikan
   `GOOGLE_SCRIPT_API_KEY` ke key lama kecuali darurat mutlak (apps script
   masih v2.3.1); key lama = kredensial terekspos. Setelah kembali ke v2.4,
   pulihkan env ke key baru (Script Properties tetap menyimpan key baru —
   rotasi ulang hanya perlu bila key baru ikut tercuri).
3. **Spreadsheet** — nilai Pricing dapat dikembalikan dengan menyalin ulang
   nilai lama dari `_AuditLog` / backup workbook, atau via POST `/api/pricing`
   (Basic Auth); nilai lama tercatat di `_AuditLog` (selama v2.4 aktif saat
   penulisan).
4. Setelah episode rollback apa pun: verifikasi ulang tab Pricing vs
   workbook revisi sebelum menyatakan pulih.
