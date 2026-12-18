/* ============================================================
   CATALOG DOCUMENT — template katalog JMSE (preview HTML & PDF)
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   SATU template untuk dua jalur (brief §3C):
     1. Halaman preview /katalog  — dirender sebagai React statis.
     2. PDF /api/catalog/pdf      — HTML string yang sama dicetak
        Chromium (print media A4, @page margin 0).

   DESAIN: mengikuti Katalog Perusahaan & Produk 2026 (referensi
   cetak) — cover foto full-bleed dengan overlay navy, running
   head + folio emas, hairline, feature grid angka Barlow, tabel
   header navy + zebra, callout panel aksen emas, foto berband
   caption, diagram aliran energi, QR code.

   Render murni statis: tanpa useState/useEffect/hydration —
   komponen ini HARUS bisa dirender ke markup string di server.
   Semua harga tetap dari `data` (snapshot TERVERIFIKASI — tidak
   pernah default/stale, dijamin oleh catalog-data.ts).
   ============================================================ */

import type { CatalogData, CatalogPackage, CatalogServiceItem } from "@/lib/server/catalog-data";
import { catalogDesignParams } from "@/lib/server/catalog-data";
import { BATTERY_UNIT_KWH } from "@/lib/pricing";
import type { CatalogImages } from "@/components/catalog/catalog-assets";
import { CatIcon, CatQr, SystemDiagram } from "@/components/catalog/catalog-assets";
import { installationSteps } from "@/lib/process";
import { caseStudies } from "@/content/caseStudies";
import { rentalPackages } from "@/lib/rentalPackages";

/** "4,8" — kapasitas unit baterai (kWh) format koma Indonesia. */
const BATTERY_UNIT_KWH_LABEL = String(BATTERY_UNIT_KWH).replace(".", ",");

/** Nomor halaman tiap seksi — sinkron dengan urutan <section> di bawah. */
const PAGE = {
  identitas: 2,
  isi: 3,
  profil: 4,
  solusi: 5,
  caraKerja: 6,
  paket: 7,
  pump: 8,
  pjuts: 9,
  addon: 10,
  proses: 11,
  kasus: 12,
  kasusSawit: 13,
  garansi: 14,
  kontak: 15,
} as const;

const FOOTER_LEFT = "JAMBI SOLAR PANEL  ·  KATALOG PRODUK & LAYANAN 2026";

/** Tanggal pendek Asia/Jakarta (untuk cover & footer). */
function shortDate(data: CatalogData): string {
  const d = new Date(data.sourceFetchedAt);
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(d);
}

/* ---------- Furniture halaman ---------- */

function PageHead({ chapter, section }: { chapter: string; section: string }) {
  return (
    <div className="cat-page-head">
      <span className="cat-head-chapter">{chapter}</span>
      <span className="cat-head-section">{section}</span>
    </div>
  );
}

function PageFoot({ no }: { no: number }) {
  return (
    <footer className="cat-page-foot">
      <div className="cat-foot-rule" />
      <div className="cat-foot-row">
        <span className="cat-foot-left">{FOOTER_LEFT}</span>
        <span className="cat-folio">{String(no).padStart(2, "0")}</span>
      </div>
    </footer>
  );
}

function SectionHead({
  eyebrow,
  title,
  lead,
}: {
  eyebrow: string;
  title: string;
  lead?: string;
}) {
  return (
    <div className="avoid-break">
      <div className="cat-eyebrow">{eyebrow}</div>
      <h1 className="cat-h1">{title}</h1>
      {lead ? <p className="cat-lead">{lead}</p> : null}
    </div>
  );
}

/**
 * Foto katalog — TANPA CROP (permintaan owner 2026-12: foto dokumentasi
 * proyek riil harus tampil utuh). Kotak foto mengikuti rasio asli
 * gambar: lebar dikendalikan pemanggil, tinggi otomatis. `maxHeight`
 * hanya pagar pengaman utk rasio ekstrem — object-fit: contain
 * menjamin tidak ada bagian foto yang terpotong. Caption dirender
 * SEBAGAI STRIP DI BAWAH foto (bukan overlay) agar tidak menimpa
 * stempel GPS/tanggal bawaan foto dokumentasi.
 */
function Photo({
  src,
  alt,
  width,
  maxHeight,
  caption,
}: {
  src: string;
  alt: string;
  width: string;
  maxHeight?: string;
  caption?: string;
}) {
  return (
    <figure className="cat-photo avoid-break" style={{ width }}>
      <img src={src} alt={alt} style={maxHeight ? { maxHeight } : undefined} />
      {caption ? <figcaption className="cat-photo-cap-under">{caption}</figcaption> : null}
    </figure>
  );
}

/* ---------- Tabel paket PLTS ---------- */

function PackageRow({ p }: { p: CatalogPackage }) {
  return (
    <tr>
      <td>
        <div className="cat-pkg-name">
          {p.name}
          {p.popular ? <span className="cat-badge">Terpopuler</span> : null}
        </div>
      </td>
      <td className="cat-td-nowrap">
        {p.panelCount} × {p.panelWattage} Wp
        <div className="cat-pkg-sub">
          {p.kWp.toFixed(2).replace(".", ",")} kWp · {p.phase}
        </div>
      </td>
      <td>{p.inverter}</td>
      <td className="cat-td-nowrap">± {p.dailyProductionKwh.toFixed(1).replace(".", ",")} kWh/hari</td>
      <td className="cat-td-price">{p.priceFormatted}</td>
    </tr>
  );
}

function PackageTable({
  items,
  label,
}: {
  items: CatalogPackage[];
  label: string;
}) {
  return (
    <div className="cat-table-wrap">
      <div className="cat-group-title">{label}</div>
      <table className="cat-table">
        <thead>
          <tr>
            <th style={{ width: "27%" }}>Paket</th>
            <th style={{ width: "22%" }}>Panel</th>
            <th style={{ width: "20%" }}>Inverter</th>
            <th style={{ width: "13%" }}>Est. Produksi*</th>
            <th style={{ width: "18%" }}>Harga (instalasi termasuk)</th>
          </tr>
        </thead>
        <tbody>
          {items.map((p) => (
            <PackageRow key={p.pkgKey} p={p} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ServiceTable({
  items,
  label,
  columns,
}: {
  items: CatalogServiceItem[];
  label: string;
  columns: string[];
}) {
  return (
    <div className="cat-table-wrap">
      <div className="cat-group-title">{label}</div>
      <table className="cat-table cat-table-tight">
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th key={c} style={i === 0 ? { width: "58%" } : undefined}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((s) => (
            <tr key={s.pkgKey}>
              <td>
                <div className="cat-pkg-name">{s.name}</div>
                <div className="cat-pkg-desc">{s.spec}</div>
              </td>
              <td>{s.unit}</td>
              <td className="cat-td-price">{s.priceFormatted}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------- Dokumen lengkap ---------- */

export function CatalogDocument({
  data,
  images,
}: {
  data: CatalogData;
  images: CatalogImages;
}) {
  const c = data.company;
  const dp = catalogDesignParams();
  const dateLabel = shortDate(data);

  const rumah = data.packages.filter((p) => p.segment === "Rumah Tangga");
  const bisnis = data.packages.filter((p) => p.segment === "Bisnis & UMKM");
  const industri = data.packages.filter((p) => p.segment === "Industri");
  const pump = data.services.filter((s) => s.category === "Solar Water Pump");
  const pjuts = data.services.filter((s) => s.category.startsWith("PJUTS"));
  const iot = data.services.filter((s) => s.category === "Smart Energy & IoT");
  const ev = data.services.filter((s) => s.category === "EV Charging");
  const rental = rentalPackages.filter((p) => p.active);
  const villa = caseStudies[0];
  const sawit = caseStudies[1];

  const areas = [
    "Jambi",
    "Riau",
    "Sumatera Selatan",
    "Sumatera Barat",
    "Lampung",
    "Kep. Bangka Belitung",
    "Jakarta",
    "Jawa Barat",
  ];

  const toc: Array<[string, string, string, number]> = [
    ["01", "Profil perusahaan", "Profil, legalitas, dan wilayah layanan", PAGE.profil],
    ["02", "Solusi & layanan", "Sembilan kategori solusi energi surya", PAGE.solusi],
    ["03", "Cara kerja sistem", "Topologi on-grid, hybrid, dan off-grid", PAGE.caraKerja],
    ["04", "Paket PLTS — daftar harga", "Harga paket per segmen (data terbaru)", PAGE.paket],
    ["05", "Solar water pump", "Pompa air tenaga surya untuk irigasi", PAGE.pump],
    ["06", "PJUTS, Smart IoT & EV", "Penerangan jalan, CCTV, pengisian kendaraan listrik", PAGE.pjuts],
    ["07", "Add-on & Sewa PLTS", "Baterai, carport, monitoring, dan sewa bulanan", PAGE.addon],
    ["08", "Proses kerja", "Dari survei sampai purnajual", PAGE.proses],
    ["09", "Studi kasus", "Contoh sistem beserta sumber datanya", PAGE.kasus],
    ["10", "Garansi & FAQ", "Garansi tertulis dan pertanyaan umum", PAGE.garansi],
  ];

  return (
    <div className="cat-doc">
      {/* ============ HALAMAN 1 — COVER (full-bleed) ============ */}
      <section className="cat-page cat-cover">
        <div className="cat-cover-bg">
          <img src={images.hero} alt="Dokumentasi instalasi PLTS atap industri — sampul katalog Jambi Solar Panel" />
        </div>
        <div className="cat-cover-overlay" />
        {/* Band bawah opak — menutup penuh stempel GPS/tanggal bawaan
            foto dokumentasi (bawah ±15% frame) tanpa memotong foto. */}
        <div className="cat-cover-solidbottom" />
        <div className="cat-cover-inner">
          <div className="cat-cover-brandrow">
            <img src={images.logo} alt="Logo Jambi Solar Panel" />
            <div>
              <div className="cat-cover-brand-name">{c.brand}</div>
              <div className="cat-cover-brand-sub">by {c.legalName}</div>
            </div>
            <div className="cat-cover-corner" style={{ marginLeft: "auto" }}>
              COMPANY PROFILE
              <br />
              &amp; PRODUCT CATALOGUE
            </div>
          </div>

          <div className="cat-cover-goldrule" />
          <h1 className="cat-display">
            Smart Energy,
            <br />
            Better Future.
          </h1>
          <p className="cat-cover-sub">
            Katalog produk dan layanan energi surya — PLTS rumah tangga, bisnis &amp;
            industri, solar water pump, PJUTS, EV charging, smart IoT, dan sewa PLTS.
            Harga pada dokumen ini diambil langsung dari sistem harga pusat kami pada
            saat dokumen dibuat ({dateLabel}).
          </p>

          <div className="cat-cover-info">
            <div className="cat-cover-col">
              <div className="cat-cover-col-label">EDISI</div>
              <div className="cat-cover-col-value">2026</div>
            </div>
            <div className="cat-cover-col">
              <div className="cat-cover-col-label">DATA HARGA</div>
              <div className="cat-cover-col-value">{dateLabel}</div>
            </div>
            <div className="cat-cover-col">
              <div className="cat-cover-col-label">WHATSAPP</div>
              <div className="cat-cover-col-value">{c.phone}</div>
            </div>
            <div className="cat-cover-col">
              <div className="cat-cover-col-label">WEBSITE</div>
              <div className="cat-cover-col-value">jambisolarpanel.vercel.app</div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ HALAMAN 2 — IDENTITAS ============ */}
      <section className="cat-page">
        <PageHead chapter="IDENTITAS" section="TENTANG KATALOG" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">IDENTITAS PERUSAHAAN</div>
          <h1 className="cat-h1">Satu merek, satu tanggung jawab.</h1>
          <p className="cat-lead">
            Katalog ini disusun sebagai dokumen kerja dan referensi komersial.
            Seluruh angka estimasi disertai asumsi yang dapat Anda periksa, dan
            seluruh harga bersifat “mulai dari” sampai survei lokasi selesai.
          </p>

          <div className="cat-cols" style={{ marginTop: "5mm", marginBottom: "3mm" }}>
            <div>
              <div className="cat-fact-label">Perusahaan</div>
              <div className="cat-fact-text">
                {c.legalName} — badan hukum PT berdiri sejak 25 Juni 2025 (SK
                Kemenkumham AHU-031895.AH.01.30.Tahun 2025) dengan NIB {c.nib}.
              </div>
              <div className="cat-fact-label" style={{ marginTop: "5mm" }}>Merek</div>
              <div className="cat-fact-text">
                {c.brand} — Smart Energy Solution Provider berbasis di Muaro Jambi.
              </div>
              <div className="cat-fact-label" style={{ marginTop: "5mm" }}>Bidang usaha</div>
              <div className="cat-fact-text">
                Instalasi PLTS, solar water pump, PJUTS, EV charging, smart
                monitoring, maintenance, dan pengadaan energi terbarukan.
              </div>
            </div>
            <div>
              <div className="cat-fact-label">Kontak</div>
              <div className="cat-fact-text">
                {c.phone} (WhatsApp) · {c.website.replace("https://", "")}
              </div>
              <div className="cat-fact-label" style={{ marginTop: "5mm" }}>Alamat</div>
              <div className="cat-fact-text">
                Tangkit Baru Residence Blok D15, Jl. H. Saing, Desa Tangkit Baru,
                Kec. Sungai Gelam, Kab. Muaro Jambi, Jambi 36373.
              </div>
              <div className="cat-fact-label" style={{ marginTop: "5mm" }}>Jam operasional</div>
              <div className="cat-fact-text">Senin – Sabtu, 08.00 – 17.00 WIB.</div>
            </div>
          </div>

          <hr className="cat-rule" />

          <div className="cat-h2">Tentang edisi ini</div>
          <div className="cat-cols">
            <div className="cat-fact-text">
              Edisi 2026. Seluruh harga pada dokumen ini diambil langsung dari
              sistem harga pusat kami (Google Sheets) pada {dateLabel} — bukan
              file statis — dan dapat berubah mengikuti kondisi pasar.
            </div>
            <div className="cat-fact-text">
              Bila ada informasi yang belum dapat kami pertanggungjawabkan —
              misalnya kapasitas total terpasang atau jumlah pelanggan — kami
              tidak mencantumkannya. Versi terbaru selalu tersedia di situs kami.
            </div>
          </div>

          <div className="cat-callout">
            <div className="cat-callout-title">Catatan tentang angka</div>
            <div className="cat-callout-text">
              Produksi listrik, penghematan, dan hasil pada katalog ini adalah
              estimasi/perhitungan desain — bukan hasil pengukuran proyek Anda.
              Hasil aktual bergantung pada profil beban, arah &amp; kemiringan
              atap, shading, dan cuaca di lokasi. Asumsi parameter terbuka ada
              di halaman {String(PAGE.caraKerja).padStart(2, "0")}.
            </div>
          </div>
        </div>
        <PageFoot no={PAGE.identitas} />
      </section>

      {/* ============ HALAMAN 3 — DAFTAR ISI ============ */}
      <section className="cat-page">
        <PageHead chapter="NAVIGASI" section="DAFTAR ISI" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">DAFTAR ISI</div>
          <h1 className="cat-h1">Isi katalog</h1>
          <hr className="cat-rule" style={{ marginTop: "1mm", marginBottom: "1mm" }} />
          {toc.map(([no, title, sub, page]) => (
            <div className="cat-toc-row" key={no}>
              <span className="cat-toc-no">{no}</span>
              <span className="cat-toc-main">
                <span className="cat-toc-title">{title}</span>
                <div className="cat-toc-sub">{sub}</div>
              </span>
              <span className="cat-toc-dots" />
              <span className="cat-toc-page">{String(page).padStart(2, "0")}</span>
            </div>
          ))}

          <div className="cat-callout" style={{ marginTop: "6mm" }}>
            <div className="cat-callout-title">Cara membaca katalog ini</div>
            <div className="cat-callout-text">
              Bab 01–03 menjelaskan siapa kami, apa yang kami kerjakan, dan
              bagaimana sistem bekerja. Bab 04–07 memuat produk, paket, dan
              harga — diambil langsung dari sistem harga pusat kami. Bab 08–10
              memuat proses kerja, studi kasus beserta sumber datanya, garansi,
              dan pertanyaan umum. Kontak berada di sampul belakang.
            </div>
          </div>
        </div>
        <PageFoot no={PAGE.isi} />
      </section>

      {/* ============ HALAMAN 3 — PROFIL ============ */}
      <section className="cat-page">
        <PageHead chapter="01 — PROFIL PERUSAHAAN" section="PROFIL" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">PROFIL PERUSAHAAN</div>
          <h1 className="cat-h1">Mitra energi dari Muaro Jambi</h1>
          <p className="cat-lead">
            Kami bukan penjual panel. Kami merancang, memasang, dan merawat
            sistem energi surya dengan pihak yang sama sejak hari pertama —
            itulah yang membuat garansi tertulis kami bermakna.
          </p>

          <div style={{ display: "flex", gap: "7mm", marginTop: "2mm" }}>
            <div style={{ flex: "none", width: "46mm" }}>
              <Photo
                src={images.owner}
                alt="Pemilik PT. Jaya Mandiri Smart Energy"
                width="46mm"
                caption="Pemilik perusahaan — PT. Jaya Mandiri Smart Energy"
              />
            </div>
            <div style={{ flex: 1 }}>
              <p>
                {c.legalName} adalah penyedia jasa instalasi panel surya dan
                sistem PLTS berbasis di Kabupaten Muaro Jambi, melayani Jambi,
                Sumatera, dan Jawa Bagian Barat. Setiap sistem dirancang oleh
                insinyur berdasarkan survei lokasi dan profil beban pelanggan —
                bukan paket template yang dipaksakan ke semua lokasi.
              </p>
              <p>
                Kami mengerjakan secara menyeluruh: survei, desain, pengadaan,
                instalasi, commissioning, hingga maintenance. Informasi yang
                belum dapat kami pertanggungjawabkan tidak kami cantumkan.
              </p>
            </div>
          </div>

          <div className="cat-stat-strip avoid-break" style={{ marginTop: "2.5mm", marginBottom: "2.5mm" }}>
            <div className="cat-stat">
              <div className="cat-stat-val">8</div>
              <div className="cat-stat-label">Wilayah layanan resmi</div>
            </div>
            <div className="cat-stat">
              <div className="cat-stat-val">25 th</div>
              <div className="cat-stat-label">Garansi performa panel surya</div>
            </div>
            <div className="cat-stat">
              <div className="cat-stat-val">
                {String(dp.kwhPerKwpDay).replace(".", ",")} kWh
              </div>
              <div className="cat-stat-label">Estimasi desain / hari / kWp</div>
            </div>
            <div className="cat-stat">
              <div className="cat-stat-val">2025</div>
              <div className="cat-stat-label">Badan hukum PT sejak 25 Juni</div>
            </div>
          </div>

          <div className="cat-table-wrap avoid-break">
            <div className="cat-group-title">Legalitas perusahaan</div>
            <table className="cat-table cat-table-tight">
              <tbody>
                <tr>
                  <td style={{ width: "42%" }}>NIB (OSS RBA)</td>
                  <td className="cat-td-strong">{c.nib}</td>
                </tr>
                <tr>
                  <td>NPWP Badan</td>
                  <td className="cat-td-strong">{c.npwp}</td>
                </tr>
                <tr>
                  <td>SK Kemenkumham</td>
                  <td className="cat-td-strong">AHU-031895.AH.01.30.Tahun 2025</td>
                </tr>
                <tr>
                  <td>Sertifikat Standar KBLI</td>
                  <td className="cat-td-strong">41011 · 43213 · 62024 · 43211 · 61200 (10 KBLI)</td>
                </tr>
                <tr>
                  <td>Komitmen lingkungan</td>
                  <td className="cat-td-strong">SPPL · Pernyataan K3L · Pernyataan Tata Ruang</td>
                </tr>
              </tbody>
            </table>
            <div className="cat-note" style={{ marginTop: "1.5mm" }}>
              Dokumen asli dapat diperiksa saat kunjungan ke kantor atau diminta
              sebagai kelengkapan dokumen tender/pengadaan.
            </div>
          </div>

          <div className="cat-fact-label" style={{ marginTop: "3.5mm" }}>
            Wilayah operasional
          </div>
          <div className="cat-chips">
            {areas.map((a) => (
              <span className="cat-chip" key={a}>
                {a}
              </span>
            ))}
          </div>
          <div className="cat-note" style={{ marginTop: "1.5mm" }}>
            Untuk lokasi di luar delapan wilayah ini, kelayakan pengerjaan
            dikonsultasikan lebih dulu.
          </div>

          <hr className="cat-rule" />
          <div className="cat-h2" style={{ marginTop: 0 }}>Nilai dan komitmen</div>
          <div className="cat-features cols-2">
            {[
              ["shield", "Legalitas resmi", "Badan hukum PT lengkap — dokumen asli dapat diperiksa."],
              ["users", "Owner supervised", "Setiap proyek diawasi langsung oleh pemilik."],
              ["drafting", "Desain oleh insinyur", "Dihitung dari survei lokasi & audit beban nyata."],
              ["doc", "Garansi tertulis", "Komponen & pekerjaan terdokumentasi dalam perjanjian."],
            ].map(([icon, title, text], i) => (
              <div className="cat-feature" key={title}>
                <div className="cat-feature-top">
                  <span className="cat-feature-no">{String(i + 1).padStart(2, "0")}</span>
                  <span className="cat-feature-icon">
                    <CatIcon name={icon} size={17} />
                  </span>
                </div>
                <div className="cat-feature-title">{title}</div>
                <div className="cat-feature-text">{text}</div>
              </div>
            ))}
          </div>
        </div>
        <PageFoot no={PAGE.profil} />
      </section>

      {/* ============ HALAMAN 4 — SOLUSI & LAYANAN ============ */}
      <section className="cat-page">
        <PageHead chapter="02 — SOLUSI & LAYANAN" section="RINGKASAN" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">RINGKASAN SOLUSI</div>
          <h1 className="cat-h1">Sembilan kategori solusi energi</h1>
          <p className="cat-lead">
            Satu mitra untuk seluruh kebutuhan energi terbarukan — dari rumah
            tangga hingga industri, dari survei pertama sampai maintenance
            tahun kesepuluh.
          </p>

          <div className="cat-features" style={{ marginTop: "3mm" }}>
            {[
              ["home", "PLTS Rumah Tangga", "Sistem hybrid 1 fase untuk rumah — lampu, kulkas, AC, hingga smart home. Bisa mulai tanpa baterai, ditambah bertahap."],
              ["building", "Bisnis & UMKM", "Toko, ruko, gudang, restoran, hingga minimarket — tagihan listrik operasional jadi terprediksi."],
              ["factory", "Industri 3 Fase", "Pabrik dan fasilitas besar dengan inverter hybrid 3 fase 10–20 kW dan monitoring industrial."],
              ["pump", "Solar Water Pump", "Pompa air tenaga surya untuk irigasi sawit, pertanian, dan peternakan — varian Non-Hybrid (siang) & Hybrid (24 jam)."],
              ["lamp", "PJUTS", "Penerangan jalan umum tenaga surya 30–150 W, tiang all-in-one, tanpa kabel & tagihan listrik."],
              ["camera", "Smart IoT & CCTV", "Monitoring produksi real-time dan CCTV solar tanpa kabel — untuk kebun, tambak, dan fasilitas jauh dari jaringan."],
              ["ev", "EV Charging", "Home charger EV dan paket terintegrasi PLTS + charger untuk kendaraan listrik."],
              ["wrench", "Maintenance", "Paket perawatan rutin, audit tahunan, dan penanganan darurat untuk sistem PLTS baru maupun existing."],
              ["doc", "Sewa PLTS", "Solar as a Service — pembayaran bulanan tanpa investasi di depan, termasuk maintenance selama kontrak."],
            ].map(([icon, title, text], i) => (
              <div className="cat-feature" key={title}>
                <div className="cat-feature-top">
                  <span className="cat-feature-no">{String(i + 1).padStart(2, "0")}</span>
                  <span className="cat-feature-icon">
                    <CatIcon name={icon} size={17} />
                  </span>
                </div>
                <div className="cat-feature-title">{title}</div>
                <div className="cat-feature-text">{text}</div>
              </div>
            ))}
          </div>

          <div style={{ marginTop: "4mm" }}>
            <div className="cat-fact-label">Dokumentasi proyek terpasang</div>
            <div className="cat-doc-strip">
              <Photo
                src={images.residential}
                alt="Dokumentasi pemasangan panel surya pada atap hunian di Pasar Jambi, Kota Jambi"
                width="59.8mm"
                caption="Pemasangan PLTS atap hunian — Ps. Jambi, Kota Jambi."
              />
              <Photo
                src={images.plantation}
                alt="Dokumentasi instalasi PLTS ground-mount di lahan perkebunan Tebu Ilir, Kabupaten Tebo"
                width="106.2mm"
                caption="PLTS ground-mount — Tebu Ilir, Kab. Tebo."
              />
            </div>
          </div>
        </div>
        <PageFoot no={PAGE.solusi} />
      </section>

      {/* ============ HALAMAN 5 — CARA KERJA SISTEM ============ */}
      <section className="cat-page">
        <PageHead chapter="03 — CARA KERJA SISTEM" section="TOPOLOGI" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">CARA KERJA SISTEM</div>
          <h1 className="cat-h1">On-grid, hybrid, dan off-grid</h1>
          <p className="cat-lead">
            Tiga konfigurasi dasar sistem PLTS. Topologi yang tepat ditentukan
            dari profil beban, ketersediaan jaringan PLN, dan kebutuhan
            cadangan listrik Anda — dinilai saat survei.
          </p>

          <div className="cat-cols-3" style={{ marginTop: "4mm" }}>
            {(
              [
                [
                  "on-grid",
                  "On-Grid",
                  "Terhubung langsung ke jaringan PLN tanpa baterai. Produksi surya dipakai beban siang hari; kelebihan dapat diekspor ke PLN sesuai ketentuan yang berlaku. Saat PLN padam sistem berhenti demi keselamatan.",
                ],
                [
                  "hybrid",
                  "Hybrid",
                  "Terhubung ke PLN dan dilengkapi baterai. Surya melayani beban siang, kelebihan mengisi baterai; saat PLN padam beban otomatis beralih ke baterai. Konfigurasi paling umum untuk rumah dan bisnis.",
                ],
                [
                  "off-grid",
                  "Off-Grid",
                  "Sepenuhnya mandiri tanpa koneksi PLN. Panel mengisi bank baterai yang dirancang untuk otonomi minimal satu hari. Cocok untuk kebun, pondok, dan lokasi terpencil.",
                ],
              ] as const
            ).map(([kind, title, text]) => (
              <div key={kind}>
                <div className="cat-diagram">
                  <div className="cat-diagram-title">
                    {kind === "on-grid" ? "TOPOLOGI ON-GRID" : kind === "hybrid" ? "TOPOLOGI HYBRID" : "TOPOLOGI OFF-GRID"}
                  </div>
                  <SystemDiagram kind={kind} />
                </div>
                <div className="cat-h3" style={{ marginTop: "2.5mm" }}>{title}</div>
                <div className="cat-feature-text">{text}</div>
              </div>
            ))}
          </div>

          <div className="cat-table-wrap avoid-break" style={{ marginTop: "3mm" }}>
            <div className="cat-group-title">Kapan memilih topologi yang mana?</div>
            <table className="cat-table">
              <thead>
                <tr>
                  <th style={{ width: "58%" }}>Kondisi lokasi &amp; target Anda</th>
                  <th>Topologi yang cocok</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    Tagihan besar dengan beban dominan siang hari; area terjangkau
                    PLN; tanpa kebutuhan cadangan saat padam.
                  </td>
                  <td className="cat-td-strong">On-Grid — investasi paling rendah</td>
                </tr>
                <tr>
                  <td>
                    Ingin memangkas tagihan sekaligus punya cadangan saat PLN
                    padam; beban malam cukup besar.
                  </td>
                  <td className="cat-td-strong">Hybrid — paling umum rumah &amp; bisnis</td>
                </tr>
                <tr>
                  <td>
                    Lokasi tidak terjangkau jaringan PLN — kebun, pondok, pos
                    keamanan, area rural; siap mengelola bank baterai.
                  </td>
                  <td className="cat-td-strong">Off-Grid — listrik mandiri penuh</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="cat-callout">
            <div className="cat-callout-title">Parameter desain internal</div>
            <div className="cat-callout-text">
              Estimasi produksi memakai PSH (peak sun hour) Jambi{" "}
              {String(dp.psh).replace(".", ",")} jam/hari × efisiensi sistem{" "}
              {Math.round(dp.efficiency * 100)}% ≈{" "}
              {String(dp.kwhPerKwpDay).replace(".", ",")} kWh/hari/kWp. Angka ini
              adalah parameter perhitungan desain — bukan janji hasil; produksi
              riil bergantung pada arah & kemiringan atap, shading, dan cuaca.
              Simulasi spesifik properti Anda tersedia gratis lewat kalkulator
              di situs kami atau survei lokasi.
            </div>
          </div>
        </div>
        <PageFoot no={PAGE.caraKerja} />
      </section>

      {/* ============ HALAMAN 6 — PAKET PLTS & HARGA ============ */}
      <section className="cat-page">
        <PageHead chapter="04 — PAKET PLTS" section="DAFTAR HARGA" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">KATALOG PRODUK</div>
          <h1 className="cat-h1">Paket instalasi PLTS — daftar harga</h1>
          <p className="cat-small">
            Harga terbaru per {dateLabel} — diambil langsung dari sistem harga
            pusat kami. Semua harga sudah termasuk PPN, survei, instalasi, dan
            commissioning, namun <strong>belum termasuk add-on baterai
            penyimpanan {BATTERY_UNIT_KWH_LABEL} kWh</strong> (opsional — daftar
            harga add-on di halaman {String(PAGE.addon).padStart(2, "0")}).
            Kapasitas paket = jumlah panel × wattase panel saat katalog
            dibuat.
          </p>

          {rumah.length > 0 ? <PackageTable items={rumah} label="Rumah Tangga (1 Fase)" /> : null}
          {bisnis.length > 0 ? <PackageTable items={bisnis} label="Bisnis & UMKM (1 Fase)" /> : null}
          {industri.length > 0 ? <PackageTable items={industri} label="Industri (3 Fase)" /> : null}

          <div className="cat-callout cat-navy-panel">
            <div className="cat-callout-title">Cara membaca kolom estimasi produksi</div>
            <div className="cat-callout-text">
              *Estimasi produksi = kWp × {String(dp.psh).replace(".", ",")} PSH ×{" "}
              {Math.round(dp.efficiency * 100)}% efisiensi ≈{" "}
              {String(dp.kwhPerKwpDay).replace(".", ",")} kWh/hari/kWp — parameter
              desain internal, bukan hasil pengukuran aktual. Harga dapat berubah
              mengikuti kondisi pasar; penawaran final dikunci tertulis setelah
              survei gratis.
            </div>
          </div>
        </div>
        <PageFoot no={PAGE.paket} />
      </section>

      {/* ============ HALAMAN 7 — SOLAR WATER PUMP ============ */}
      <section className="cat-page">
        <PageHead chapter="05 — SOLAR WATER PUMP" section="POMPA AIR" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">SOLAR WATER PUMP</div>
          <h1 className="cat-h1">Pompa air tenaga surya</h1>
          <p className="cat-lead">
            Pompa submersible bodi stainless steel dengan controller MPPT dan
            proteksi dry-run — untuk irigasi sawit, pertanian, dan peternakan.
          </p>

          <div className="cat-table-wrap">
            <table className="cat-table" style={{ marginTop: "2mm" }}>
              <thead>
                <tr>
                  <th>Paket</th>
                  <th>Varian</th>
                  <th>Kapasitas Panel</th>
                  <th>Harga</th>
                </tr>
              </thead>
              <tbody>
                {pump.map((s) => {
                  const cap =
                    s.pkgKey.includes("3hp")
                      ? "6 × 740 Wp (4,44 kWp)"
                      : s.pkgKey.includes("2hp")
                        ? "4 × 740 Wp (2,96 kWp)"
                        : s.pkgKey.includes("1.5hp")
                          ? "3 × 740 Wp (2,22 kWp)"
                          : "2 × 740 Wp (1,48 kWp)";
                  return (
                    <tr key={s.pkgKey}>
                      <td>
                        <div className="cat-pkg-name">{s.name}</div>
                        <div className="cat-pkg-desc">{s.desc}</div>
                      </td>
                      <td>{s.name.includes("Hybrid") ? "Hybrid (24 jam)" : "Non-Hybrid (siang)"}</td>
                      <td>{cap}</td>
                      <td className="cat-td-price">{s.priceFormatted}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="cat-callout">
            <div className="cat-callout-title">Dua varian per kapasitas</div>
            <div className="cat-callout-text">
              Varian <strong>Non-Hybrid</strong> bekerja 100% dari matahari
              (tanpa PLN) — hemat maksimum untuk pemakaian siang. Varian{" "}
              <strong>Hybrid</strong> menambah inverter hybrid solar &amp; PLN
              untuk operasi 24 jam. Garansi pompa 2 tahun.
            </div>
          </div>

          <div className="cat-media-row" style={{ marginTop: "4mm" }}>
            <Photo
              src={images.product}
              alt="Komponen paket solar pump — panel surya, inverter, dan kontroler"
              width="74mm"
              caption="Pompa, panel, dan kontroler — konfigurasi paket solar pump."
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="cat-fact-label">Aplikasi lapangan</div>
              <div className="cat-chips" style={{ marginTop: "1mm" }}>
                {["Irigasi sawit", "Pertanian", "Peternakan", "Kolam & tambak", "Air baku"].map((u) => (
                  <span className="cat-chip" key={u}>{u}</span>
                ))}
              </div>
              <div className="cat-note" style={{ marginTop: "3mm" }}>
                Kapasitas panel tiap paket pompa disesuaikan dengan daya pompa
                dan kebutuhan debit air di lokasi — final ditentukan saat survei.
              </div>
            </div>
          </div>
        </div>
        <PageFoot no={PAGE.pump} />
      </section>

      {/* ============ HALAMAN 8 — PJUTS · IOT · EV ============ */}
      <section className="cat-page">
        <PageHead chapter="06 — PJUTS · IOT · EV" section="LAYANAN PENDUKUNG" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">LAYANAN PENDUKUNG</div>
          <h1 className="cat-h1">PJUTS, Smart IoT &amp; EV Charging</h1>

          <ServiceTable
            items={pjuts}
            label="PJUTS — Penerangan Jalan Umum Tenaga Surya"
            columns={["Paket", "Satuan", "Harga"]}
          />
          <ServiceTable
            items={iot}
            label="Smart Energy & IoT"
            columns={["Paket", "Satuan", "Harga"]}
          />
          <ServiceTable
            items={ev}
            label="EV Charging"
            columns={["Paket", "Satuan", "Harga"]}
          />
        </div>
        <PageFoot no={PAGE.pjuts} />
      </section>

      {/* ============ HALAMAN 9 — ADD-ON & SEWA ============ */}
      <section className="cat-page">
        <PageHead chapter="07 — ADD-ON & SEWA PLTS" section="OPSI PEMBIAYAAN" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">ADD-ON & OPSI PEMBIAYAAN</div>
          <h1 className="cat-h1">Komponen tambahan &amp; sewa bulanan</h1>

          <div className="cat-table-wrap">
            <div className="cat-group-title">Add-on opsional</div>
            <table className="cat-table">
              <thead>
                <tr>
                  <th>Add-On</th>
                  <th>Spesifikasi</th>
                  <th>Harga</th>
                </tr>
              </thead>
              <tbody>
                {data.addOns.map((a) => (
                  <tr key={a.name}>
                    <td className="cat-pkg-name">{a.name}</td>
                    <td>
                      {a.spec}
                      <div className="cat-pkg-sub">{a.note}</div>
                    </td>
                    <td className="cat-td-price">{a.priceFormatted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="cat-h2" style={{ marginTop: "4mm" }}>
            Sewa PLTS — Solar as a Service
          </div>
          <p className="cat-small">
            Listrik tenaga surya tanpa investasi di depan: pembayaran bulanan,
            termasuk maintenance selama kontrak. Harga sewa bulanan mengikuti
            aturan resmi perusahaan: harga paket cash setara ÷ 36, dibulatkan
            ke atas ke kelipatan Rp 50.000. Kontrak minimum 12 bulan; biaya
            instalasi sekali di awal mulai Rp 2 juta (cicil hingga 2 bulan);
            bayar 12 bulan di muka hemat 5%.
          </p>

          <div className="cat-table-wrap">
            <table className="cat-table" style={{ marginTop: "1.5mm" }}>
              <thead>
                <tr>
                  <th>Paket Sewa</th>
                  <th>Kapasitas</th>
                  <th>Baterai</th>
                  <th>Harga / Bulan</th>
                  <th>Cocok untuk</th>
                </tr>
              </thead>
              <tbody>
                {rental.map((r) => (
                  <tr key={r.id}>
                    <td className="cat-pkg-name">{r.name}</td>
                    <td>
                      {r.kWp.toLocaleString("id-ID")} kWp
                    </td>
                    <td>
                      {r.storageKwh.toLocaleString("id-ID").replace(",", ",")} kWh
                    </td>
                    <td className="cat-td-price">Rp {r.monthlyPrice.toLocaleString("id-ID")}</td>
                    <td>{r.targetUser}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="cat-note" style={{ marginTop: "1.5mm" }}>
              Detail lengkap paket sewa (peralatan yang dapat dinyalakan, simulasi
              tagihan, dan perbandingan beli vs sewa) tersedia di{" "}
              {c.website.replace("https://", "")}/sewa-plts.
            </div>
          </div>
        </div>
        <PageFoot no={PAGE.addon} />
      </section>

      {/* ============ HALAMAN 10 — PROSES KERJA ============ */}
      <section className="cat-page">
        <PageHead chapter="08 — PROSES KERJA" section="ALUR PEKERJAAN" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">ALUR PEKERJAAN</div>
          <h1 className="cat-h1">Dari survei sampai purnajual</h1>
          <p className="cat-lead">
            Setiap sistem dirancang dari data lokasi — bukan dari katalog paket
            template. Inilah enam tahap yang dilewati setiap proyek.
          </p>

          <ol className="cat-steps">
            {installationSteps.map((s, i) => (
              <li key={s.name}>
                <span className="cat-step-no">{String(i + 1).padStart(2, "0")}</span>
                <div className="cat-step-body">
                  <div className="cat-step-title">
                    <span className="cat-step-dur">{s.duration}</span>
                    <span
                      className="cat-feature-icon"
                      style={{ display: "inline-flex", verticalAlign: "-2.5pt", marginRight: "1.6mm" }}
                    >
                      <CatIcon name={s.icon} size={14} />
                    </span>
                    {s.name}
                  </div>
                  <div className="cat-step-text">{s.text}</div>
                </div>
              </li>
            ))}
          </ol>

          <div className="cat-stat-strip avoid-break" style={{ marginTop: "4mm", marginBottom: "2.5mm" }}>
            <div className="cat-stat">
              <div className="cat-stat-val">1–3 hari</div>
              <div className="cat-stat-label">Instalasi rumah tangga</div>
            </div>
            <div className="cat-stat">
              <div className="cat-stat-val">1–2 minggu</div>
              <div className="cat-stat-label">Proyek bisnis &amp; industri</div>
            </div>
            <div className="cat-stat">
              <div className="cat-stat-val">2–4 minggu</div>
              <div className="cat-stat-label">Keseluruhan: survei s.d. nyala</div>
            </div>
          </div>

          <div className="cat-callout cat-navy-panel">
            <div className="cat-callout-title">Survei &amp; konsultasi gratis</div>
            <div className="cat-callout-text">
              Survei dan konsultasi awal tidak dipungut biaya dan tanpa kewajiban
              memesan. Hasil survei menjadi dasar kapasitas sistem, estimasi
              produksi, dan penawaran tertulis yang transparan.
            </div>
          </div>
        </div>
        <PageFoot no={PAGE.proses} />
      </section>

      {/* ============ HALAMAN 12 — STUDI KASUS 1/2 (VILLA) ============ */}
      <section className="cat-page">
        <PageHead chapter="09 — STUDI KASUS" section="CONTOH SISTEM · 1 DARI 2" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">STUDI KASUS · 1 DARI 2</div>
          <h1 className="cat-h1">Contoh sistem &amp; hasil terlapor</h1>
          <p className="cat-lead">
            Foto pada bab ini adalah dokumentasi proyek kami — diambil
            langsung di lokasi pemasangan.
          </p>

          <div className="cat-case">
            <div className="cat-case-kicker">
              {villa.segment.toUpperCase()} · {villa.jenisSistem.toUpperCase()}
            </div>
            <div className="cat-case-title">{villa.title}</div>
            <div className="cat-media-row">
              <Photo
                src={images.villa}
                alt={villa.imageAlt}
                width="70mm"
                caption={villa.imageCaption}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="cat-case-result">
                  {villa.hasil.slice(0, 3).map((h) => (
                    <span className="cat-case-chip" key={h.label}>
                      {h.label}: <b>{h.value}</b>
                    </span>
                  ))}
                </div>
                <div className="cat-case-specs">
                  {villa.spesifikasi.slice(0, 3).map((s) => (
                    <span className="cat-case-spec" key={s.label}>
                      <b>{s.label}:</b> {s.value}
                    </span>
                  ))}
                  <span className="cat-case-spec">
                    <b>Produksi:</b> {villa.estimasiProduksiHarian}
                  </span>
                </div>
                {villa.testimoni ? (
                  <div className="cat-case-quote">
                    “{villa.testimoni.quote}”
                    <div className="cat-case-quote-by">
                      {villa.testimoni.nama} — {villa.testimoni.peran}
                    </div>
                  </div>
                ) : null}
                <div className="cat-fact-label" style={{ marginTop: "4mm" }}>Sumber data</div>
                <div className="cat-note">{villa.metodeData[0]}</div>
              </div>
            </div>
          </div>
        </div>
        <PageFoot no={PAGE.kasus} />
      </section>

      {/* ============ HALAMAN 13 — STUDI KASUS 2/2 (KEBUN SAWIT) ============ */}
      <section className="cat-page">
        <PageHead chapter="09 — STUDI KASUS" section="CONTOH SISTEM · 2 DARI 2" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">STUDI KASUS · 2 DARI 2</div>
          <h1 className="cat-h1">Kebun sawit — listrik mandiri 24 jam</h1>
          <p className="cat-lead">
            Lokasi jauh dari jangkauan PLN memaksa desain kemandirian penuh —
            berikut hasil yang dilaporkan pengelola kebun.
          </p>

          <div className="cat-case">
            <div className="cat-case-kicker">
              {sawit.segment.toUpperCase()} · {sawit.jenisSistem.toUpperCase()}
            </div>
            <div className="cat-case-title">{sawit.title}</div>
            <div className="cat-media-row">
              <Photo
                src={images.sawit}
                alt={sawit.imageAlt}
                width="70mm"
                caption={sawit.imageCaption}
              />
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="cat-case-result">
                  {sawit.hasil.slice(0, 3).map((h) => (
                    <span className="cat-case-chip" key={h.label}>
                      {h.label}: <b>{h.value}</b>
                    </span>
                  ))}
                </div>
                <div className="cat-case-specs">
                  {sawit.spesifikasi.slice(0, 3).map((s) => (
                    <span className="cat-case-spec" key={s.label}>
                      <b>{s.label}:</b> {s.value}
                    </span>
                  ))}
                  <span className="cat-case-spec">
                    <b>Produksi:</b> {sawit.estimasiProduksiHarian}
                  </span>
                </div>
                {sawit.testimoni ? (
                  <div className="cat-case-quote">
                    “{sawit.testimoni.quote}”
                    <div className="cat-case-quote-by">
                      {sawit.testimoni.nama} — {sawit.testimoni.peran}
                    </div>
                  </div>
                ) : null}
                <div className="cat-fact-label" style={{ marginTop: "4mm" }}>Sumber data</div>
                <div className="cat-note">{sawit.metodeData[0]}</div>
              </div>
            </div>
          </div>

          <div className="cat-note" style={{ marginTop: "4mm" }}>
            Angka hasil pada studi kasus dilaporkan pemilik/pengelola dari
            tagihan PLN mereka — bukan pembacaan meter oleh tim kami. Studi
            kasus lengkap (termasuk batasan sistem dan metode data): {c.website.replace("https://", "")}/studi-kasus.
          </div>
        </div>
        <PageFoot no={PAGE.kasusSawit} />
      </section>

      {/* ============ HALAMAN 14 — GARANSI & FAQ ============ */}
      <section className="cat-page">
        <PageHead chapter="10 — GARANSI & FAQ" section="PURNAJUAL" />
        <div className="cat-page-body">
          <div className="cat-eyebrow">GARANSI & PERTANYAAN UMUM</div>
          <h1 className="cat-h1">Garansi tertulis &amp; FAQ</h1>

          <div className="cat-table-wrap">
            <div className="cat-group-title">Garansi per komponen</div>
            <table className="cat-table">
              <thead>
                <tr>
                  <th>Komponen</th>
                  <th>Garansi</th>
                </tr>
              </thead>
              <tbody>
                {data.warranties.map((w) => (
                  <tr key={w.component}>
                    <td className="cat-pkg-name">{w.component}</td>
                    <td className="cat-td-strong">{w.duration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="cat-h2" style={{ marginTop: "5mm" }}>Pertanyaan umum</div>
          <div className="cat-case">
            <div className="cat-h3">Apakah PLTS membuat tagihan listrik nol?</div>
            <div className="cat-feature-text">
              Tidak otomatis. PLTS mengurangi pembelian listrik dari PLN sebesar
              produksi surya yang Anda pakai sendiri; tagihan PLN sisa tetap ada
              sesuai profil beban. Simulasi kami berbasis skenario — bukan janji
              penghematan pasti.
            </div>
          </div>
          <div className="cat-case">
            <div className="cat-h3">Apakah harus membeli baterai sejak awal?</div>
            <div className="cat-feature-text">
              Tidak, pada sistem hybrid. Baterai dijual sebagai add-on — harganya
              belum termasuk dalam harga paket (halaman{" "}
              {String(PAGE.addon).padStart(2, "0")}) — dan dapat ditambah
              bertahap per unit {BATTERY_UNIT_KWH_LABEL} kWh tanpa membongkar
              instalasi utama. Baterai diperlukan bila Anda butuh cadangan malam
              hari / saat PLN padam.
            </div>
          </div>
          <div className="cat-case">
            <div className="cat-h3">Bagaimana bila anggaran terbatas?</div>
            <div className="cat-feature-text">
              Tersedia program Sewa PLTS — pembayaran bulanan (halaman{" "}
              {String(PAGE.addon).padStart(2, "0")}) tanpa investasi di depan,
              termasuk maintenance selama kontrak.
            </div>
          </div>
          <div className="cat-case">
            <div className="cat-h3">Apakah harga di katalog ini final?</div>
            <div className="cat-feature-text">
              Harga pada katalog ini adalah harga jual resmi saat katalog dibuat
              ({dateLabel}) dan dapat berubah mengikuti kondisi pasar. Penawaran
              final dikunci tertulis setelah survei gratis.
            </div>
          </div>

          <div className="cat-callout">
            <div className="cat-callout-title">Catatan tentang angka</div>
            <div className="cat-callout-text">
              {data.assumptionNotes.map((n) => (
                <div key={n}>— {n}</div>
              ))}
            </div>
          </div>

          <div className="cat-contact-grid avoid-break" style={{ marginTop: "4mm" }}>
            <div className="cat-contact-item">
              <div className="cat-contact-item-label">Telepon / WhatsApp</div>
              <div className="cat-contact-item-value">{c.phone}</div>
              <div className="cat-contact-item-sub">Konsultasi &amp; survei gratis</div>
            </div>
            <div className="cat-contact-item">
              <div className="cat-contact-item-label">Alamat kantor</div>
              <div className="cat-contact-item-value">Tangkit Baru, Sungai Gelam</div>
              <div className="cat-contact-item-sub">Kab. Muaro Jambi, Jambi 36373</div>
            </div>
            <div className="cat-contact-item">
              <div className="cat-contact-item-label">Situs web</div>
              <div className="cat-contact-item-value">jambisolarpanel.vercel.app</div>
              <div className="cat-contact-item-sub">Katalog, kalkulator &amp; artikel</div>
            </div>
          </div>
        </div>
        <PageFoot no={PAGE.garansi} />
      </section>

      {/* ============ HALAMAN 13 — KONTAK & PENUTUP (gelap) ============ */}
      <section className="cat-page cat-dark">
        <div className="cat-back-gridlines" />
        <div className="cat-back-inner">
          <div className="cat-back-brandrow">
            <img src={images.logo} alt="Logo Jambi Solar Panel" />
            <div>
              <div className="cat-cover-brand-name">JAMBI SOLAR PANEL</div>
              <div className="cat-cover-brand-sub">by {c.legalName}</div>
            </div>
          </div>

          <div className="cat-back-goldrule" />
          <div className="cat-display" style={{ fontSize: "30pt" }}>
            Smart Energy,
            <br />
            Better Future.
          </div>
          <div className="cat-back-sub">
            Konsultasi dan survei lokasi gratis untuk area tertentu. Tidak ada
            kewajiban memesan.
          </div>
          <div className="cat-back-strip">
            PLTS · Solar Water Pump · PJUTS · EV Charging · Smart IoT ·
            Maintenance · Sewa PLTS
          </div>

          <div className="cat-back-qrs">
            <div className="cat-qr">
              <CatQr kind="site" />
              <div className="cat-qr-label">Situs web — katalog &amp; kalkulator</div>
            </div>
            <div className="cat-qr">
              <CatQr kind="wa" />
              <div className="cat-qr-label">WhatsApp — konsultasi cepat</div>
            </div>
            <div className="cat-back-contact">
              <div className="cat-back-contact-label">TELEPON / WHATSAPP</div>
              <div className="cat-back-contact-value">{c.phone}</div>
              <div className="cat-back-contact-label" style={{ marginTop: "5mm" }}>
                ALAMAT
              </div>
              <div className="cat-back-contact-sub">
                Tangkit Baru, Kec. Sungai Gelam
                <br />
                Kab. Muaro Jambi, Jambi 36373
              </div>
              <div className="cat-back-contact-label" style={{ marginTop: "5mm" }}>
                EMAIL
              </div>
              <div className="cat-back-contact-sub">{c.email}</div>
            </div>
          </div>

          <div className="cat-back-bottom">
            <div className="cat-back-bottom-left">
              {c.legalName} · {c.brand}
              <br />
              NIB {c.nib} · NPWP {c.npwp}
            </div>
            <div className="cat-back-bottom-right">
              Dibuat otomatis dari sistem harga pusat — {dateLabel}
              <br />
              Edisi 2026
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
