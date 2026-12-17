import { MethodologyNote } from "@/components/landing/MethodologyNote";
import { DESIGN_PARAMS, WARRANTY_CONFIG } from "@/lib/methodology";
import {
  calculatePackages,
  formatRp,
  calculateROI,
} from "@/lib/pricing";
import { applyCorePriceOverrides } from "@/lib/package-prices";
import { getServerPricing } from "@/lib/server-pricing";
import { MessageCircle, Battery, Zap, Shield, TrendingUp, Car, Monitor, BarChart3 } from "lucide-react";

/**
 * Konten /solar-commercial — SERVER COMPONENT (optimasi CWV, pola R7/R8).
 *
 * Paket harga dirender di server dari Google Sheets (ISR 60 dtk):
 * harga final per paket (tab "Packages") menang atas rumus komponen;
 * fallback ke harga terbit default bila Sheets tidak terjangkau.
 * Animasi entrance via CSS (.stagger-item / .fade-in-item — lihat
 * globals.css); kartu harga memakai .fade-in-item (opacity-only) agar
 * efek hover:-translate-y-1 tetap berfungsi.
 */

export const revalidate = 60;

const benefits = [
  {
    icon: TrendingUp,
    title: "ROI ± 8–9 Tahun (simulasi)",
    desc: "Simulasi profil dominan siang (khas bisnis) dengan skenario kenaikan tarif 6%/tahun — lebih cepat dari rumah tangga; lihat panel metodologi",
  },
  { icon: Zap, title: "Efisiensi Operasional", desc: "Kurangi biaya energi tetap per bulan, tingkatkan profit margin" },
  { icon: Car, title: "Carport Solar", desc: "Tambahkan kanopi carport solar sebagai nilai tambah properti bisnis Anda" },
  { icon: Monitor, title: "Smart Monitoring", desc: "Pantau performa sistem secara real-time via dashboard & mobile app" },
  { icon: Shield, title: "Garansi Resmi", desc: `Panel 25 tahun, inverter ${WARRANTY_CONFIG.inverter}, instalasi & commissioning termasuk` },
  { icon: BarChart3, title: "Laporan Performa", desc: "Monitoring standard & industrial menyediakan laporan bulanan otomatis" },
];

export default async function SolarCommercialPage() {
  const pricing = await getServerPricing();
  /** Paket Gold & Platinum — harga live dari Sheets (ISR). */
  const packages = applyCorePriceOverrides(
    calculatePackages(pricing.components, pricing.inverters, pricing.settings, pricing.capacities),
    pricing.packages
  ).filter((p) => p.tier === "gold" || p.tier === "platinum");

  /** Contoh paket Gold 10 kWp (v4: "Paket 10.4 kWp") untuk simulasi ROI. */
  const goldExample =
    packages.find((p) => p.tier === "gold" && p.pkgKey === "plts-10.4") ?? null;
  return (
    <>
      {/* Benefits */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="stagger-item text-center mb-12" style={{ animationDelay: "0s" }}>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white mb-4">
              Keunggulan PLTS Komersial
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Investasi energi surya untuk bisnis bukan hanya penghematan — ini adalah strategi operasional jangka panjang.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((b, i) => (
              <div
                key={b.title}
                className="stagger-item p-5 rounded-xl border border-border bg-card hover:border-solar/30 transition-all hover:shadow-md"
                style={{ animationDelay: `${i * 0.08}s` }}
              >
                <div className="w-10 h-10 rounded-lg bg-solar/10 flex items-center justify-center mb-3">
                  <b.icon className="w-5 h-5 text-solar" />
                </div>
                <h3 className="font-bold text-navy dark:text-white mb-1">{b.title}</h3>
                <p className="text-sm text-muted-foreground">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem → Solution */}
      <section className="py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white mb-8 text-center">
            Masalah Biaya Energi Bisnis? Kami Punya Solusinya
          </h2>
          <div className="space-y-6">
            {[
              {
                problem: "Biaya listrik operasional semakin besar setiap bulan",
                solution:
                  "Beban bisnis umumnya berjalan di jam kerja siang — tepat ketika produksi surya paling tinggi — sehingga sebagian besar energi surya langsung menggantikan pembelian dari PLN. Seberapa besar persentase penghematannya bergantung profil beban dan shift operasional Anda; panel metodologi di bawah menunjukkan asumsi, rumus, dan contoh perhitungannya.",
                icon: "📊",
              },
              {
                problem: "Ruang parkir kosong tanpa fungsi ekonomis",
                solution: "Kanopi Carport Solar mengubah area parkir menjadi pembangkit listrik. Dual fungsi: naungan kendaraan + produksi energi surya sekaligus.",
                icon: "🅿️",
              },
              {
                problem: "Tidak tahu performa sistem energi secara real-time",
                solution: "Smart Monitoring dashboard memberikan data produksi, konsumsi, dan penghematan secara real-time. Laporan bulanan otomatis untuk manajemen.",
                icon: "📈",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="stagger-item p-5 rounded-xl border border-border bg-card"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="flex items-start gap-3 mb-2">
                  <span className="text-xl flex-shrink-0">{item.icon}</span>
                  <div>
                    <p className="font-bold text-red-700 dark:text-red-400 mb-1">{item.problem}</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.solution}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Metodologi klaim angka — transparansi E-E-A-T */}
          <div className="mt-10">
            <MethodologyNote variant="commercial" id="metodologi" />
          </div>

          <div className="mt-8 text-center">
            <a
              href="https://wa.me/6281328190707?text=Halo%20PT.%20Jaya%20Mandiri%20Smart%20Energy,%20saya%20ingin%20konsultasi%20PLTS%20untuk%20bisnis"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 bg-solar-dark hover:bg-[#146532] text-white font-bold rounded-full transition-all duration-300"
            >
              <MessageCircle className="w-4 h-4" />
              Simulasi ROI Custom via WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* ROI Calculator */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="stagger-item glass rounded-2xl p-6 sm:p-8 text-center" style={{ animationDelay: "0.1s" }}>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white mb-4">Simulasi ROI Bisnis</h2>
            <p className="text-muted-foreground mb-6">Contoh: Paket Gold 10 kWp — Rp {formatRp(goldExample?.price || 0)}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {(() => {
                const pkg = goldExample;
                if (!pkg) return null;
                const dailyKwh = pkg.kWp * DESIGN_PARAMS.kWhPerKwpPerDay;
                const roi = calculateROI(pkg.price, dailyKwh);
                return [
                  { label: "Produksi Harian", value: `${dailyKwh.toFixed(1)} kWh` },
                  { label: "Hemat/Bulan", value: pkg.savingsRange },
                  { label: "ROI (skenario 6%)", value: `~${roi.roiYearsWithIncrease} tahun` },
                  { label: "Hemat 25thn", value: `${roi.returnMultiplier}x investasi` },
                ].map(item => (
                  <div key={item.label} className="p-3 rounded-xl bg-solar/5 border border-solar/10">
                    <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                    <p className="text-lg font-bold text-solar-text">{item.value}</p>
                  </div>
                ));
              })()}
            </div>
            <a
              href="https://wa.me/6281328190707?text=Halo%20PT.%20Jaya%20Mandiri%20Smart%20Energy,%20saya%20ingin%20simulasi%20ROI%20PLTS%20untuk%20bisnis%20saya"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-6 px-6 py-3 bg-solar-dark hover:bg-[#146532] text-white font-bold rounded-full transition-all duration-300 hover:shadow-lg"
            >
              <MessageCircle className="w-4 h-4" />
              Simulasi Custom via WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Packages */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="stagger-item text-center mb-12" style={{ animationDelay: "0s" }}>
            <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold text-solar-text bg-solar/10 rounded-full">
              Paket Gold &amp; Platinum
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white mb-4">
              Pilih Paket PLTS untuk Bisnis Anda
            </h2>
          </div>

          {/* Gold Packages */}
          <div className="stagger-item mb-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
                <Zap className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-navy dark:text-white">Gold — Bisnis &amp; UMKM (1 Fase)</h3>
                <p className="text-sm text-muted-foreground">Hybrid System untuk kantor, toko, gudang, restoran</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.filter(p => p.tier === "gold").map((pkg, i) => {
                const dailyKwh = pkg.kWp * DESIGN_PARAMS.kWhPerKwpPerDay;
                const roi = calculateROI(pkg.price, dailyKwh);
                return (
                  <div key={pkg.name} className={`fade-in-item relative p-6 rounded-2xl border transition-all hover:shadow-xl hover:-translate-y-1 ${pkg.popular ? "bg-gradient-to-br from-amber-500 to-amber-600 text-white border-amber-500 shadow-lg shadow-amber-500/20" : "bg-card border-border hover:border-amber-500/30"}`} style={{ animationDelay: `${i * 0.1}s` }}>
                    {pkg.popular && <span className="absolute -top-3 left-6 px-3 py-1 bg-gold text-navy text-xs font-bold rounded-full shadow-md">RECOMMENDED</span>}
                    <h4 className={`text-base font-bold mb-2 ${pkg.popular ? "text-white" : "text-navy dark:text-white"}`}>{pkg.name}</h4>
                    <p className={`text-sm mb-3 ${pkg.popular ? "text-white/80" : "text-muted-foreground"}`}>{pkg.desc}</p>
                    <p className={`text-xs font-medium mb-3 px-2.5 py-1.5 rounded-lg inline-block ${pkg.popular ? "bg-white/10 text-white/70" : "bg-muted text-muted-foreground"}`}>{pkg.specs}</p>
                    {pkg.batteryMaxKwh > 0 && <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium mb-3 ml-2 ${pkg.popular ? "bg-white/10 text-gold-light" : "bg-gold/10 text-gold"}`}><Battery className="w-3.5 h-3.5" />LiFePO4 {pkg.batteryMaxKwh} kWh</span>}
                    <div className={`p-3 rounded-xl mb-4 ${pkg.popular ? "bg-white/10" : "bg-solar/5 border border-solar/10"}`}>
                      <p className={`text-xs ${pkg.popular ? "text-white/60" : "text-muted-foreground"}`}>Produksi: {pkg.dailyProduction}</p>
                      <p className={`text-sm font-bold ${pkg.popular ? "text-gold-light" : "text-solar-text"}`}>Hemat: {pkg.savingsRange}</p>
                      <div className={`flex items-center justify-between mt-2 pt-2 border-t ${pkg.popular ? "border-white/10" : "border-solar/10"}`}>
                        <span className={`text-xs ${pkg.popular ? "text-white/60" : "text-muted-foreground"}`}>ROI ~{roi.roiYearsWithIncrease} thn</span>
                        <span className={`text-xs font-semibold ${pkg.popular ? "text-gold-light" : "text-gold-text"}`}>Hemat 25thn {roi.returnMultiplier}x</span>
                      </div>
                    </div>
                    <p className={`text-lg font-extrabold mb-1 ${pkg.popular ? "text-white" : "text-navy dark:text-white"}`}>{pkg.priceFormatted}</p>
                    {pkg.carportAddonPrice > 0 && <p className={`text-xs mb-1 ${pkg.popular ? "text-white/50" : "text-muted-foreground"}`}>+ Carport: {formatRp(pkg.carportAddonPrice)}</p>}
                    {pkg.monitoringStandardPrice > 0 && <p className={`text-xs mb-3 ${pkg.popular ? "text-white/50" : "text-muted-foreground"}`}>+ Monitoring Standard: {formatRp(pkg.monitoringStandardPrice)}</p>}
                    <a href={`https://wa.me/6281328190707?text=${encodeURIComponent(`Halo PT. Jaya Mandiri Smart Energy, saya tertarik paket ${pkg.name} (${pkg.priceFormatted}) untuk bisnis`)}`} target="_blank" rel="noopener noreferrer" className={`flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-sm transition-all ${pkg.popular ? "bg-white text-amber-600 hover:bg-white/90" : "bg-solar-dark text-white hover:bg-[#146532]"}`}>
                      <MessageCircle className="w-4 h-4" /> Tanya Paket Ini
                    </a>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Platinum Packages */}
          <div>
            <div className="stagger-item flex items-center gap-3 mb-6" style={{ animationDelay: "0s" }}>
              <div className="w-10 h-10 rounded-xl bg-slate-500/10 flex items-center justify-center">
                <Zap className="w-5 h-5 text-slate-500" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-navy dark:text-white">Platinum — Industri (3 Fase)</h3>
                <p className="text-sm text-muted-foreground">Hybrid 3-Fase untuk pabrik, warehouse, hotel</p>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {packages.filter(p => p.tier === "platinum").map((pkg, i) => {
                const dailyKwh = pkg.kWp * DESIGN_PARAMS.kWhPerKwpPerDay;
                const roi = calculateROI(pkg.price, dailyKwh);
                return (
                  <div key={pkg.name} className={`fade-in-item relative p-6 rounded-2xl border transition-all hover:shadow-xl hover:-translate-y-1 ${pkg.popular ? "bg-gradient-to-br from-slate-600 to-slate-700 text-white border-slate-600 shadow-lg shadow-slate-600/20" : "bg-card border-border hover:border-slate-500/30"}`} style={{ animationDelay: `${i * 0.1}s` }}>
                    {pkg.popular && <span className="absolute -top-3 left-6 px-3 py-1 bg-gold text-navy text-xs font-bold rounded-full shadow-md">RECOMMENDED</span>}
                    <h4 className={`text-base font-bold mb-2 ${pkg.popular ? "text-white" : "text-navy dark:text-white"}`}>{pkg.name}</h4>
                    <p className={`text-sm mb-3 ${pkg.popular ? "text-white/80" : "text-muted-foreground"}`}>{pkg.desc}</p>
                    <p className={`text-xs font-medium mb-3 px-2.5 py-1.5 rounded-lg inline-block ${pkg.popular ? "bg-white/10 text-white/70" : "bg-muted text-muted-foreground"}`}>{pkg.specs}</p>
                    {pkg.batteryMaxKwh > 0 && <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium mb-3 ml-2 ${pkg.popular ? "bg-white/10 text-gold-light" : "bg-gold/10 text-gold"}`}><Battery className="w-3.5 h-3.5" />LiFePO4 {pkg.batteryMaxKwh} kWh</span>}
                    <div className={`p-3 rounded-xl mb-4 ${pkg.popular ? "bg-white/10" : "bg-solar/5 border border-solar/10"}`}>
                      <p className={`text-xs ${pkg.popular ? "text-white/60" : "text-muted-foreground"}`}>Produksi: {pkg.dailyProduction}</p>
                      <p className={`text-sm font-bold ${pkg.popular ? "text-gold-light" : "text-solar-text"}`}>Hemat: {pkg.savingsRange}</p>
                      <div className={`flex items-center justify-between mt-2 pt-2 border-t ${pkg.popular ? "border-white/10" : "border-solar/10"}`}>
                        <span className={`text-xs ${pkg.popular ? "text-white/60" : "text-muted-foreground"}`}>ROI ~{roi.roiYearsWithIncrease} thn</span>
                        <span className={`text-xs font-semibold ${pkg.popular ? "text-gold-light" : "text-gold-text"}`}>Hemat 25thn {roi.returnMultiplier}x</span>
                      </div>
                    </div>
                    <p className={`text-lg font-extrabold mb-1 ${pkg.popular ? "text-white" : "text-navy dark:text-white"}`}>{pkg.priceFormatted}</p>
                    {pkg.carportAddonPrice > 0 && <p className={`text-xs mb-1 ${pkg.popular ? "text-white/50" : "text-muted-foreground"}`}>+ Carport: {formatRp(pkg.carportAddonPrice)}</p>}
                    {pkg.monitoringIndustrialPrice > 0 && <p className={`text-xs mb-3 ${pkg.popular ? "text-white/50" : "text-muted-foreground"}`}>+ Monitoring Industrial: {formatRp(pkg.monitoringIndustrialPrice)}</p>}
                    <a href={`https://wa.me/6281328190707?text=${encodeURIComponent(`Halo PT. Jaya Mandiri Smart Energy, saya tertarik paket ${pkg.name} (${pkg.priceFormatted}) untuk industri`)}`} target="_blank" rel="noopener noreferrer" className={`flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-sm transition-all ${pkg.popular ? "bg-white text-slate-700 hover:bg-white/90" : "bg-solar-dark text-white hover:bg-[#146532]"}`}>
                      <MessageCircle className="w-4 h-4" /> Tanya Paket Ini
                    </a>
                  </div>
                );
              })}
            </div>
            <p className="mt-6 text-xs text-muted-foreground text-center leading-relaxed max-w-2xl mx-auto">
              ROI &amp; kelipatan hemat dihitung dengan asumsi pemanfaatan energi 80%
              (profil campuran + baterai; beban bisnis siang hari bisa lebih tinggi)
              dan skenario kenaikan tarif 6%/tahun — asumsi simulasi, bukan
              prediksi. Hitung profil Anda di{" "}
              <a href="/kalkulator-plts" className="text-solar-text font-semibold hover:underline underline-offset-2">kalkulator PLTS</a>.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
