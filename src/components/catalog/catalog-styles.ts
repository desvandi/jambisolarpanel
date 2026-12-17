/* ============================================================
   CATALOG STYLES — CSS template katalog sebagai string TS.
   SATU sumber dipakai preview /katalog (injek <style>) dan
   endpoint PDF (Chromium print) — tidak bisa diimpor sebagai
   file .css karena Next memperlakukan .css sebagai stylesheet
   global, bukan string.
   ============================================================ */

export const catalogCss = `
/* ============================================================
   CATALOG CSS — template katalog JMSE (dipakai preview & PDF)
   Identitas visual (brief §12): navy dominan, putih ruang utama,
   kuning aksen energi, abu-abu pendukung. A4 portrait 14mm margin.
   ============================================================ */

:root {
  --cat-navy: #0b2447;
  --cat-navy-2: #143a6b;
  --cat-solar: #f5b301;
  --cat-solar-2: #ffd34d;
  --cat-ink: #1c2430;
  --cat-muted: #5b6675;
  --cat-line: #d8dee8;
  --cat-bg-soft: #f4f7fb;
}

/* ---------- Reset & dasar ---------- */
.cat-doc,
.cat-doc * {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}
.cat-doc {
  font-family: "Segoe UI", "Helvetica Neue", Arial, "Noto Sans", sans-serif;
  color: var(--cat-ink);
  font-size: 10.5pt;
  line-height: 1.5;
  background: #fff;
}

/* ---------- Struktur halaman (preview = kolom; PDF = @page) ---------- */
.cat-page {
  position: relative;
  width: 210mm;
  max-width: 100%;
  min-height: 297mm;
  padding: 16mm 14mm 18mm 14mm;
  background: #fff;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
}
.cat-page + .cat-page {
  page-break-before: always;
  break-before: page;
}

/* ---------- Cover ---------- */
.cat-cover {
  padding: 0;
  background: linear-gradient(160deg, var(--cat-navy) 0%, var(--cat-navy-2) 78%, #1d4d8f 100%);
  color: #fff;
  justify-content: space-between;
}
.cat-cover-band {
  padding: 22mm 16mm 10mm 16mm;
}
.cat-cover-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 26mm;
}
.cat-cover-mark,
.cat-brand-mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: var(--cat-solar);
  color: var(--cat-navy);
  font-size: 18px;
  font-weight: 700;
}
.cat-cover-brand-name {
  font-size: 15pt;
  font-weight: 800;
  letter-spacing: 1.5px;
}
.cat-cover-tagline {
  font-size: 8.5pt;
  letter-spacing: 2.5px;
  color: var(--cat-solar-2);
  font-weight: 600;
}
.cat-cover-title {
  font-size: 27pt;
  line-height: 1.2;
  font-weight: 800;
  max-width: 150mm;
  margin-bottom: 7mm;
}
.cat-cover-sub {
  font-size: 11pt;
  color: #dbe6f5;
  max-width: 140mm;
  margin-bottom: 12mm;
}
.cat-cover-meta {
  display: flex;
  gap: 24px;
}
.cat-cover-meta > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.cat-meta-label {
  font-size: 8pt;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #9db6d6;
}
.cat-meta-value {
  font-size: 9.5pt;
  font-weight: 600;
  color: #fff;
}
.cat-cover-bottom {
  padding: 8mm 16mm 10mm 16mm;
  border-top: 3px solid var(--cat-solar);
}
.cat-cover-company {
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 9pt;
  color: #dbe6f5;
}
.cat-cover-company strong {
  font-size: 10.5pt;
  color: #fff;
  margin-bottom: 2px;
}
.cat-cover-legal {
  margin-top: 4mm;
  display: flex;
  gap: 18px;
  font-size: 8.5pt;
  color: #9db6d6;
}

/* ---------- Header/footer halaman konten ---------- */
.cat-page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 3mm;
  margin-bottom: 6mm;
  border-bottom: 2px solid var(--cat-solar);
}
.cat-brand {
  display: flex;
  align-items: center;
  gap: 8px;
}
.cat-brand .cat-brand-mark {
  width: 24px;
  height: 24px;
  font-size: 13px;
  border-radius: 6px;
}
.cat-brand-name {
  font-size: 10.5pt;
  font-weight: 800;
  letter-spacing: 1.2px;
  color: var(--cat-navy);
}
.cat-brand-sub {
  font-size: 7pt;
  letter-spacing: 2px;
  color: var(--cat-muted);
  font-weight: 600;
}
.cat-page-footer {
  position: absolute;
  bottom: 8mm;
  left: 14mm;
  right: 14mm;
  display: flex;
  justify-content: space-between;
  font-size: 7.5pt;
  color: var(--cat-muted);
  border-top: 1px solid var(--cat-line);
  padding-top: 2mm;
}

/* ---------- Judul seksi ---------- */
.cat-section-head {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  margin-bottom: 5mm;
}
.cat-section-no {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: var(--cat-navy);
  color: var(--cat-solar-2);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 11pt;
}
.cat-section-title {
  font-size: 14pt;
  font-weight: 800;
  color: var(--cat-navy);
  line-height: 1.25;
}
.cat-section-sub {
  font-size: 9.5pt;
  color: var(--cat-muted);
  margin-top: 1mm;
}

/* ---------- Tabel ---------- */
.cat-group-title {
  font-size: 11pt;
  font-weight: 700;
  color: var(--cat-navy);
  margin: 5mm 0 2.5mm 0;
  padding-left: 8px;
  border-left: 4px solid var(--cat-solar);
}
.cat-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 9pt;
}
.cat-table th {
  background: var(--cat-navy);
  color: #fff;
  text-align: left;
  padding: 6px 8px;
  font-size: 8.5pt;
  letter-spacing: 0.4px;
  white-space: nowrap;
}
.cat-table td {
  padding: 6px 8px;
  border-bottom: 1px solid var(--cat-line);
  vertical-align: top;
}
.cat-table tr.cat-popular td {
  background: #fffaf0;
}
.cat-pkg-name {
  font-weight: 700;
  color: var(--cat-navy);
}
.cat-pkg-desc {
  font-size: 8pt;
  color: var(--cat-muted);
  margin-top: 1px;
  max-width: 62mm;
}
.cat-pkg-sub {
  font-size: 7.5pt;
  color: var(--cat-muted);
  margin-top: 1px;
}
.cat-td-spec {
  color: var(--cat-ink);
}
.cat-td-price {
  font-weight: 800;
  color: var(--cat-navy);
  white-space: nowrap;
}
.cat-td-strong {
  font-weight: 700;
  color: var(--cat-navy);
}
.cat-table-compact td,
.cat-table-compact th {
  padding: 4px 6px;
  font-size: 8.5pt;
}

/* ---------- Kartu / kolom ---------- */
.cat-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5mm;
}
.cat-card {
  background: var(--cat-bg-soft);
  border: 1px solid var(--cat-line);
  border-radius: 8px;
  padding: 5mm;
}
.cat-card h4 {
  font-size: 10.5pt;
  color: var(--cat-navy);
  margin-bottom: 2mm;
}
.cat-card h4 + h4,
.cat-card p + h4 {
  margin-top: 4mm;
}
.cat-card p {
  font-size: 9pt;
  color: var(--cat-ink);
  margin-bottom: 2mm;
}

/* ---------- Grid solusi ---------- */
.cat-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4mm;
}
.cat-solution {
  border: 1px solid var(--cat-line);
  border-radius: 8px;
  padding: 4mm;
  background: #fff;
}
.cat-solution-ico {
  font-size: 16pt;
  margin-bottom: 2mm;
}
.cat-solution h4 {
  font-size: 10pt;
  color: var(--cat-navy);
  margin-bottom: 1.5mm;
}
.cat-solution p {
  font-size: 8.5pt;
  color: var(--cat-muted);
}

/* ---------- Proses ---------- */
.cat-process {
  margin: 2mm 0 0 5mm;
  display: flex;
  flex-direction: column;
  gap: 2.5mm;
}
.cat-process li {
  font-size: 9.5pt;
  color: var(--cat-ink);
  padding-left: 2mm;
}

/* ---------- FAQ ---------- */
.cat-faq {
  display: flex;
  flex-direction: column;
  gap: 3mm;
}
.cat-faq-item {
  border-left: 3px solid var(--cat-solar);
  padding: 2mm 4mm;
  background: var(--cat-bg-soft);
  border-radius: 0 6px 6px 0;
}
.cat-faq-item h5 {
  font-size: 9.5pt;
  color: var(--cat-navy);
  margin-bottom: 1mm;
}
.cat-faq-item p {
  font-size: 8.5pt;
  color: var(--cat-ink);
}

/* ---------- Kontak ---------- */
.cat-contact {
  margin-top: 2mm;
}
.cat-contact-card {
  background: linear-gradient(135deg, var(--cat-navy) 0%, var(--cat-navy-2) 100%);
  color: #fff;
  border-radius: 10px;
  padding: 7mm 8mm;
  display: flex;
  flex-direction: column;
  gap: 2mm;
}
.cat-contact-brand {
  font-size: 13pt;
  font-weight: 800;
  letter-spacing: 1.2px;
}
.cat-contact-company {
  font-size: 10.5pt;
  font-weight: 700;
  color: var(--cat-solar-2);
}
.cat-contact-lines {
  display: flex;
  flex-direction: column;
  gap: 1.5mm;
  font-size: 9pt;
  color: #dbe6f5;
}
.cat-contact-legal {
  margin-top: 2mm;
  font-size: 8pt;
  color: #9db6d6;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  padding-top: 2mm;
}

/* ---------- Catatan ---------- */
.cat-note {
  font-size: 7.5pt;
  color: var(--cat-muted);
  margin-top: 3mm;
}
.cat-note-wide {
  max-width: 100%;
}

/* ---------- Responsif preview di layar kecil (mobile) ----------
   Preview men-skala dokumen A4 agar muat viewport ponsel; tabel
   di dalam halaman bisa discroll horizontal per kontainernya. */
@media screen and (max-width: 900px) {
  .cat-page {
    width: 100%;
    min-width: 0;
    padding: 8mm 5mm 14mm 5mm;
  }
  /* Skala dokumen: font relative agar proporsional */
  .cat-doc {
    font-size: 9.5pt;
  }
  .cat-cols,
  .cat-grid-3 {
    grid-template-columns: 1fr;
  }
  .cat-table {
    display: block;
    overflow-x: auto;
    max-width: 100%;
    -webkit-overflow-scrolling: touch;
  }
  .cat-cover-band {
    padding: 14mm 8mm 8mm 8mm;
  }
  .cat-cover-title {
    font-size: 20pt;
  }
  .cat-cover-meta {
    flex-direction: column;
    gap: 10px;
  }
  .cat-section-title {
    font-size: 12pt;
  }
  .cat-pkg-desc {
    max-width: none;
  }
}

/* ---------- Pemenggalan halaman (PDF & print) ---------- */
.avoid-break {
  break-inside: avoid;
  page-break-inside: avoid;
}
.page-break {
  break-before: page;
  page-break-before: always;
}

/* ---------- Layar preview (non-print): skala + scroll ---------- */
@media screen {
  body {
    background: #e8edf4;
    padding: 24px 0;
  }
  .cat-page {
    box-shadow: 0 4px 24px rgba(11, 36, 71, 0.14);
    border-radius: 4px;
    margin-bottom: 24px;
  }
}

/* ---------- Print / PDF (Chromium printToPDF) ---------- */
@page {
  size: A4 portrait;
  margin: 14mm;
}
@media print {
  body {
    background: #fff;
    padding: 0;
  }
  .cat-page {
    box-shadow: none;
    border-radius: 0;
    margin: 0;
    width: auto;
    min-height: auto;
    padding: 0;
    page-break-after: always;
  }
  .cat-page:last-child {
    page-break-after: auto;
  }
  .cat-page-footer {
    position: static;
    margin-top: 8mm;
  }
  .no-print {
    display: none !important;
  }
}

`;
