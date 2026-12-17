/* ============================================================
   CATALOG DOCUMENT — template katalog JMSE (preview HTML & PDF)
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   SATU template untuk dua jalur (brief §3C):
     1. Halaman preview /katalog  — dirender sebagai React statis.
     2. PDF /api/catalog/pdf      — HTML string yang sama dicetak
        Chromium (print media A4).
   Render murni statis: tanpa useState/useEffect/hydration —
   komponen ini HARUS bisa dirender ke markup string di server.

   Identitas visual (brief §12): navy dominan, putih sebagai ruang,
   kuning aksen energi, tipografi jelas, layout A4 terstruktur.
   ============================================================ */

import type { CatalogData, CatalogPackage } from "@/lib/server/catalog-data";
import { catalogDesignParams } from "@/lib/server/catalog-data";

function Rp(v: number): string {
  return "Rp " + v.toLocaleString("id-ID");
}

/** Header tiap halaman konten (kecuali cover). */
function PageHeader({ company }: { company: CatalogData["company"] }) {
  return (
    <header className="cat-page-header">
      <div className="cat-brand">
        <span className="cat-brand-mark">☀</span>
        <span className="cat-brand-name">{company.brand}</span>
      </div>
      <span className="cat-brand-sub">{company.tagline}</span>
    </header>
  );
}

/** Footer tiap halaman — nomor halaman "X / Y" diisi footerTemplate
 *  Chromium pada PDF; di preview hanya identitas dokumen. */
function PageFooter() {
  return (
    <footer className="cat-page-footer">
      <span>
        PT. Jaya Mandiri Smart Energy — NIB 2606250003405 · jambisolarpanel.vercel.app
      </span>
      <span>Katalog Produk &amp; Layanan</span>
    </footer>
  );
}

function SectionTitle({ no, title, sub }: { no: string; title: string; sub?: string }) {
  return (
    <div className="cat-section-head avoid-break">
      <div className="cat-section-no">{no}</div>
      <div>
        <h2 className="cat-section-title">{title}</h2>
        {sub ? <p className="cat-section-sub">{sub}</p> : null}
      </div>
    </div>
  );
}

function PackageRow({ p }: { p: CatalogPackage }) {
  return (
    <tr className={p.popular ? "cat-popular" : undefined}>
      <td>
        <div className="cat-pkg-name">
          {p.name} {p.popular ? <span className="cat-badge">Terpopuler</span> : null}
        </div>
        <div className="cat-pkg-desc">{p.desc}</div>
      </td>
      <td className="cat-td-spec">
        {p.panelCount} × {p.panelWattage} Wp
        <div className="cat-pkg-sub">{p.kWp.toFixed(2).replace(".", ",")} kWp</div>
      </td>
      <td className="cat-td-spec">
        {p.inverter}
        <div className="cat-pkg-sub">{p.phase}</div>
      </td>
      <td className="cat-td-spec">
        ± {p.dailyProductionKwh.toFixed(1).replace(".", ",")} kWh/hari
      </td>
      <td className="cat-td-price">{p.priceFormatted}</td>
    </tr>
  );
}

function PackageTable({ items, label }: { items: CatalogPackage[]; label: string }) {
  return (
    <div className="avoid-break">
      <h3 className="cat-group-title">{label}</h3>
      <table className="cat-table">
        <thead>
          <tr>
            <th>Paket</th>
            <th>Panel</th>
            <th>Inverter</th>
            <th>Est. Produksi*</th>
            <th>Harga (instalasi termasuk)</th>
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

/**
 * Dokumen katalog lengkap. `data` = snapshot CatalogData TERVERIFIKASI
 * (tidak pernah default/stale — dijamin oleh catalog-data.ts).
 */
export function CatalogDocument({ data }: { data: CatalogData }) {
  const c = data.company;
  const dp = catalogDesignParams();
  const rumah = data.packages.filter((p) => p.segment === "Rumah Tangga");
  const bisnis = data.packages.filter((p) => p.segment === "Bisnis & UMKM");
  const industri = data.packages.filter((p) => p.segment === "Industri");
  const pump = data.services.filter((s) => s.category === "Solar Water Pump");
  const pjuts = data.services.filter((s) => s.category.startsWith("PJUTS"));
  const iot = data.services.filter((s) => s.category === "Smart Energy & IoT");
  const ev = data.services.filter((s) => s.category === "EV Charging");

  return (
    <div className="cat-doc">
      {/* ============ HALAMAN 1 — COVER ============ */}
      <section className="cat-page cat-cover">
        <div className="cat-cover-band">
          <div className="cat-cover-brand">
            <span className="cat-cover-mark">☀</span>
            <div>
              <div className="cat-cover-brand-name">{c.brand}</div>
              <div className="cat-cover-tagline">{c.tagline}</div>
            </div>
          </div>
          <h1 className="cat-cover-title">Katalog Produk &amp; Layanan Energi Surya</h1>
          <p className="cat-cover-sub">
            PLTS Rumah Tangga · Bisnis &amp; UMKM · Industri · Solar Pump · PJUTS ·
            EV Charging · Smart IoT
          </p>
          <div className="cat-cover-meta">
            <div>
              <span className="cat-meta-label">Terbit</span>
              <span className="cat-meta-value">{data.sourceCheckedLabel}</span>
            </div>
            <div>
              <span className="cat-meta-label">Perusahaan</span>
              <span className="cat-meta-value">{c.legalName}</span>
            </div>
          </div>
        </div>
        <div className="cat-cover-bottom">
          <div className="cat-cover-company">
            <strong>{c.legalName}</strong>
            <span>{c.address}</span>
            <span>
              WhatsApp {c.phone} · {c.email}
            </span>
            <span>{c.website}</span>
          </div>
          <div className="cat-cover-legal">
            <span>NIB {c.nib}</span>
            <span>NPWP {c.npwp}</span>
          </div>
        </div>
      </section>

      {/* ============ HALAMAN 2 — PROFIL & LEGAL ============ */}
      <section className="cat-page">
        <PageHeader company={c} />
        <SectionTitle
          no="01"
          title="Profil PT Jaya Mandiri Smart Energy"
          sub="Mitra instalasi panel surya berbadan hukum PT — desain oleh insinyur, diawasi langsung owner."
        />
        <div className="cat-cols">
          <div className="cat-card">
            <h4>Tentang Kami</h4>
            <p>
              {c.legalName} ({c.brand}) adalah penyedia jasa instalasi panel surya
              dan PLTS yang berbasis di Muaro Jambi, melayani Jambi, Sumatera,
              dan Jawa Bagian Barat. Setiap sistem dirancang berdasarkan survei
              lokasi dan profil beban pelanggan — bukan paket generik — dengan
              komponen berkualitas dan garansi tertulis.
            </p>
            <h4>Skema Pembelian Fleksibel</h4>
            <p>
              Tersedia pembelian tunai (harga pada katalog ini, sudah termasuk
              PPN, survei, instalasi, dan commissioning) maupun program{" "}
              <strong>Sewa PLTS</strong> — listrik tenaga surya dengan pembayaran
              bulanan tanpa investasi di depan. Detail paket sewa tersedia di{" "}
              {c.website}/sewa-plts.
            </p>
          </div>
          <div className="cat-card">
            <h4>Legalitas Perusahaan</h4>
            <table className="cat-table cat-table-compact">
              <tbody>
                <tr>
                  <td>NIB (OSS RBA)</td>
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
                  <td className="cat-td-strong">41011 · 43213 · 43211 · 62024 · 61200</td>
                </tr>
                <tr>
                  <td>KBLI Terdaftar</td>
                  <td className="cat-td-strong">
                    Instalasi Listrik &amp; Elektronika, Konstruksi Gedung Hunian,
                    Konsultasi IoT, Telekomunikasi Tanpa Kabel, dan lainnya (10 KBLI)
                  </td>
                </tr>
                <tr>
                  <td>Komitmen Lingkungan</td>
                  <td className="cat-td-strong">SPPL · Pernyataan K3L · Pernyataan Tata Ruang</td>
                </tr>
              </tbody>
            </table>
            <p className="cat-note">
              Dokumen asli dapat diperiksa saat kunjungan ke kantor atau diminta
              sebagai kelengkapan dokumen tender/pengadaan.
            </p>
          </div>
        </div>
        <PageFooter />
      </section>

      {/* ============ HALAMAN 3 — RINGKASAN SOLUSI ============ */}
      <section className="cat-page">
        <PageHeader company={c} />
        <SectionTitle
          no="02"
          title="Ringkasan Solusi Energi"
          sub="Satu mitra untuk seluruh kebutuhan energi terbarukan — dari rumah hingga industri."
        />
        <div className="cat-grid-3">
          <div className="cat-solution">
            <div className="cat-solution-ico">🏠</div>
            <h4>PLTS Rumah Tangga</h4>
            <p>
              Sistem hybrid 1 fase untuk rumah — lampu, kulkas, AC, hingga smart
              home. Bisa mulai tanpa baterai, ditambah bertahap.
            </p>
          </div>
          <div className="cat-solution">
            <div className="cat-solution-ico">🏪</div>
            <h4>Bisnis &amp; UMKM</h4>
            <p>
              Toko, ruko, gudang, restoran, hingga minimarket — tagihan listrik
              operasional jadi terprediksi.
            </p>
          </div>
          <div className="cat-solution">
            <div className="cat-solution-ico">🏭</div>
            <h4>Industri 3 Fase</h4>
            <p>
              Pabrik dan fasilitas besar dengan inverter hybrid 3 fase 10–20 kW
              dan monitoring industrial.
            </p>
          </div>
          <div className="cat-solution">
            <div className="cat-solution-ico">💧</div>
            <h4>Solar Water Pump</h4>
            <p>
              Pompa air tenaga surya untuk irigasi sawit, pertanian, dan
              peternakan — tersedia Non-Hybrid (siang) &amp; Hybrid (24 jam).
            </p>
          </div>
          <div className="cat-solution">
            <div className="cat-solution-ico">💡</div>
            <h4>PJUTS</h4>
            <p>
              Penerangan jalan umum tenaga surya 30–150 W, tiang all-in-one,
              tanpa kabel &amp; tagihan listrik.
            </p>
          </div>
          <div className="cat-solution">
            <div className="cat-solution-ico">📡</div>
            <h4>Smart IoT &amp; CCTV</h4>
            <p>
              Monitoring produksi real-time dan CCTV solar tanpa kabel — untuk
              kebun, tambak, dan fasilitas jauh dari jaringan.
            </p>
          </div>
          <div className="cat-solution">
            <div className="cat-solution-ico">🔌</div>
            <h4>EV Charging</h4>
            <p>
              Home charger EV dan paket terintegrasi PLTS + charger untuk
              kendaraan listrik.
            </p>
          </div>
          <div className="cat-solution">
            <div className="cat-solution-ico">🔧</div>
            <h4>Maintenance</h4>
            <p>
              Paket perawatan rutin, audit tahunan, dan penanganan darurat untuk
              sistem PLTS baru maupun existing.
            </p>
          </div>
          <div className="cat-solution">
            <div className="cat-solution-ico">📱</div>
            <h4>Sewa PLTS</h4>
            <p>
              Solar as a Service — mulai Rp 850 ribu/bulan (harga paket cash ÷
              36), tanpa investasi di depan.
            </p>
          </div>
        </div>
        <PageFooter />
      </section>

      {/* ============ HALAMAN 4 — DAFTAR HARGA PLTS ============ */}
      <section className="cat-page">
        <PageHeader company={c} />
        <SectionTitle
          no="03"
          title="Paket Instalasi PLTS — Daftar Harga"
          sub={`Harga terbaru per ${data.sourceCheckedLabel}. Semua harga sudah termasuk PPN, survei, instalasi, dan commissioning.`}
        />
        <p className="cat-note cat-note-wide">
          Harga paket mengikuti sumber data pusat kami (Google Sheets) dan dapat
          berubah sewaktu-waktu mengikuti kondisi pasar — hubungi kami untuk
          penawaran final. Kapasitas paket = jumlah panel × {""}
          wattase panel saat katalog dibuat.
        </p>
        {rumah.length > 0 ? <PackageTable items={rumah} label="Rumah Tangga (1 Fase)" /> : null}
        {bisnis.length > 0 ? <PackageTable items={bisnis} label="Bisnis & UMKM (1 Fase)" /> : null}
        {industri.length > 0 ? <PackageTable items={industri} label="Industri (3 Fase)" /> : null}
        <p className="cat-note">
          *Estimasi produksi memakai parameter desain internal: PSH Jambi{" "}
          {String(dp.psh).replace(".", ",")} jam/hari × efisiensi{" "}
          {Math.round(dp.efficiency * 100)}% ≈ {String(dp.kwhPerKwpDay).replace(".", ",")}{" "}
          kWh/hari/kWp — bukan hasil pengukuran aktual; hasil riil bergantung
          profil beban, arah atap, dan cuaca.
        </p>
        <PageFooter />
      </section>

      {/* ============ HALAMAN 5 — SOLAR PUMP ============ */}
      <section className="cat-page">
        <PageHeader company={c} />
        <SectionTitle
          no="04"
          title="Solar Water Pump"
          sub="Pompa air tenaga surya untuk irigasi & pertanian — dua varian per kapasitas."
        />
        <div className="avoid-break">
          <table className="cat-table">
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
                      <div className="cat-pkg-desc">{s.spec}</div>
                    </td>
                    <td className="cat-td-spec">
                      {s.name.includes("Hybrid") ? "Hybrid (24 jam)" : "Non-Hybrid (siang)"}
                    </td>
                    <td className="cat-td-spec">{cap}</td>
                    <td className="cat-td-price">{s.priceFormatted}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="cat-note">
          Semua paket pompa memakai pompa submersible bodi stainless steel dengan
          controller MPPT dan proteksi dry-run, garansi pompa 2 tahun. Varian
          Non-Hybrid bekerja 100% dari matahari (tanpa PLN); varian Hybrid
          menambah inverter hybrid solar &amp; PLN untuk operasi 24 jam.
        </p>
        <PageFooter />
      </section>

      {/* ============ HALAMAN 6 — PJUTS + IOT + EV ============ */}
      <section className="cat-page">
        <PageHeader company={c} />
        <SectionTitle
          no="05"
          title="PJUTS, Smart IoT & EV Charging"
          sub="Layanan energi terbarukan pendukung — harga per unit/titik."
        />
        <div className="avoid-break">
          <h3 className="cat-group-title">PJUTS — Penerangan Jalan Tenaga Surya</h3>
          <table className="cat-table">
            <thead>
              <tr>
                <th>Paket</th>
                <th>Spesifikasi</th>
                <th>Satuan</th>
                <th>Harga</th>
              </tr>
            </thead>
            <tbody>
              {pjuts.map((s) => (
                <tr key={s.pkgKey}>
                  <td className="cat-pkg-name">{s.name}</td>
                  <td className="cat-td-spec">{s.spec}</td>
                  <td className="cat-td-spec">{s.unit}</td>
                  <td className="cat-td-price">{s.priceFormatted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="avoid-break">
          <h3 className="cat-group-title">Smart Energy &amp; IoT</h3>
          <table className="cat-table">
            <thead>
              <tr>
                <th>Paket</th>
                <th>Spesifikasi</th>
                <th>Satuan</th>
                <th>Harga</th>
              </tr>
            </thead>
            <tbody>
              {iot.map((s) => (
                <tr key={s.pkgKey}>
                  <td className="cat-pkg-name">{s.name}</td>
                  <td className="cat-td-spec">{s.spec}</td>
                  <td className="cat-td-spec">{s.unit}</td>
                  <td className="cat-td-price">{s.priceFormatted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="avoid-break">
          <h3 className="cat-group-title">EV Charging</h3>
          <table className="cat-table">
            <thead>
              <tr>
                <th>Paket</th>
                <th>Spesifikasi</th>
                <th>Satuan</th>
                <th>Harga</th>
              </tr>
            </thead>
            <tbody>
              {ev.map((s) => (
                <tr key={s.pkgKey}>
                  <td className="cat-pkg-name">{s.name}</td>
                  <td className="cat-td-spec">{s.spec}</td>
                  <td className="cat-td-spec">{s.unit}</td>
                  <td className="cat-td-price">{s.priceFormatted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PageFooter />
      </section>

      {/* ============ HALAMAN 7 — ADD-ON + PROSES ============ */}
      <section className="cat-page">
        <PageHeader company={c} />
        <SectionTitle
          no="06"
          title="Add-On & Komponen Sistem"
          sub="Opsi tambahan yang benar-benar tersedia — harga mengikuti konfigurasi akhir."
        />
        <div className="avoid-break">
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
                  <td className="cat-td-spec">
                    {a.spec}
                    <div className="cat-pkg-sub">{a.note}</div>
                  </td>
                  <td className="cat-td-price">{a.priceFormatted}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <SectionTitle
          no="07"
          title="Proses Kerja"
          sub="Dari survei hingga commissioning — setiap sistem dirancang dari data lokasi."
        />
        <ol className="cat-process">
          <li>
            <strong>Survei &amp; Konsultasi Gratis</strong> — audit beban, kondisi
            atap/lahan, arah hadap, dan pola pemakaian listrik Anda.
          </li>
          <li>
            <strong>Desain &amp; Penawaran</strong> — insinyur merancang konfigurasi
            panel, inverter, dan baterai sesuai profil beban; penawaran rinci
            disampaikan tertulis.
          </li>
          <li>
            <strong>Instalasi</strong> — pemasangan oleh tim teknisi dengan
            mounting, proteksi (SPD/grounding), dan penataan kabel rapi.
          </li>
          <li>
            <strong>Commissioning &amp; Serah Terima</strong> — pengujian sistem,
            pelatihan penggunaan, dan garansi tertulis.
          </li>
          <li>
            <strong>Purnajual</strong> — dukungan teknis dan opsi maintenance
            berkala selama umur pakai sistem.
          </li>
        </ol>
        <PageFooter />
      </section>

      {/* ============ HALAMAN 8 — GARANSI + FAQ + KONTAK ============ */}
      <section className="cat-page">
        <PageHeader company={c} />
        <SectionTitle
          no="08"
          title="Garansi & Layanan Purnajual"
          sub="Garansi tertulis untuk setiap komponen utama."
        />
        <div className="avoid-break">
          <table className="cat-table cat-table-compact">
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
        <SectionTitle no="09" title="Pertanyaan Umum" />
        <div className="cat-faq">
          <div className="cat-faq-item avoid-break">
            <h5>Apakah PLTS membuat tagihan listrik nol?</h5>
            <p>
              Tidak otomatis. PLTS mengurangi pembelian listrik dari PLN
              sebesar produksi surya yang Anda pakai sendiri; tagihan PLN sisa
              tetap ada sesuai profil beban. Simulasi kami berbasis skenario —
              bukan janji penghematan pasti.
            </p>
          </div>
          <div className="cat-faq-item avoid-break">
            <h5>Apakah harus membeli baterai sejak awal?</h5>
            <p>
              Tidak, pada sistem hybrid. Baterai dapat ditambah bertahap per unit{" "}
              4,8 kWh tanpa membongkar instalasi utama. Baterai diperlukan bila
              Anda butuh backup malam hari / saat PLN padam.
            </p>
          </div>
          <div className="cat-faq-item avoid-break">
            <h5>Bagaimana bila anggaran terbatas?</h5>
            <p>
              Tersedia program Sewa PLTS — pembayaran bulanan mulai Rp 850 ribu
              (harga paket cash ÷ 36, aturan resmi perusahaan) tanpa investasi
              di depan, termasuk maintenance selama kontrak.
            </p>
          </div>
          <div className="cat-faq-item avoid-break">
            <h5>Apakah harga di katalog ini final?</h5>
            <p>
              Harga pada katalog ini adalah harga jual resmi saat katalog dibuat
              ({data.sourceCheckedLabel}) dan dapat berubah mengikuti kondisi
              pasar. Penawaran final dikunci tertulis setelah survei gratis.
            </p>
          </div>
        </div>
        <SectionTitle no="10" title="Hubungi Kami" sub="Konsultasi dan survei gratis — tanpa komitmen." />
        <div className="cat-contact avoid-break">
          <div className="cat-contact-card">
            <div className="cat-contact-brand">☀ {c.brand}</div>
            <div className="cat-contact-company">{c.legalName}</div>
            <div className="cat-contact-lines">
              <span>📍 {c.address}</span>
              <span>💬 WhatsApp: {c.phone}</span>
              <span>✉ {c.email}</span>
              <span>🌐 {c.website}</span>
            </div>
            <div className="cat-contact-legal">
              NIB {c.nib} · NPWP {c.npwp}
            </div>
          </div>
        </div>
        <p className="cat-note cat-note-wide">
          &copy; {new Date().getFullYear()} PT. Jaya Mandiri Smart Energy.
          Dokumen ini dibuat otomatis dari sistem harga pusat kami — harga
          terverifikasi per {data.sourceCheckedLabel}.
          <br />
          Catatan metodologi: estimasi produksi memakai parameter desain internal
          (PSH {String(dp.psh).replace(".", ",")} jam, efisiensi{" "}
          {Math.round(dp.efficiency * 100)}%, tarif PLN acuan Rp
          {dp.tariff.toLocaleString("id-ID")}/kWh). Kisaran penghematan adalah
          skenario berbasis profil beban — bukan hasil pengukuran aktual; asumsi
          kenaikan tarif 6%/tahun adalah skenario simulasi, bukan prediksi.
        </p>
        <PageFooter />
      </section>
    </div>
  );
}

/**
 * Render CatalogDocument ke HTML string — dipakai endpoint PDF.
 * (Implementasi: renderCatalogHtml di catalog-render.tsx memakai
 * react-dom/server renderToStaticMarkup atas komponen ini.)
 */
export { Rp };
