"use client";

import { useState } from "react";
import { CheckCircle, MessageCircle, Sun, MoonStar, Info } from "lucide-react";
import type { SolarPumpPackage, SolarPumpVariant } from "@/lib/pricing-solarpump";
import { SOLAR_PUMP_VARIANT_LABEL } from "@/lib/pricing-solarpump";
import { formatRp } from "@/lib/pricing";

/**
 * Grid harga Solar Pump dengan pilihan varian:
 * - Non-Hybrid (DC): hanya siang hari, 100% tanpa PLN.
 * - Hybrid: operasi 24 jam (siang surya + malam PLN via inverter hybrid).
 *
 * CLIENT ISLAND — toggle varian interaktif; kartu memakai animasi CSS
 * (.fade-in-item) konsisten dengan halaman lain. Semua harga dirender
 * dari data server (live dari Spreadsheet, ISR 60 dtk).
 */

const VARIANT_OPTIONS: Array<{
  id: SolarPumpVariant;
  label: string;
  sub: string;
  icon: typeof Sun;
}> = [
  {
    id: "dc",
    label: "Non-Hybrid",
    sub: "Hanya siang hari — 100% tanpa listrik PLN",
    icon: Sun,
  },
  {
    id: "hybrid",
    label: "Hybrid",
    sub: "Operasi 24 jam — malam via PLN / baterai (opsional)",
    icon: MoonStar,
  },
];

export function SolarPumpPricingGrid({
  dc,
  hybrid,
}: {
  /** Paket Non-Hybrid (DC) berharga live dari server. */
  dc: SolarPumpPackage[];
  /** Paket Hybrid berharga live dari server. */
  hybrid: SolarPumpPackage[];
}) {
  const [variant, setVariant] = useState<SolarPumpVariant>("dc");
  const packages = variant === "dc" ? dc : hybrid;

  return (
    <section id="harga" className="py-16 md:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="stagger-item text-center mb-10" style={{ animationDelay: "0s" }}>
          <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold text-blue-600 bg-blue-600/10 rounded-full">
            Harga Paket Solar Pump
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white mb-4">
            Pilih Kapasitas &amp; Tipe Sesuai Kebutuhan
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Setiap kapasitas tersedia dalam dua tipe:{" "}
            <strong className="text-navy dark:text-white">Non-Hybrid</strong> (pompa DC, hanya
            bekerja saat matahari bersinar) dan{" "}
            <strong className="text-navy dark:text-white">Hybrid</strong> (pompa + inverter
            hybrid, tetap bekerja malam hari via listrik PLN — baterai opsional).
          </p>
        </div>

        {/* Toggle varian */}
        <div
          className="stagger-item flex flex-col sm:flex-row justify-center gap-2 mb-4 max-w-3xl mx-auto"
          role="tablist"
          aria-label="Pilih tipe pompa"
          style={{ animationDelay: "0.08s" }}
        >
          {VARIANT_OPTIONS.map((opt) => {
            const active = variant === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setVariant(opt.id)}
                className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all duration-200 ${
                  active
                    ? "border-blue-500 bg-blue-500/10 shadow-sm"
                    : "border-border bg-card hover:border-blue-500/40"
                }`}
              >
                <opt.icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${active ? "text-blue-600" : "text-muted-foreground"}`} />
                <span>
                  <span className="block text-sm font-bold text-navy dark:text-white">
                    {opt.label}
                  </span>
                  <span className="block text-xs text-muted-foreground mt-0.5">{opt.sub}</span>
                </span>
              </button>
            );
          })}
        </div>

        <p className="stagger-item text-center text-xs text-muted-foreground mb-10 max-w-2xl mx-auto" style={{ animationDelay: "0.12s" }}>
          {variant === "dc"
            ? "Non-Hybrid: pompa submersible DC + panel surya + MPPT controller — ideal untuk area tanpa jaringan PLN."
            : "Hybrid: pompa + inverter hybrid solar & PLN — debit stabil walau mendung/malam; baterai bisa ditambah lewat survei."}
        </p>

        {/* Kartu paket */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {packages.map((pkg, i) => (
            <div
              key={pkg.pkgKey}
              className={`fade-in-item relative p-6 rounded-2xl border transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
                pkg.hp === 2
                  ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white border-blue-500 shadow-lg shadow-blue-500/20"
                  : "bg-card border-border hover:border-blue-500/30"
              }`}
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              {pkg.hp === 2 && (
                <span className="absolute -top-3 left-6 px-3 py-1 bg-gold text-navy text-xs font-bold rounded-full shadow-md">
                  BEST SELLER
                </span>
              )}

              <div className="flex items-center justify-between gap-2 mb-2">
                <h4 className={`text-lg font-bold ${pkg.hp === 2 ? "text-white" : "text-navy dark:text-white"}`}>
                  {pkg.name}
                </h4>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full flex-shrink-0 ${
                    pkg.variant === "hybrid"
                      ? pkg.hp === 2
                        ? "bg-white/20 text-white"
                        : "bg-indigo-500/10 text-indigo-600"
                      : pkg.hp === 2
                        ? "bg-white/20 text-white"
                        : "bg-blue-500/10 text-blue-600"
                  }`}
                >
                  {SOLAR_PUMP_VARIANT_LABEL[pkg.variant]}
                </span>
              </div>
              <p className={`text-sm mb-4 leading-relaxed ${pkg.hp === 2 ? "text-white/80" : "text-muted-foreground"}`}>
                {pkg.desc}
              </p>

              <div className="space-y-2 mb-4">
                {[
                  { label: "Pompa", value: pkg.pump },
                  { label: "Panel", value: pkg.panel },
                  { label: "Kapasitas", value: `${pkg.panelKwp} Wp` },
                  { label: "Kontrol", value: pkg.controller },
                  { label: "Debit Air", value: pkg.flowRate },
                  { label: "Kedalaman Max", value: pkg.maxHead },
                ].map((spec) => (
                  <div
                    key={spec.label}
                    className={`flex items-center justify-between text-xs ${pkg.hp === 2 ? "text-white/70" : "text-muted-foreground"}`}
                  >
                    <span>{spec.label}</span>
                    <span className={`font-medium text-right ${pkg.hp === 2 ? "text-white" : "text-navy dark:text-white"}`}>
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 mb-5">
                {pkg.features.map((f) => (
                  <div key={f} className={`flex items-start gap-2 text-xs ${pkg.hp === 2 ? "text-white/70" : "text-muted-foreground"}`}>
                    <CheckCircle className={`w-3.5 h-3.5 mt-0.5 flex-shrink-0 ${pkg.hp === 2 ? "text-gold-light" : "text-blue-500"}`} />
                    <span>{f}</span>
                  </div>
                ))}
              </div>

              <p className={`text-2xl font-extrabold mb-4 ${pkg.hp === 2 ? "text-white" : "text-navy dark:text-white"}`}>
                {formatRp(pkg.price)}
              </p>

              <a
                href={`https://wa.me/6281328190707?text=${encodeURIComponent(
                  `Halo PT. Jaya Mandiri Smart Energy, saya tertarik paket ${pkg.name} ${SOLAR_PUMP_VARIANT_LABEL[pkg.variant]} (${formatRp(pkg.price)})`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex items-center justify-center gap-2 w-full py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
                  pkg.hp === 2
                    ? "bg-white text-blue-600 hover:bg-white/90"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                <MessageCircle className="w-4 h-4" />
                Tanya Paket Ini
              </a>
            </div>
          ))}
        </div>

        <p className="mt-8 text-xs text-muted-foreground text-center max-w-2xl mx-auto flex items-start justify-center gap-1.5">
          <Info className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" />
          Kapasitas panel mengikuti wattase panel terbaru di daftar harga kami — ubah kapan saja
          dari Spreadsheet dan angka di halaman ini ikut diperbarui (± 1 menit).
        </p>
      </div>
    </section>
  );
}
