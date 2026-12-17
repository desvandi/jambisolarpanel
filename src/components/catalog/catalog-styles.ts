/* ============================================================
   CATALOG STYLES — CSS template katalog sebagai string TS.
   SATU sumber dipakai preview /katalog (injek <style>) dan
   endpoint PDF (Chromium print) — tidak bisa diimpor sebagai
   file .css karena Next memperlakukan .css sebagai stylesheet
   global, bukan string.

   DESAIN: mengikuti sistem desain Katalog Perusahaan & Produk
   Jambi Solar Panel 2026 (katalog referensi cetak) —
   palet navy #0A1E2D + aksen kuning #F5B301, tipografi Inter /
   Source Serif 4 / Barlow Condensed, furniture halaman ala
   majalah (running head, hairline, folio emas).
   ============================================================ */

/**
 * Bentuk sumber font katalog per ketebalan — data-URI base64 dari
 * catalog-fonts.ts (subset WOFF2). Dipakai BERSAMA oleh preview
 * /katalog dan endpoint PDF: identitas tipografi identik di dua jalur.
 */
export interface CatalogFontSources {
  inter400: string;
  inter500: string;
  inter600: string;
  inter700: string;
  inter800: string;
  serif400: string;
  serif600: string;
  barlow: string;
}

/** Blok @font-face katalog — sumber = data-URI base64 (tanpa request jaringan). */
export function catalogFontCss(src: Readonly<CatalogFontSources>): string {
  const face = (family: string, weight: number, url: string) => `
@font-face { font-family: "${family}"; font-style: normal; font-weight: ${weight};
  font-display: block; src: url("${url}") format("woff2"); }`;
  return (
    face("Cat Inter", 400, src.inter400) +
    face("Cat Inter", 500, src.inter500) +
    face("Cat Inter", 600, src.inter600) +
    face("Cat Inter", 700, src.inter700) +
    face("Cat Inter", 800, src.inter800) +
    face("Cat Serif", 400, src.serif400) +
    face("Cat Serif", 600, src.serif600) +
    face("Cat Barlow", 700, src.barlow)
  );
}

export const catalogCss = `
/* ============================================================
   CATALOG CSS — template katalog JMSE (preview & PDF)
   Identitas visual katalog referensi 2026: navy dominan,
   putih ruang utama, kuning aksen energi, hairline tipis,
   folio emas. A4 portrait, margin 20/21/18mm, @page margin 0
   agar cover bisa full-bleed.
   ============================================================ */

:root {
  --cat-navy: #0A1E2D;
  --cat-navy-deep: #071521;
  --cat-navy-mid: #12324A;
  --cat-navy-soft: #1C4362;
  --cat-ink: #132430;
  --cat-body: #3E4C59;
  --cat-grey: #5B6979;
  --cat-grey-mid: #8A97A5;
  --cat-grey-light: #EDF1F5;
  --cat-grey-pale: #F6F8FA;
  --cat-hair: #D3DBE3;
  --cat-gold: #F5B301;
  --cat-gold-deep: #D99A00;
  --cat-gold-ink: #8F660B;
  --cat-gold-light: #FFD35C;
  --cat-gold-pale: #FDF3D8;
  --cat-green: #1E7A4C;
}

/* ---------- Reset & dasar ---------- */
.cat-doc,
.cat-doc * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
.cat-doc {
  font-family: "Cat Inter", "Segoe UI", Arial, sans-serif;
  color: var(--cat-body);
  font-size: 9.2pt;
  line-height: 14.2pt;
  background: #fff;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.cat-doc strong { font-weight: 700; color: var(--cat-ink); }

/* ---------- Struktur halaman ---------- */
.cat-page {
  position: relative;
  width: 210mm;
  max-width: 100%;
  height: 297mm;
  background: #fff;
  display: flex;
  flex-direction: column;
  overflow: visible;
}
.cat-page + .cat-page {
  break-before: page;
  page-break-before: always;
}

/* Running head (kepala halaman konten) */
.cat-page-head {
  flex: none;
  padding: 11.6mm 20mm 0 20mm;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.cat-head-chapter {
  font-size: 6.6pt;
  font-weight: 600;
  letter-spacing: 1.1px;
  text-transform: uppercase;
  color: var(--cat-grey-mid);
}
.cat-head-section {
  font-size: 6.6pt;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--cat-grey-mid);
}

/* Badan halaman — area konten (top 21mm, sisi 20mm) */
.cat-page-body {
  flex: 1 1 auto;
  min-height: 0;
  padding: 7mm 20mm 0 20mm;
}

/* Kaki halaman — hairline + teks + folio emas (bottom 18mm) */
.cat-page-foot {
  flex: none;
  height: 18mm;
  margin: 0 20mm;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}
.cat-foot-rule {
  border-top: 0.5pt solid var(--cat-hair);
}
.cat-foot-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  padding: 1.6mm 0 6.2mm 0;
}
.cat-foot-left {
  font-size: 6.4pt;
  letter-spacing: 0.5px;
  color: var(--cat-grey-mid);
}
.cat-folio {
  font-size: 7.4pt;
  font-weight: 600;
  color: var(--cat-navy);
}

/* Halaman gelap (back cover) */
.cat-page.cat-dark {
  background: var(--cat-navy-deep);
  color: #fff;
}
.cat-dark .cat-head-chapter,
.cat-dark .cat-head-section,
.cat-dark .cat-foot-left { color: rgba(255, 255, 255, 0.45); }
.cat-dark .cat-foot-rule { border-top-color: rgba(255, 255, 255, 0.16); }
.cat-dark .cat-folio { color: var(--cat-gold); }
.cat-dark .cat-eyebrow { color: var(--cat-gold); }

/* ---------- Tipografi seksi ---------- */
.cat-eyebrow {
  font-size: 7pt;
  font-weight: 600;
  letter-spacing: 1.7px;
  text-transform: uppercase;
  color: var(--cat-gold-ink);
  margin-bottom: 3.2pt;
}
.cat-h1 {
  font-size: 25pt;
  line-height: 29pt;
  font-weight: 700;
  color: var(--cat-navy);
  margin-bottom: 5pt;
}
.cat-h2 {
  font-size: 13.2pt;
  line-height: 16.5pt;
  font-weight: 700;
  color: var(--cat-navy);
  margin: 6pt 0 3pt 0;
}
.cat-h3 {
  font-size: 9.8pt;
  line-height: 13pt;
  font-weight: 600;
  color: var(--cat-navy);
}
.cat-lead {
  font-family: "Cat Serif", Georgia, serif;
  font-size: 11.6pt;
  line-height: 17.6pt;
  color: var(--cat-navy-mid);
}
.cat-lead + .cat-lead,
.cat-lead + p { margin-top: 4pt; }
.cat-doc p { margin: 0 0 4pt 0; }
.cat-small { font-size: 8.2pt; line-height: 12.6pt; color: var(--cat-body); }
.cat-caption {
  font-size: 7pt;
  line-height: 10.2pt;
  color: var(--cat-grey);
}
.cat-note {
  font-size: 7pt;
  line-height: 10.2pt;
  color: var(--cat-grey);
}
.cat-note + .cat-note { margin-top: 2pt; }
.cat-display {
  font-size: 41pt;
  line-height: 1.08;
  font-weight: 800;
  color: #fff;
}
.cat-quote {
  font-family: "Cat Serif", Georgia, serif;
  font-size: 13.5pt;
  line-height: 20pt;
  color: var(--cat-navy);
}

/* Grid dua kolom */
.cat-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: 8mm;
}
.cat-cols-3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  column-gap: 5mm;
}

/* ---------- Identitas blok kiri-kanan (kolofon) ---------- */
.cat-fact-label {
  font-size: 6.4pt;
  font-weight: 600;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: var(--cat-gold-ink);
  margin-bottom: 1.6mm;
}
.cat-fact-text {
  font-size: 8.2pt;
  line-height: 12.6pt;
  color: var(--cat-body);
}

/* ---------- Daftar isi ---------- */
.cat-toc-row {
  display: flex;
  align-items: baseline;
  padding: 4.4mm 0 3.6mm 0;
  border-bottom: 0.4pt solid var(--cat-hair);
}
.cat-toc-no {
  flex: none;
  width: 12mm;
  font-family: "Cat Barlow", Arial Narrow, sans-serif;
  font-weight: 700;
  font-size: 13pt;
  color: var(--cat-gold);
}
.cat-toc-main { flex: none; max-width: 118mm; }
.cat-toc-title {
  font-size: 10.6pt;
  font-weight: 600;
  color: var(--cat-navy);
}
.cat-toc-sub {
  font-size: 7.6pt;
  color: var(--cat-grey);
  margin-top: 0.6mm;
}
.cat-toc-dots {
  flex: 1;
  border-bottom: 1pt dotted #C4D0DC;
  margin: 0 2mm 1.6mm 2mm;
  min-width: 6mm;
}
.cat-toc-page {
  flex: none;
  font-size: 9pt;
  font-weight: 700;
  color: var(--cat-navy);
}

/* ---------- Strip statistik ---------- */
.cat-stat-strip {
  display: flex;
  margin: 3.5mm 0;
}
.cat-stat {
  flex: 1;
  padding-right: 6mm;
}
.cat-stat + .cat-stat {
  border-left: 0.5pt solid var(--cat-hair);
  padding-left: 6mm;
}
.cat-stat-val {
  font-size: 17pt;
  font-weight: 700;
  color: var(--cat-gold-ink);
  line-height: 1.2;
}
.cat-stat-label {
  font-size: 7pt;
  color: var(--cat-grey);
  margin-top: 1mm;
}

/* ---------- Feature grid (angka Barlow + hairline) ---------- */
.cat-features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  column-gap: 5mm;
}
.cat-features.cols-2 { grid-template-columns: 1fr 1fr; }
.cat-feature {
  border-top: 0.6pt solid var(--cat-hair);
  padding: 2.4mm 0 4mm 0;
  break-inside: avoid;
}
.cat-feature-top {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 1.4mm;
}
.cat-feature-no {
  font-family: "Cat Barlow", Arial Narrow, sans-serif;
  font-weight: 700;
  font-size: 10.5pt;
  color: var(--cat-gold-ink);
}
.cat-feature-dur {
  font-size: 5.8pt;
  font-weight: 500;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  color: var(--cat-grey-mid);
}
.cat-feature-icon {
  color: var(--cat-navy);
  margin-bottom: 1.8mm;
}
.cat-feature-icon svg {
  width: 5.2mm;
  height: 5.2mm;
  display: block;
}
.cat-feature-title {
  font-size: 9.8pt;
  font-weight: 600;
  color: var(--cat-navy);
  margin-bottom: 1.6mm;
}
.cat-feature-text {
  font-size: 8.2pt;
  line-height: 12.6pt;
  color: var(--cat-body);
}

/* ---------- Chip wilayah ---------- */
.cat-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 2.6mm;
  margin-top: 2.5mm;
}
.cat-chip {
  background: var(--cat-grey-pale);
  border-radius: 1.2mm;
  padding: 1.3mm 3.4mm;
  font-size: 7pt;
  font-weight: 600;
  color: var(--cat-navy);
}

/* ---------- Tabel ---------- */
.cat-group-title {
  font-size: 9.8pt;
  font-weight: 600;
  color: var(--cat-navy);
  margin: 3.6mm 0 1.6mm 0;
}
.cat-group-title:first-child { margin-top: 0; }
.cat-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 7.8pt;
  line-height: 10.6pt;
}
.cat-table th {
  background: var(--cat-navy);
  color: #fff;
  font-weight: 600;
  font-size: 7pt;
  letter-spacing: 0.5px;
  text-align: left;
  padding: 2.5mm 3mm;
  border: 0.4pt solid var(--cat-hair);
}
.cat-table td {
  padding: 2.2mm 3mm;
  border-bottom: 0.4pt solid var(--cat-hair);
  border-left: 0.4pt solid var(--cat-hair);
  border-right: 0.4pt solid var(--cat-hair);
  vertical-align: top;
  color: var(--cat-body);
}
.cat-table tbody tr:nth-child(even) td { background: var(--cat-grey-pale); }
.cat-table .cat-td-right { text-align: right; }
.cat-td-nowrap { white-space: nowrap; }
.cat-pkg-name {
  font-weight: 600;
  font-size: 8.2pt;
  color: var(--cat-navy);
}
.cat-pkg-desc {
  font-size: 7pt;
  color: var(--cat-grey);
  margin-top: 0.8mm;
  max-width: 64mm;
}
.cat-pkg-sub {
  font-size: 7pt;
  color: var(--cat-grey);
  margin-top: 0.6mm;
}
.cat-td-strong { font-weight: 600; color: var(--cat-navy); }
.cat-td-price {
  font-weight: 700;
  color: var(--cat-navy);
  white-space: nowrap;
}
.cat-badge {
  display: inline-block;
  white-space: nowrap;
  background: var(--cat-gold);
  color: var(--cat-navy-deep);
  font-size: 6.2pt;
  font-weight: 600;
  letter-spacing: 0.4px;
  border-radius: 1mm;
  padding: 0.6mm 1.8mm;
  margin-left: 1.5mm;
  vertical-align: 1pt;
}
.cat-table-wrap { break-inside: avoid; }
/* Varian kompak utk halaman dengan 3 tabel (PJUTS/IoT/EV) */
.cat-table-tight td { padding: 1.6mm 3mm; }
.cat-table-tight .cat-pkg-desc { font-size: 6.8pt; }

/* ---------- Callout / panel aksen ---------- */
.cat-callout {
  position: relative;
  background: var(--cat-grey-pale);
  border-radius: 1.6mm;
  padding: 4mm 5mm 4mm 7mm;
  margin: 3.5mm 0;
  break-inside: avoid;
}
.cat-callout::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 1.6mm;
  background: var(--cat-gold);
  border-radius: 1.6mm 0 0 1.6mm;
}
.cat-callout-title {
  font-size: 9.8pt;
  font-weight: 600;
  color: var(--cat-navy);
  margin-bottom: 1.6mm;
}
.cat-callout-text {
  font-size: 8.2pt;
  line-height: 12.6pt;
  color: var(--cat-body);
}
.cat-callout.cat-navy-panel {
  background: var(--cat-navy);
}
.cat-callout.cat-navy-panel .cat-callout-title { color: #fff; }
.cat-callout.cat-navy-panel .cat-callout-text { color: #D5E0EA; }

/* ---------- Foto + band caption ----------
   TANPA CROP (owner 2026-12): kotak foto mengikuti rasio asli gambar
   — lebar dari pemanggil, tinggi otomatis. object-fit: contain =
   foto dokumentasi TIDAK PERNAH terpotong; pias latar (bila rasio
   ekstrem) memakai warna --cat-grey-pale agar tampak disengaja. */
.cat-photo {
  position: relative;
  border-radius: 1.4mm;
  overflow: hidden;
  background: var(--cat-grey-pale);
  break-inside: avoid;
}
.cat-photo img {
  display: block;
  width: 100%;
  height: auto;
  object-fit: contain;
}
/* Caption strip DI BAWAH foto (bukan overlay) — tidak menimpa stempel
   GPS/tanggal bawaan foto dokumentasi; mengikuti lebar foto. */
.cat-photo-cap-under {
  padding: 1.5mm 2.2mm 1.8mm 2.2mm;
  font-size: 6.8pt;
  line-height: 9.6pt;
  font-weight: 500;
  color: var(--cat-grey);
}
.cat-photo + .cat-caption { margin-top: 1.6mm; }

/* Baris foto + teks (foto kiri / teks kanan) — mobile: menumpuk */
.cat-media-row {
  display: flex;
  gap: 7mm;
  align-items: flex-start;
  margin-top: 2.6mm;
}
/* Strip dokumentasi proyek (foto rasio beda, sejajar atas) */
.cat-doc-strip {
  display: flex;
  gap: 4mm;
  align-items: flex-start;
  margin-top: 1.6mm;
}

/* ---------- Diagram ---------- */
.cat-diagram {
  background: var(--cat-grey-pale);
  border: 0.5pt solid var(--cat-hair);
  border-radius: 1.4mm;
  padding: 2.6mm 2.6mm 1.6mm 2.6mm;
  break-inside: avoid;
}
.cat-diagram-title {
  font-size: 6.6pt;
  font-weight: 600;
  letter-spacing: 0.8px;
  color: var(--cat-navy);
  margin-bottom: 1mm;
}
.cat-diagram svg { width: 100%; height: auto; display: block; }

/* ---------- Studi kasus ---------- */
.cat-case { break-inside: avoid; }
.cat-case + .cat-case { margin-top: 7mm; }
.cat-case-kicker {
  font-size: 6.4pt;
  font-weight: 600;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: var(--cat-gold-ink);
}
.cat-case-title {
  font-size: 11pt;
  font-weight: 700;
  color: var(--cat-navy);
  line-height: 1.25;
  margin: 1mm 0 2.6mm 0;
}
.cat-case-specs {
  display: flex;
  flex-wrap: wrap;
  gap: 2mm 7mm;
  margin: 2mm 0;
}
.cat-case-spec {
  font-size: 7.4pt;
  color: var(--cat-body);
}
.cat-case-spec b { font-weight: 600; color: var(--cat-navy); }
.cat-case-result {
  display: flex;
  flex-wrap: wrap;
  gap: 2mm;
  margin: 3mm 0;
}
.cat-case-chip {
  background: var(--cat-navy);
  color: #fff;
  font-size: 7pt;
  padding: 1.4mm 3mm;
  border-radius: 1mm;
}
.cat-case-chip b { color: var(--cat-gold-light); font-weight: 700; }
.cat-case-quote {
  font-family: "Cat Serif", Georgia, serif;
  font-size: 8.6pt;
  line-height: 13pt;
  color: var(--cat-navy-mid);
  border-left: 2.2pt solid var(--cat-gold);
  padding-left: 3mm;
  margin-top: 2.4mm;
}
.cat-case-quote-by {
  font-family: "Cat Inter", Arial, sans-serif;
  font-size: 6.6pt;
  font-weight: 600;
  color: var(--cat-grey);
  margin-top: 1mm;
}

/* ---------- Proses (langkah bernomor) ---------- */
.cat-steps { margin-top: 2mm; }
.cat-steps li {
  display: flex;
  gap: 4mm;
  padding: 2.6mm 0;
  border-bottom: 0.4pt solid var(--cat-hair);
  list-style: none;
  break-inside: avoid;
}
.cat-steps li:last-child { border-bottom: none; }
.cat-step-no {
  flex: none;
  width: 8mm;
  font-family: "Cat Barlow", Arial Narrow, sans-serif;
  font-weight: 700;
  font-size: 10.5pt;
  color: var(--cat-navy);
  line-height: 1.1;
}
.cat-step-body { flex: 1; }
.cat-step-title {
  font-size: 9.8pt;
  font-weight: 600;
  color: var(--cat-navy);
}
.cat-step-dur {
  float: right;
  font-size: 5.8pt;
  font-weight: 500;
  letter-spacing: 0.6px;
  text-transform: uppercase;
  color: var(--cat-grey-mid);
}
.cat-step-text {
  font-size: 8.2pt;
  line-height: 12.6pt;
  color: var(--cat-body);
  margin-top: 0.8mm;
}

/* ---------- Garis hairline ---------- */
.cat-rule {
  border: none;
  border-top: 0.6pt solid var(--cat-hair);
  margin: 3.2mm 0;
}

/* ---------- Cover ---------- */
.cat-cover {
  background: var(--cat-navy-deep);
}
.cat-cover-bg {
  position: absolute;
  inset: 0;
}
.cat-cover-bg img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
/* Overlay cover: top muting 0.84, mid 0.58 (array terbaca), lalu naik
   menuju OPAQUE di 100% — stempel GPS/tanggal bawaan foto dokumentasi
   (bawah ±12% frame) tertutup penuh agar tak bertabrakan dengan strip
   info sampul. */
.cat-cover-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(7, 21, 33, 0.84) 0%,
    rgba(10, 30, 45, 0.58) 40%,
    rgba(7, 21, 33, 0.87) 65%,
    rgba(7, 21, 33, 0.97) 85%,
    rgba(7, 21, 33, 1) 100%
  );
}
/* Band bawah opak khusus cover — zona stempel GPS/tanggal foto
   dokumentasi (bawah ±15% frame = ±45mm) tertutup PENUH; strip info
   sampul (EDISI/DATA HARGA/...) duduk di atasnya. Tinggi 48mm. */
.cat-cover-solidbottom {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 48mm;
  background: var(--cat-navy-deep);
  z-index: 1;
}
.cat-cover-inner {
  position: relative;
  z-index: 2;
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 16mm 20mm 12mm 20mm;
  color: #fff;
}
.cat-cover-brandrow {
  display: flex;
  align-items: center;
  gap: 5mm;
  margin-bottom: 40mm;
}
.cat-cover-brandrow img { height: 23mm; width: auto; }
.cat-cover-brand-name {
  font-size: 9.2pt;
  font-weight: 700;
  letter-spacing: 1.6px;
}
.cat-cover-brand-sub {
  font-size: 6.8pt;
  color: rgba(255, 255, 255, 0.62);
  margin-top: 1mm;
}
.cat-cover-corner {
  text-align: right;
  font-size: 6.8pt;
  font-weight: 600;
  letter-spacing: 1.4px;
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.7;
}
.cat-cover-goldrule {
  width: 16mm;
  height: 1.6mm;
  background: var(--cat-gold);
  margin-bottom: 7mm;
}
.cat-cover-sub {
  font-size: 9.4pt;
  color: rgba(255, 255, 255, 0.88);
  margin-top: 6mm;
  max-width: 150mm;
  line-height: 1.55;
}
.cat-cover-info {
  margin-top: auto;
  border-top: 0.5pt solid rgba(255, 255, 255, 0.28);
  padding-top: 4mm;
  display: flex;
}
.cat-cover-col {
  flex: 1;
}
.cat-cover-col-label {
  font-size: 6.2pt;
  font-weight: 600;
  letter-spacing: 1.2px;
  color: var(--cat-gold);
  margin-bottom: 1.2mm;
}
.cat-cover-col-value {
  font-size: 7.6pt;
  font-weight: 500;
  color: #fff;
}

/* ---------- Back cover ---------- */
.cat-back-inner {
  flex: 1;
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 22mm 20mm 16mm 20mm;
}
.cat-back-gridlines {
  position: absolute;
  inset: 0;
  background-image: repeating-linear-gradient(
    90deg,
    rgba(255, 255, 255, 0.045) 0,
    rgba(255, 255, 255, 0.045) 0.5pt,
    transparent 0.5pt,
    transparent 22mm
  );
}
.cat-back-brandrow {
  display: flex;
  align-items: center;
  gap: 7mm;
  position: relative;
}
.cat-back-brandrow img { height: 25mm; width: auto; }
.cat-back-goldrule {
  width: 18mm;
  height: 1.4mm;
  background: var(--cat-gold);
  margin: 14mm 0 7mm 0;
}
.cat-back-sub {
  font-family: "Cat Serif", Georgia, serif;
  font-size: 11pt;
  color: #DCE6EF;
  margin-top: 6mm;
  line-height: 1.6;
}
.cat-back-strip {
  font-size: 7pt;
  font-weight: 600;
  letter-spacing: 1.6px;
  text-transform: uppercase;
  color: var(--cat-gold-light);
  margin-top: 8mm;
}
.cat-back-qrs {
  display: flex;
  align-items: flex-start;
  gap: 12mm;
  margin-top: 14mm;
  position: relative;
}
.cat-qr { text-align: center; flex: none; }
.cat-qr svg {
  width: 26mm;
  height: 26mm;
  background: #fff;
  padding: 1.2mm;
  border-radius: 0.6mm;
  display: block;
}
.cat-qr-label {
  font-size: 6.6pt;
  color: rgba(255, 255, 255, 0.55);
  margin-top: 1.8mm;
  max-width: 34mm;
}
.cat-back-contact {
  flex: 1;
  padding-top: 1.5mm;
}
.cat-back-contact-label {
  font-size: 6.2pt;
  font-weight: 600;
  letter-spacing: 1.2px;
  color: var(--cat-gold);
  margin-bottom: 1.6mm;
}
.cat-back-contact-value {
  font-size: 12pt;
  font-weight: 700;
  color: #fff;
}
.cat-back-contact-sub {
  font-size: 7.6pt;
  color: rgba(255, 255, 255, 0.8);
  line-height: 1.6;
  margin-top: 1.2mm;
}
.cat-back-bottom {
  margin-top: auto;
  position: relative;
  border-top: 0.5pt solid rgba(255, 255, 255, 0.16);
  padding-top: 3mm;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
}
.cat-back-bottom-left {
  font-size: 6.4pt;
  color: rgba(255, 255, 255, 0.45);
  line-height: 1.8;
}
.cat-back-bottom-right {
  font-size: 6.4pt;
  color: rgba(255, 255, 255, 0.45);
}

/* ---------- Kontak (halaman konten) ---------- */
.cat-contact-grid {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  column-gap: 5mm;
  margin: 3mm 0;
}
.cat-contact-item {
  border-top: 0.6pt solid var(--cat-hair);
  padding: 2.4mm 0 0 0;
}
.cat-contact-item-label {
  font-size: 6.4pt;
  font-weight: 600;
  letter-spacing: 1.2px;
  text-transform: uppercase;
  color: var(--cat-gold-ink);
  margin-bottom: 1.4mm;
}
.cat-contact-item-value {
  font-size: 9.4pt;
  font-weight: 700;
  color: var(--cat-navy);
  line-height: 1.35;
}
.cat-contact-item-sub {
  font-size: 7.6pt;
  color: var(--cat-body);
  margin-top: 1mm;
}

/* ---------- Responsif preview di layar kecil (mobile) ---------- */
@media screen and (max-width: 900px) {
  .cat-page {
    width: 100%;
    height: auto;
    min-height: 0;
    padding: 0;
  }
  .cat-page-head { padding: 8mm 6mm 0 6mm; }
  .cat-page-body { padding: 5mm 6mm 0 6mm; }
  .cat-page-foot { margin: 0 6mm; height: auto; }
  .cat-foot-row { padding-bottom: 3mm; }
  .cat-cover-inner { padding: 10mm 6mm 8mm 6mm; }
  .cat-cover-brandrow { margin-bottom: 18mm; }
  .cat-display { font-size: 26pt; }
  .cat-h1 { font-size: 18pt; }
  .cat-cols,
  .cat-cols-3,
  .cat-features,
  .cat-features.cols-2,
  .cat-contact-grid { grid-template-columns: 1fr; }
  .cat-cover-info { flex-direction: column; gap: 3mm; }
  .cat-toc-main { max-width: none; }
  .cat-toc-dots { display: none; }
  .cat-pkg-desc { max-width: none; }
  .cat-table { display: block; overflow-x: auto; max-width: 100%; -webkit-overflow-scrolling: touch; }
  .cat-back-inner { padding: 12mm 6mm 8mm 6mm; }
  .cat-back-strip {
  font-size: 7pt;
  font-weight: 600;
  letter-spacing: 1.6px;
  text-transform: uppercase;
  color: var(--cat-gold-light);
  margin-top: 8mm;
}
.cat-back-qrs { flex-direction: column; gap: 8mm; }
  .cat-back-contact { position: static; margin-top: 6mm; left: auto; }
  .cat-media-row,
  .cat-doc-strip { flex-direction: column; }
  .cat-media-row .cat-photo,
  .cat-doc-strip .cat-photo { max-width: 100%; }
}

/* ---------- Pemenggalan (PDF & print) ---------- */
.avoid-break {
  break-inside: avoid;
  page-break-inside: avoid;
}
.page-break {
  break-before: page;
  page-break-before: always;
}

/* ---------- Layar preview (non-print): lembar A4 + bayangan ---------- */
@media screen {
  body:has(.cat-doc) {
    background: #E8EDF4;
  }
  .cat-doc {
    padding: 24px 0;
  }
  .cat-page {
    box-shadow: 0 4px 24px rgba(10, 30, 45, 0.16);
    border-radius: 3px;
    margin: 0 auto 24px auto;
  }
}

/* ---------- Print / PDF (Chromium printToPDF) ---------- */
@page {
  size: A4 portrait;
  margin: 0;
}
@media print {
  body {
    background: #fff;
    padding: 0;
  }
  .cat-doc {
    padding: 0;
  }
  .cat-page {
    box-shadow: none;
    border-radius: 0;
    margin: 0;
    width: 210mm;
    max-width: none;
    height: 297mm;
    page-break-after: always;
    break-after: page;
  }
  .cat-page:last-child {
    page-break-after: auto;
    break-after: auto;
  }
  .no-print {
    display: none !important;
  }
}
`;
