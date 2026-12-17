# Brosur Trifold — Natal 2026 & Tahun Baru 2027

Kampanye pemasaran cetak PT. Jaya Mandiri Smart Energy (Jambi Solar Panel).
A4 landscape C-fold, 2 sisi, 6 panel — palet navy `#0A1E2D` + kuning `#F5B301`
mengikuti katalog referensi 2026.

## Struktur direktori

```
marketing/campaign/natal-2026-ny-2027/
├── README.md                  ← file ini
├── SPESIFIKASI-CETAK.md       ← spesifikasi untuk percetakan (geometri, duplex, QR, checklist)
├── build/
│   ├── prep_brosur_assets.py    # crop foto (300dpi, buang watermark GPS) + generate & uji QR
│   ├── build_brosur_html.py     # susun HTML sisi luar & dalam (aset base64 inline)
│   ├── merge_cmyk_brosur.py     # merge 2 sisi + konversi CMYK prepress (ghostscript)
│   ├── verify_final_brosur.py   # uji otomatis: QR decode, crop/fold mark, teks kunci
│   └── buat_deliverables_brosur.py  # preview 300dpi + mockup terbuka/terlipat + bukti QR
└── qr/
    ├── qr-targets.json        # URL target QR (WhatsApp + katalog) — sumber kebenaran
    └── bukti-qr.json          # hasil pengujian decode dari PDF final (300 DPI)
```

## Deliverable (hasil build — tidak di-commit, regenerable)

| File | Keterangan |
|---|---|
| `Brosur-…-print-CMYK.pdf` | Master cetak 2 halaman (304×217 mm, bleed 3,5 mm, crop+fold mark, CMYK) |
| `Brosur-…-RGB.pdf` | Versi RGB (jika percetakan meminta) |
| `preview-sisi-luar/dalam-300dpi.png` | Pratinjau trim 297×210 mm @300 DPI |
| `mockup-terbuka.jpg` | Mockup kedua sisi terbuka |
| `mockup-terlipat.jpg` | Mockup 3 status baca (tertutup/setengah/belakang) + logika lipatan |
| `bukti-pengujian-qr.jpg` | Bukti visual decode 3 QR dari PDF final |

File biner hasil build (PDF/PNG/JPG) tidak dimasukkan ke repo — regenerasi
1-perintah dari sumber di direktori ini (skrip + foto di `public/`).

## Cara membangun ulang

Prasyarat: Python 3 (pillow, qrcode, opencv-python-headless, pypdf), Node + Playwright Chromium,
ghostscript, poppler-utils. Foto sumber ada di `public/` repo.

```bash
# dari root repo
python3 marketing/campaign/natal-2026-ny-2027/build/prep_brosur_assets.py
python3 marketing/campaign/natal-2026-ny-2027/build/build_brosur_html.py
node <skill>/scripts/html2poster.js work/outer.html --output work/outer-rgb.pdf --width 1149px
node <skill>/scripts/html2poster.js work/inner.html --output work/inner-rgb.pdf --width 1149px
python3 marketing/campaign/natal-2026-ny-2027/build/merge_cmyk_brosur.py
python3 marketing/campaign/natal-2026-ny-2027/build/verify_final_brosur.py
python3 marketing/campaign/natal-2026-ny-2027/build/buat_deliverables_brosur.py
```

(Skrip `build/*.py` memakai path sandbox pengerjaan — sesuaikan variabel `BASE`
di tiap skrip bila dijalankan di mesin lain.)

## Keputusan desain

- **Basis desain:** bahasa visual katalog referensi 2026 (navy+kuning, Inter/Source Serif 4/Barlow Condensed, logo JMSE) — konsisten dengan aset perusahaan.
- **Foto:** 100% dokumentasi proyek riil milik owner; watermark GPS/kompas bawaan kamera dibuang via crop; semua foto ≥300 DPI pada ukuran tampilannya.
- **Tanpa harga/klaim angka** — harga hanya lewat QR katalog online (sesuai larangan brief).
- **QR WhatsApp** memakai pesan terisi otomatis mengikuti pola lama di situs ("Halo PT. Jaya Mandiri Smart Energy, …").
- **Layout C-fold:** panel sempit (96,5 mm) kiri = panel lipat; cover = panel kanan sisi luar; duplex flip sisi panjang. Alur baca: tertutup → cover; setengah terbuka → pengantar + CTA; terbuka penuh → 3 solusi.
