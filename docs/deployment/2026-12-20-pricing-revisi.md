# Runbook Deployment — Revisi Harga & Code.gs v2.4 (20 Des 2026)

Pekerjaan: sinkronisasi revisi harga (workbook Competitive Pricing) + hardening
pricing backend. Kode: PR `fix/pricing-sync-revisi-des`. **Seluruh langkah
produksi di bawah memerlukan persetujuan owner sebelum dieksekusi.**

## Ringkasan perubahan kode

| Area | Perubahan |
|---|---|
| `google-apps-script/Code.gs` (v2.4.0) | API key pindah ke Script Properties; sel kosong tidak lagi dikirim sebagai 0; validasi tulis + LockService + jejak audit `_AuditLog` |
| `src/app/api/pricing/route.ts` | Error Apps Script (HTTP 200 + body `error`) diterjemahkan → 502/400; payload error tidak di-cache & tidak masuk `lastGood`; POST memvalidasi body + menyematkan metadata aktor |
| `src/lib/pricing-fields.ts` (baru) | SATU sumber semantik field harga (nilai 0 sah untuk field `min: 0`) untuk katalog PDF, Server Component, dan client kalibrasi |
| `src/lib/pricing.ts` | Default fallback = snapshot revisi (panel Rp2,3jt; baterai Rp2,5jt/kWh; margin 25%; PPN 11%); parsing remote zero-aware |
| `src/lib/server-pricing.ts` | Nilai 0 yang sah tidak lagi diganti default (dulu `marginPct=0` diam-diam jadi 35 di halaman publik) |
| `src/lib/rentalPackages.ts` | Snapshot statis sewa diperbarui mengikuti harga cash pasca-revisi (aturan ÷36, ceil Rp50rb) |

## Harga pasca-revisi (referensi — verifikasi terhadap workbook owner)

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

### 1. Backup
- Salin isi Code.gs produksi lama dari editor Apps Script ke file lokal
  (mis. `backup/Code.gs.v2.3.1.2026-12-20.txt`).

### 2. Persiapan API key (SEBELUM paste Code.gs baru)
- Generate key baru yang kuat (≥ 24 karakter acak). Key lama dianggap
  terekspos karena nilai defaultnya pernah tertanam di repo publik.
- Di editor Apps Script (file LAMA masih terpasang), jalankan sekali:
  `setupApiKey('<key-baru>')` — tersimpan di Script Properties
  (nama property: `PRICING_API_KEY`).

### 3. Deploy Apps Script v2.4
- Paste isi `google-apps-script/Code.gs` baru → Ctrl+S.
- Deploy → Manage deployments → ikon pensil (Edit) → Version: **New version**
  → Deploy. **Jangan membuat deployment baru** — URL Web App harus tetap sama.
- Smoke test dari browser:
  - `<URL>?key=<key-baru>` → JSON `success: true` + data harga.
  - `<URL>?key=salah` → `{"error":"API key tidak valid"}`.

### 4. Terapkan harga revisi ke Google Sheets (data, bukan kode)
Salah satu dari:
- **Opsi A (disarankan):** paste tab Pricing/BOM/Packages dari workbook
  revisi "Competitive Pricing" ke spreadsheet master (nilai workbook final).
- **Opsi B:** buka `/kalibrasi-harga`, ubah `panelPerUnit` → 2.300.000,
  `batteryPerKwh` → 2.500.000, `marginPct` → 25, simpan (PPN biarkan 11).
  Rumus tab Packages menghitung ulang harga final otomatis.
- Verifikasi tab Packages: kolom HARGA FINAL sesuai tabel referensi di atas.

### 5. Update Vercel env + deploy
- Vercel → Project → Settings → Environment Variables:
  `GOOGLE_SCRIPT_API_KEY` = key baru (hasil rotasi).
- Merge PR → deploy produksi otomatis dari `main`.

### 6. Smoke test produksi
- `GET https://jambisolarpanel.vercel.app/api/pricing`:
  - `data.panelPerUnit` = 2.300.000, `data.marginPct` = 25,
    `data.batteryPerKwh` = 2.500.000, `data.ppnPct` = 11.
  - `packages["plts-1.3"]` = harga final baru (± 1 menit propagasi CDN).
- Halaman `/solar-home` menampilkan harga baru; `/sewa-plts` mengikuti
  (bulanan = cash ÷ 36, ceil Rp50rb).
- Tombol Unduh Katalog PDF menghasilkan PDF berharga sama dengan website.
- CTA WhatsApp menyertakan nama paket + harga terbaru.
- Cek tab `_AuditLog` di spreadsheet: perubahan tercatat (waktu, aktor).

### 7. Rollback (bila gagal)
- Apps Script: Deploy → Manage deployments → kembalikan ke versi lama.
- Vercel: rollback deployment di dashboard, kembalikan env key lama.
- Spreadsheet: nilai Pricing dapat dikembalikan via `/kalibrasi-harga`
  (nilai lama tercatat di `_AuditLog`).
