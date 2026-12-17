import { SolarPumpConfigurator } from "./sections/SolarPumpConfigurator";
import { SolarPumpPricingGrid } from "./sections/SolarPumpPricingGrid";
import { applySolarPumpPriceOverrides } from "@/lib/package-prices";
import { getServerPricing } from "@/lib/server-pricing";
import {
  solarPumpPackages,
  solarPumpHybridPackages,
  applySolarPumpCapacity,
} from "@/lib/pricing-solarpump";
import { formatRp } from "@/lib/pricing";
import { MessageCircle, Droplets, Shield, Sun, CheckCircle, TreePine, Factory, MoonStar } from "lucide-react";

/**
 * Konten /solar-pump — SERVER COMPONENT (optimasi CWV, pola R7/R8).
 * Animasi entrance via CSS (.stagger-item / .fade-in-item — lihat
 * globals.css). Client island: SolarPumpConfigurator & SolarPumpPricingGrid
 * (interaktif, file terpisah).
 *
 * v2.2: dua varian per kapasitas — Non-Hybrid (DC, hanya siang) dan
 * Hybrid (solar + PLN, 24 jam) dengan harga berbeda; kapasitas panel
 * (Wp) & harga live dari Spreadsheet (ISR 60 dtk).
 */

const benefits = [
  { icon: TreePine, title: "Irigasi Kebun Sawit", desc: "Solusi utama untuk irigasi perkebunan sawit, karet, dan pertanian skala besar" },
  { icon: Sun, title: "Opsi Non-Hybrid (DC)", desc: "Pompa DC + panel + MPPT — bekerja saat matahari bersinar, 100% tanpa listrik PLN" },
  { icon: MoonStar, title: "Opsi Hybrid 24 Jam", desc: "Pompa + inverter hybrid solar & PLN — debit stabil walau mendung atau malam hari" },
  { icon: Droplets, title: "Tanpa Tagihan Listrik", desc: "Varian DC 100% mandiri — ideal area terpencil; varian hybrid hanya pakai PLN seperlunya di malam hari" },
  { icon: Shield, title: "Auto-Dry Run Protection", desc: "Sensor otomatis mencegah kerusakan pompa saat air habis" },
  { icon: Factory, title: "Stainless Steel", desc: "Body pompa stainless steel tahan karat, cocok untuk air tanah & sungai" },
  { icon: CheckCircle, title: "Garansi Pompa 2 Tahun", desc: "Pompa submersible berkualitas tinggi dengan garansi resmi" },
];

export const revalidate = 60;

export default async function SolarPumpPage() {
  // Harga final per paket (tab "Packages") + kapasitas panel live dari
  // Spreadsheet (panelWattage / kolom KAPASITAS) menang atas statis kode.
  const pricing = await getServerPricing();
  const wattage = pricing.components.panelWattage;
  const dc = applySolarPumpCapacity(
    applySolarPumpPriceOverrides(solarPumpPackages, pricing.packages),
    wattage,
    pricing.capacities
  );
  const hybrid = applySolarPumpCapacity(
    applySolarPumpPriceOverrides(solarPumpHybridPackages, pricing.packages),
    wattage,
    pricing.capacities
  );
  return (
    <>
      {/* Benefits */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="stagger-item text-center mb-12" style={{ animationDelay: "0s" }}>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white mb-4">
              Keunggulan Solar Pump JMSE
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Pompa air tenaga surya yang tangguh untuk segala kebutuhan irigasi dan supply air — tersedia tipe Non-Hybrid (DC) dan Hybrid (24 jam).
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((b, i) => (
              <div key={b.title} className="stagger-item p-5 rounded-xl border border-border bg-card hover:border-solar/30 transition-all hover:shadow-md" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center mb-3">
                  <b.icon className="w-5 h-5 text-blue-600" />
                </div>
                <h3 className="font-bold text-navy dark:text-white mb-1">{b.title}</h3>
                <p className="text-sm text-muted-foreground">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem-Solution Section */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white mb-8 text-center">
            PLN vs Genset vs Solar Pump — Mana Lebih Hemat?
          </h2>
          {/* Comparison table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-3 font-semibold text-navy dark:text-white">Aspek</th>
                  <th className="text-center p-3 font-semibold text-red-700">PLN</th>
                  <th className="text-center p-3 font-semibold text-orange-700">Genset</th>
                  <th className="text-center p-3 font-semibold text-solar-text">Solar Pump</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Biaya bahan bakar/listrik", "~Rp 2-5 jt/bulan", "~Rp 3-8 jt/bulan", "Rp 0 (Non-Hybrid) / minimal (Hybrid)"],
                  ["Biaya operasional/tahun", "Rp 24-60 jt", "Rp 36-96 jt", "Minim (perawatan saja)"],
                  ["Investasi awal", "Rp 5-15 jt (kabel)", "Rp 10-30 jt", "Rp 18-49,5 jt"],
                  ["Balik modal", "-", "-", "± 2-4 tahun"],
                  ["Emisi CO2", "Tergantung PLN", "Sangat tinggi", "Zero (Non-Hybrid)"],
                  ["Ketersediaan area terpencil", "Tidak bisa", "Perlu BBM", "100% mandiri (Non-Hybrid)"],
                  ["Perawatan", "Minim", "Rutin (oli, filter)", "Minim"],
                  ["Daya tahan", "Tergantung jaringan", "5-8 tahun", "10-25 tahun"],
                ].map(([label, pln, genset, solar], i) => (
                  <tr key={i} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="p-3 text-muted-foreground">{label}</td>
                    <td className="p-3 text-center text-red-700">{pln}</td>
                    <td className="p-3 text-center text-orange-700">{genset}</td>
                    <td className={`p-3 text-center font-medium ${i <= 1 ? "text-solar-text font-bold" : "text-solar-text"}`}>{solar}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-muted-foreground text-center">
            Angka perbandingan kasar untuk pompa irigasi skala kebun (estimasi, bukan hasil
            pengukuran) — hasil aktual bervariasi tergantung jam operasi, kedalaman sumur, dan harga BBM.
          </p>
          <div className="mt-4 p-4 rounded-xl bg-solar/5 border border-solar/10 text-center">
            <p className="text-sm text-muted-foreground">
              Estimasi kasar: balik modal <strong className="text-solar-text">± 2–4 tahun</strong> dari
              penghematan biaya BBM/listrik. Setelah itu, biaya operasional tinggal perawatan
              rutin — panel surya bergaransi performa hingga 25 tahun.
            </p>
          </div>
        </div>
      </section>

      {/* Pemilih pompa cepat — mini-configurator */}
      <SolarPumpConfigurator dc={dc} hybrid={hybrid} />

      {/* Pricing (toggle Non-Hybrid / Hybrid) */}
      <SolarPumpPricingGrid dc={dc} hybrid={hybrid} />

      {/* Tabel perbandingan varian — server-rendered (SEO) */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="stagger-item text-center mb-10" style={{ animationDelay: "0s" }}>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white mb-3">
              Perbandingan Harga Non-Hybrid vs Hybrid
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Kedua tipe memakai jumlah panel yang sama; Hybrid menambahkan inverter hybrid
              (solar + PLN 220V) sehingga pompa tetap bekerja di malam hari.
            </p>
          </div>
          <div className="overflow-x-auto rounded-xl border border-border table-hover-rows">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy text-white text-left">
                  <th className="px-4 py-3 font-semibold">Kapasitas Pompa</th>
                  <th className="px-4 py-3 font-semibold">Panel Surya</th>
                  <th className="px-4 py-3 font-semibold text-right">Non-Hybrid (DC)</th>
                  <th className="px-4 py-3 font-semibold text-right">Hybrid (24 Jam)</th>
                </tr>
              </thead>
              <tbody>
                {dc.map((d) => {
                  const h = hybrid.find((x) => x.hp === d.hp);
                  return (
                    <tr key={d.pkgKey} className="border-t border-border odd:bg-muted/40">
                      <td className="px-4 py-4 font-bold text-navy dark:text-white">Solar Pump {d.hp} HP</td>
                      <td className="px-4 py-4 text-muted-foreground whitespace-nowrap">
                        {d.panel} ({d.panelKwp} Wp)
                      </td>
                      <td className="px-4 py-4 text-right font-semibold text-navy dark:text-white whitespace-nowrap">
                        {formatRp(d.price)}
                      </td>
                      <td className="px-4 py-4 text-right font-extrabold text-blue-600 whitespace-nowrap">
                        {h ? formatRp(h.price) : "-"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-muted-foreground text-center max-w-2xl mx-auto">
            Kapasitas panel ({dc[0]?.panelWattage ?? 650} Wp/panel) dan seluruh harga di atas
            otomatis mengikuti daftar harga terbaru dari Spreadsheet kami — tanpa biaya
            tersembunyi. Selisih Hybrid mencakup inverter hybrid + instalasi listrik tambahan.
          </p>
        </div>
      </section>

      {/* ROI Analysis */}
      <section className="py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="stagger-item glass rounded-2xl p-6 sm:p-8 text-center" style={{ animationDelay: "0.1s" }}>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white mb-4">
              Simulasi Penghematan Solar Pump
            </h2>
            <p className="text-muted-foreground mb-6">
              Contoh: Solar Pump 2 HP — area sawit 2-4 hektar
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
              {[
                { label: "Biaya BBM Genset/Bulan", value: "Rp 3-8 jt", color: "text-red-700" },
                { label: "Biaya BBM & Listrik Solar Pump", value: "Rp 0", color: "text-solar-text" },
                { label: "Estimasi Balik Modal", value: "± 2-4 tahun", color: "text-gold-text" },
              ].map(item => (
                <div key={item.label} className="p-3 rounded-xl bg-solar/5 border border-solar/10">
                  <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                  <p className={`text-lg font-bold ${item.color}`}>{item.value}</p>
                </div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200 dark:border-emerald-800/30">
              <p className="text-sm text-emerald-700 dark:text-emerald-300 leading-relaxed">
                Estimasi kasar: setelah <strong>± 2-4 tahun</strong> balik modal, tidak ada lagi biaya
                bahan bakar — hanya perawatan rutin (pompa bergaransi 2 tahun, panel bergaransi
                performa 25 tahun). Dibanding biaya BBM genset ± Rp 36–96 juta/tahun, penghematan
                kumulatif 25 tahun berpotensi <strong>ratusan juta hingga miliaran rupiah</strong> —
                tergantung jam operasi, harga BBM, dan biaya perawatan.
              </p>
            </div>
            <p className="mt-4 text-xs text-muted-foreground text-center max-w-2xl mx-auto">
              Simulasi perbandingan berdasarkan estimasi kasar di atas — bukan hasil pengukuran
              lapangan. Simulasi spesifik lahan Anda disusun tim teknis saat survei lokasi (gratis).
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
