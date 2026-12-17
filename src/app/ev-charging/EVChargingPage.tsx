import { evPackages, evAssumptions, formatTariffLabel, applyEvCapacity } from "@/lib/pricing-ev";
import { applyEvPriceOverrides } from "@/lib/package-prices";
import { getServerPricing } from "@/lib/server-pricing";
import { formatRp, formatRpShort } from "@/lib/pricing";
import { WARRANTY_CONFIG } from "@/lib/methodology";
import { MessageCircle, Car, Battery, Leaf, Zap, Shield, CheckCircle } from "lucide-react";

/**
 * Konten /ev-charging — SERVER COMPONENT (optimasi CWV, pola R7/R8).
 * Seluruh angka simulasi dari pricing-ev.ts (modul murni, server-safe).
 * Animasi entrance via CSS (.stagger-item / .fade-in-item — lihat
 * globals.css); kartu paket memakai .fade-in-item (opacity-only) agar
 * efek hover:-translate-y-1 tetap berfungsi.
 */

/**
 * Benefit cards — bebas klaim "100% surya"/"gratis"/"tanpa risiko" (audit R8).
 * Angka penghematan diambil dari model simulasi khusus EV (pricing-ev.ts).
 */
const benefits = [
  {
    icon: Leaf,
    title: "Energi Bersih untuk Mobilitas",
    desc: "Produksi PLTS Anda mengisi daya EV di siang hari — energi terbarukan tanpa biaya bahan bakar",
  },
  {
    icon: Zap,
    title: "Turunkan Biaya Charging",
    desc: `Simulasi model EV: hemat ±${formatRpShort(evAssumptions.annualSolarSavings)}/tahun vs charging full dari PLN (asumsi 2x charge/hari, pemanfaatan 70%)`,
  },
  {
    icon: Car,
    title: "Charger AC 7.2kW",
    desc: "Charger AC 7.2kW (1-fase) kompatibel dengan semua kendaraan listrik di Indonesia",
  },
  {
    icon: Battery,
    title: "Energi Surplus untuk Rumah",
    desc: "Sisa produksi di luar jam charging EV dapat dimanfaatkan untuk kebutuhan listrik rumah tangga lainnya",
  },
  {
    icon: Shield,
    title: "Garansi Resmi",
    desc: `Panel 25 tahun, inverter ${WARRANTY_CONFIG.inverter}, charger ${WARRANTY_CONFIG.evCharger}, instalasi termasuk`,
  },
  {
    icon: CheckCircle,
    title: "Plug & Play",
    desc: "Instalasi charger standalone yang mudah, atau terintegrasi dengan PLTS rumah Anda",
  },
];

export const revalidate = 60;

export default async function EVChargingPage() {
  // Kapasitas paket EV mengikuti wattase panel di Spreadsheet; harga
  // final per paket (tab "Packages") menang atas harga statis kode.
  const pricing = await getServerPricing();
  const packages = applyEvPriceOverrides(
    applyEvCapacity(evPackages, pricing.components.panelWattage, pricing.capacities),
    pricing.packages
  );
  return (
    <>
      {/* Cost Comparison */}
      <section className="py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="stagger-item glass rounded-2xl p-6 sm:p-8" style={{ animationDelay: "0s" }}>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white mb-2 text-center">
              Perbandingan Biaya Charging
            </h2>
            <p className="text-sm text-muted-foreground text-center mb-6">
              Simulasi model khusus EV: baterai 7,2 kWh, charge 2x/hari, tarif PLN{" "}
              {formatTariffLabel()}/kWh (R-1 non-subsidi), pemanfaatan charging 70%
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* PLN Charging */}
              <div className="p-5 rounded-xl bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800/30">
                <div className="flex items-center gap-2 mb-4">
                  <Zap className="w-5 h-5 text-red-500" />
                  <h3 className="font-bold text-red-700 dark:text-red-400">Charging full dari PLN</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Tarif listrik</span>
                    <span className="font-semibold text-navy dark:text-white">{formatTariffLabel()}/kWh</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Charge per hari</span>
                    <span className="font-semibold text-navy dark:text-white">2x ({evAssumptions.dailyChargingKwh} kWh)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Pemakaian per bulan</span>
                    <span className="font-semibold text-navy dark:text-white">{evAssumptions.monthlyChargingKwh} kWh</span>
                  </div>
                  <div className="pt-3 border-t border-red-200 dark:border-red-800/30">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Biaya per bulan</span>
                      <span className="text-xl font-extrabold text-red-700 dark:text-red-400">
                        {formatRp(evAssumptions.monthlyPlnCost)}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Biaya per tahun</span>
                    <span className="text-lg font-bold text-red-700 dark:text-red-400">
                      {formatRp(evAssumptions.annualPlnCost)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Solar Charging */}
              <div className="p-5 rounded-xl bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-800/30">
                <div className="flex items-center gap-2 mb-4">
                  <SunIcon className="w-5 h-5 text-emerald-500" />
                  <h3 className="font-bold text-emerald-600 dark:text-emerald-400">Charging dibantu PLTS</h3>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Biaya energi surya</span>
                    <span className="font-semibold text-navy dark:text-white">Rp 0/kWh (saat produksi tersedia)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Pemanfaatan charging</span>
                    <span className="font-semibold text-navy dark:text-white">~{evAssumptions.solarOffsetPct}% (asumsi model EV)</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Sisa charging dari PLN</span>
                    <span className="font-semibold text-navy dark:text-white">
                      ±{Math.round(evAssumptions.monthlyChargingKwh * (1 - evAssumptions.evSelfConsumption))} kWh/bulan
                    </span>
                  </div>
                  <div className="pt-3 border-t border-emerald-200 dark:border-emerald-800/30">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Sisa biaya PLN per bulan</span>
                      <span className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">
                        {formatRp(evAssumptions.monthlyRemainingPlnCost)}
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Sisa biaya PLN per tahun</span>
                    <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                      {formatRp(evAssumptions.annualRemainingPlnCost)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 p-5 rounded-xl bg-solar/5 border border-solar/10">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Penghematan Per Bulan</p>
                  <p className="text-2xl font-extrabold text-solar-text">
                    {formatRp(evAssumptions.monthlySolarSavings)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">(±{evAssumptions.solarOffsetPct}% dari biaya charging)</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Penghematan Per Tahun</p>
                  <p className="text-2xl font-extrabold text-solar-text">
                    {formatRp(evAssumptions.annualSolarSavings)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Biaya PLN Penuh per Tahun</p>
                  <p className="text-2xl font-extrabold text-red-500">
                    {formatRp(evAssumptions.annualPlnCost)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">tanpa PLTS</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-4 text-center max-w-2xl mx-auto">
                Simulasi model khusus EV: penghematan = kebutuhan charging × pemanfaatan 70% × tarif
                PLN. Hasil aktual bergantung profil pemakaian, kapasitas PLTS, dan cuaca — silakan
                konsultasi untuk simulasi spesifik properti Anda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 md:py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="stagger-item text-center mb-12" style={{ animationDelay: "0s" }}>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white mb-4">Keunggulan EV Solar JMSE</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {benefits.map((b, i) => (
              <div key={b.title} className="stagger-item p-5 rounded-xl border border-border bg-card hover:border-solar/30 transition-all hover:shadow-md" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center mb-3">
                  <b.icon className="w-5 h-5 text-amber-600" />
                </div>
                <h3 className="font-bold text-navy dark:text-white mb-1">{b.title}</h3>
                <p className="text-sm text-muted-foreground">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Packages */}
      <section className="py-16 md:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="stagger-item text-center mb-12" style={{ animationDelay: "0s" }}>
            <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold text-amber-600 bg-amber-600/10 rounded-full">Paket EV Charging</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white mb-4">Pilih Paket EV Charging Anda</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {packages.map((pkg, i) => (
              <div
                key={pkg.name}
                className={`fade-in-item relative p-6 rounded-2xl border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
                  pkg.solarKwp === 5.2
                    ? "bg-gradient-to-br from-amber-500 to-amber-600 text-white border-amber-500 shadow-lg shadow-amber-500/20"
                    : "bg-card border-border hover:border-amber-500/30"
                }`}
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                {pkg.solarKwp === 5.2 && <span className="absolute -top-3 left-6 px-3 py-1 bg-gold text-navy text-xs font-bold rounded-full shadow-md">BEST VALUE</span>}

                <h4 className={`text-lg font-bold mb-2 ${pkg.solarKwp === 5.2 ? "text-white" : "text-navy dark:text-white"}`}>{pkg.name}</h4>
                <p className={`text-sm mb-4 leading-relaxed ${pkg.solarKwp === 5.2 ? "text-white/80" : "text-muted-foreground"}`}>{pkg.desc}</p>

                {pkg.solarKwp > 0 && (
                  <div className="space-y-2 mb-4">
                    {[
                      { label: "Panel Surya", value: pkg.panel },
                      { label: "Inverter", value: pkg.inverter },
                      { label: "Charger", value: pkg.charger },
                      { label: "Hemat charging EV/bln*", value: pkg.monthlySavings },
                      { label: "ROI (charging EV)*", value: `~${pkg.roiYears} tahun` },
                      { label: "Sisa produksi*", value: `±${pkg.surplusKwh} kWh/bln untuk beban lain` },
                    ].map(spec => (
                      <div key={spec.label} className={`flex items-center justify-between gap-2 text-xs ${pkg.solarKwp === 5.2 ? "text-white/70" : "text-muted-foreground"}`}>
                        <span>{spec.label}</span>
                        <span className={`font-medium text-right ${pkg.solarKwp === 5.2 ? "text-white" : "text-navy dark:text-white"}`}>{spec.value}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-1.5 mb-5">
                  {pkg.features.map(f => (
                    <div key={f} className={`flex items-start gap-2 text-xs ${pkg.solarKwp === 5.2 ? "text-white/70" : "text-muted-foreground"}`}>
                      <CheckCircle className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${pkg.solarKwp === 5.2 ? "text-gold-light" : "text-amber-500"}`} />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>

                <p className={`text-2xl font-extrabold mb-4 ${pkg.solarKwp === 5.2 ? "text-white" : "text-navy dark:text-white"}`}>{formatRp(pkg.price)}</p>

                <a
                  href={`https://wa.me/6281328190707?text=${encodeURIComponent(`Halo PT. Jaya Mandiri Smart Energy, saya tertarik paket ${pkg.name} (${formatRp(pkg.price)})`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${pkg.solarKwp === 5.2 ? "bg-white text-amber-600 hover:bg-white/90" : "bg-amber-600 text-white hover:bg-amber-700"}`}
                >
                  <MessageCircle className="w-4 h-4" />
                  Tanya Paket Ini
                </a>
              </div>
            ))}
          </div>

          <p className="mt-8 max-w-3xl mx-auto text-xs text-muted-foreground text-center leading-relaxed">
            *Simulasi model khusus EV (bukan model finansial global situs): penghematan charging ={" "}
            <strong className="font-semibold">min(produksi PLTS, kebutuhan charging {evAssumptions.monthlyChargingKwh} kWh/bln) × pemanfaatan 70% × tarif {formatTariffLabel()}/kWh</strong>,
            dengan skenario kenaikan tarif 6%/tahun (asumsi simulasi — bukan prediksi). ROI hanya
            dari penghematan charging EV dan belum termasuk nilai surplus produksi untuk beban
            rumah/bisnis. Hasil aktual dapat berbeda.
          </p>
        </div>
      </section>
    </>
  );
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" /><path d="M12 20v2" /><path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}
