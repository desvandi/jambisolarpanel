# Spesifikasi Cetak — Brosur Trifold Natal 2026 & Tahun Baru 2027

**PT. Jaya Mandiri Smart Energy — Jambi Solar Panel**

## File cetak utama

| Kebutuhan | File |
|---|---|
| **Print master (WAJIB)** | `Brosur-Natal-2026-Tahun-Baru-2027-JMSE-print-CMYK.pdf` (2 halaman, CMYK, teks & vektor) |
| Alternatif (jika percetakan minta RGB) | `Brosur-Natal-2026-Tahun-Baru-2027-JMSE-RGB.pdf` |
| Pratinjau (untuk approve desain) | `preview-sisi-luar-300dpi.png`, `preview-sisi-dalam-300dpi.png` |
| Mockup presentasi | `mockup-terbuka.jpg`, `mockup-terlipat.jpg` |
| Bukti uji QR | `bukti-pengujian-qr.jpg`, `bukti-qr.json` |

## Geometri

- **Ukuran jadi (trim):** A4 landscape **297 × 210 mm** dilipat C-fold (trifold)
  menjadi ±100 × 210 mm.
- **Bleed:** **3,5 mm** semua sisi (≥ standar 3 mm) → ukuran halaman file
  **304 × 217 mm**.
- **Crop mark & fold mark** sudah tertanam di file PDF (hitam, 0,2 mm).
- **Posisi lipatan dari tepi trim kiri** (sudah ditandai fold mark):
  - Lipatan 1: **96,5 mm** — Lipatan 2: **196,75 mm**.
- **Lebar panel:** kiri (panel lipat) **96,5 mm**; tengah **100,25 mm**; kanan **100,25 mm**.
  *Panel kiri sengaja lebih sempit ±3,5 mm agar lipatan rapi (panel lipat masuk lebih dulu).*

## Susunan panel & duplex

- **Halaman 1 = SISI LUAR:** `[Pengantar/Tentang (panel sempit) | Kontak & QR (belakang) | COVER DEPAN]`
- **Halaman 2 = SISI DALAM:** `[PLTS Rumah Tangga | PLTS Bisnis & Industri | Solar Water Pump + CTA]`
- **Duplex: flip pada SISI PANJANG** (edge atas-bawah). Mohon verifikasi arah
  dengan mockup `mockup-terlipat.jpg` sebelum produksi massal.
- Panel kiri (sempit) dilipat masuk **lebih dulu**, lalu panel kanan (cover) melipat di atasnya.
- Saat brosur dibuka sebagian, pembaca melihat `[Pengantar | Solar Water Pump + CTA]` —
  perilaku normal C-fold.

## Warna & font

- **Mode warna file master: CMYK** (konversi prepress; foto asli JPEG sRGB
  dikonversi oleh Ghostscript — untuk digital print standar ini aman; jika
  percetakan memakai profil ICC khusus/Fogra, minta konversi ulang dari file RGB).
- Palet: Navy `#0A1E2D` (katalog referensi 2026), kuning aksen `#F5B301`, kertas off-white.
- **Font tertanam (subset):** Inter, Barlow Condensed, Source Serif 4 (Google Fonts, lisensi OFL —
  boleh dipakai komersial & tertanam).

## Foto

- Semua foto = dokumentasi proyek riil milik owner (public/), di-crop:
  - Rasio & ukuran tampilan dijaga **≥ 300 DPI efektif**.
  - Watermark GPS/timestamp/kompas bawaan kamera **sudah dibuang** lewat crop
    (band atas/bawah foto sumber dilewati).
- Foto cover (atap industri) dirender 62 × 77,5 mm; panel dalam 64–86 mm.

## QR code

- 3 QR di brosur, semua **teruji decode** dari PDF final (render 300 DPI,
  pembuktian: `bukti-pengujian-qr.jpg` + `bukti-qr.json`):
  1. **P3 (belakang)** → WhatsApp `wa.me/6281328190707` dengan pesan terisi otomatis.
  2. **P3 (belakang)** → katalog online `jambisolarpanel.vercel.app/katalog`.
  3. **P6 (CTA)** → WhatsApp (sama dengan #1).
- Quiet zone ≥ 4 modul; modul navy di atas chip putih. Ukuran cetak 22–26,6 mm
  (aman untuk pemindai ponsel). **Disarankan uji pindai ulang dengan 2–3 ponsel
  pada proof cetak fisik** sebelum run produksi.

## Checklist pra-cetak (untuk percetakan)

1. Ukuran halaman file: 304 × 217 mm (trim 297 × 210 + bleed 3,5 mm) — JANGAN di-"fit to page".
2. Duplex flip sisi panjang; sisi luar = halaman 1.
3. Gunakan crop mark tertanam untuk memotong; fold mark di 96,5 mm & 196,75 mm dari kiri trim.
4. Kertas disarankan: **art paper/art carton 150–230 gsm**, matte/soft-touch laminate
   (opsional) untuk kesan premium.
5. Proof warna (hard proof) disarankan karena ada blok navy besar + kuning aksen.
6. QR: pindai uji pada hasil proof sebelum massal.
7. Tidak ada elemen penting dalam jarak <5 mm dari garis potong/lipatan
   (aman: semua konten ≥6 mm dari lipatan, ≥8 mm dari tepi trim).

## Catatan konten

- Tidak ada harga, promo, persentase penghematan, klaim kapasitas, atau klaim
  garansi di brosur (harga & spesifikasi hanya via QR katalog online).
- Salinan musiman "Selamat Natal 2026 & Tahun Baru 2027" memang disengaja —
  brosur ini untuk kampanye musim itu saja.

## Regenerasi file (opsional, untuk revisi teks/foto)

Lihat `README.md` — seluruh file di atas dapat dibangun ulang 1-perintah dari
sumber di repo (skrip Python + foto di `public/`).
