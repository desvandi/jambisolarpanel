/* ============================================================
   PACKAGE PRICES — Sistem harga per paket dari Google Sheets
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   Sumber: tab "Packages" di Google Spreadsheet (via Apps Script →
   /api/pricing → field `packages`). Struktur key mengikuti file
   google-apps-script/Code.gs (const PACKAGES).

   Prioritas harga di situs:
     1. packages[key]  → harga final dari tab "Packages"
        (kolom "Harga Manual" bila diisi, jika tidak "Harga Auto"
        dari rumus BOM komponen × margin × PPN)
     2. Fallback      → harga statis di source code (seperti dulu).

   Modul ini dipakai oleh halaman server (via server-pricing.ts)
   dan komponen client (via use-live-package-prices.ts).
   ============================================================ */

import { formatRp, formatRpShort, packageSpecs, type CalculatedPackage } from "./pricing";
import { getEVRoiData, type EVPackage } from "./pricing-ev";
import {
  getInstallationFee,
  installationFeeTiers,
  rentalProgramConfig,
  type RentalPackage,
} from "./rentalPackages";
import type { SmartMonitoringPackage, SolarCCTVPackage } from "./pricing-smartiot";
import type { SolarPumpPackage } from "./pricing-solarpump";
import type { PJUTSPackage } from "./pricing-pjuts";

/** Peta harga paket: key tab "Packages" → harga final (Rp). */
export type PackagePriceOverrides = Record<string, number>;

// --- Helper ---------------------------------------------------------------

/** Ambil harga valid (> 0, finite) dari overrides; undefined bila kosong. */
function pick(overrides: PackagePriceOverrides | null | undefined, key: string): number | undefined {
  if (!overrides) return undefined;
  const v = overrides[key];
  if (typeof v !== "number" || !isFinite(v) || v <= 0) return undefined;
  return v;
}

/** True bila overrides berisi minimal satu harga valid. */
export function hasOverrides(overrides: PackagePriceOverrides | null | undefined): boolean {
  return !!overrides && Object.keys(overrides).length > 0;
}

// --- Kunci paket PLTS Hybrid (core) ----------------------------------------
// "Paket 1.3 kWp" → "plts-1.3" (fallback bila pkgKey tidak tersedia).
// Nama paket kini dinamis (mengikuti panelWattage di Spreadsheet), maka
// override harga memakai pkgKey yang stabil.

export function corePackageKey(pkgName: string): string {
  const m = pkgName.match(/([\d.]+)\s*kWp/i);
  return m ? `plts-${m[1]}` : "";
}

/** Terapkan harga paket ke hasil calculatePackages(). */
export function applyCorePriceOverrides(
  pkgs: CalculatedPackage[],
  overrides: PackagePriceOverrides | null | undefined
): CalculatedPackage[] {
  if (!hasOverrides(overrides) || !pkgs) return pkgs;
  return pkgs.map((p) => {
    const price = pick(overrides!, p.pkgKey || corePackageKey(p.name));
    if (price === undefined) return p;
    return { ...p, price, priceFormatted: formatRp(price) };
  });
}

// --- EV Charging ------------------------------------------------------------
// "EV Solar 5.2 kWp + Charger" → "ev-solar-5.2" (fallback bila pkgKey tidak
// tersedia); "EV Home Charger Only" → "ev-charger-only".

export function evPackageKey(pkg: { name: string }): string {
  const m = pkg.name.match(/EV Solar ([\d.]+) kWp/);
  return m ? `ev-solar-${m[1]}` : "ev-charger-only";
}

/**
 * Terapkan harga paket EV. Penghematan/ROI (string simulasi) dihitung
 * ULANG dari harga baru via model EV yang sama (getEVRoiData) agar
 * kartu paket tetap konsisten.
 */
export function applyEvPriceOverrides(
  pkgs: EVPackage[],
  overrides: PackagePriceOverrides | null | undefined
): EVPackage[] {
  if (!hasOverrides(overrides) || !pkgs) return pkgs;
  return pkgs.map((p) => {
    const price = pick(overrides!, p.pkgKey || evPackageKey(p));
    if (price === undefined) return p;
    if (p.solarKwp > 0) {
      const calc = getEVRoiData(p.solarKwp, price);
      return {
        ...p,
        price,
        monthlySavings: `~${formatRpShort(calc.monthlySavings)}/bulan`,
        annualSavings: calc.annualSavings,
        roiYears: calc.roiYearsWithIncrease,
        surplusKwh: calc.surplusKwh,
      };
    }
    return { ...p, price };
  });
}

// --- Sewa PLTS ----------------------------------------------------------------

/** rental-{id}-monthly / -annual / -buy */
export const rentalFieldKeys = (id: string) => ({
  monthly: `rental-${id}-monthly`,
  annual: `rental-${id}-annual`,
  buy: `rental-${id}-buy`,
});

/**
 * ATURAN HARGA SEWA RESMI (keputusan owner, 2026-12-17, dikoreksi 2026-12-17):
 *   sewa bulanan = HARGA PAKET CASH setara kapasitas ÷ 36,
 *   dibulatkan KE ATAS ke kelipatan Rp 50.000.
 *   sewa tahunan  = bulanan × 12 × (1 − diskon tahunan 5%) = bulanan × 11,4.
 *
 * "Harga paket cash" = harga final paket beli langsung (key `plts-*`) di tab
 * "Packages" Spreadsheet — paket inilah yang owner perbarui (BOM 740 Wp),
 * BUKAN key `rental-{id}-buy`/`rentBuyHpp*` yang masih nilai lama
 * (Starter 25jt ≠ Paket 1.3 kWp cash 30,3jt). Tiap tier sewa dipetakan ke
 * paket cash TERKECIL yang kapasitas nominalnya ≥ kWp tier (lihat
 * rentalCashPackageKey) — kelas 1/2/3 kWp masing-masing ke Paket 1.3/2.6/
 * 3.25 kWp, dst. Key `rental-{id}-monthly`/`-annual`/`-buy` di Spreadsheet
 * hanya untuk konsistensi admin (situs tidak memakainya sebagai sumber).
 * Mengubah harga paket cash di Spreadsheet otomatis mengubah seluruh harga
 * sewa di situs — perbandingan Beli vs Sewa selalu sinkron.
 */
export const RENTAL_MONTHS_EQUIVALENCE = 36;
export const RENTAL_ROUNDING_STEP = 50_000;
export const RENTAL_ANNUAL_DISCOUNT = 0.05;

/** Sewa bulanan dari harga beli tunai: cash ÷ 36, dibulatkan ke atas ke Rp50rb. */
export function rentalMonthlyFromBuyPrice(buyPrice: number): number {
  if (!isFinite(buyPrice) || buyPrice <= 0) return 0;
  return (
    Math.ceil(buyPrice / RENTAL_MONTHS_EQUIVALENCE / RENTAL_ROUNDING_STEP) *
    RENTAL_ROUNDING_STEP
  );
}

/** Sewa tahunan dari bulanan: × 12 × (1 − diskon 5%) — dibulatkan ke ribuan. */
export function rentalAnnualFromMonthly(monthly: number): number {
  return Math.round(monthly * 12 * (1 - RENTAL_ANNUAL_DISCOUNT));
}

/** Kapasitas nominal kelas paket dari pkgKey ("plts-1.3" → 1.3 kWp). */
function nominalKwpFromKey(pkgKey: string): number {
  const m = pkgKey.match(/^plts-([\d.]+)$/);
  return m ? Number(m[1]) : 0;
}

/**
 * Paket cash (plts-*) setara untuk tier sewa: paket TERKECIL dengan kapasitas
 * nominal ≥ kWp tier (Tier 1 kWp → Paket 1.3 kWp, 2 → 2.6, 3 → 3.25,
 * 4 & 5 → 5.2, 6 & 7 → 7.15, 8–10 → 10.4). Bila tidak ada yang lebih besar,
 * paket terbesar yang dipakai. Daftar paket mengikuti packageSpecs (tunggal,
 * tidak diduplikasi) — bila owner menambah/mengubah paket cash, pemetaan ikut.
 */
export function rentalCashPackageKey(tierKwp: number): string {
  const candidates = packageSpecs
    .map((p) => ({ key: p.pkgKey, kwp: nominalKwpFromKey(p.pkgKey) }))
    .filter((c) => c.kwp > 0)
    .sort((a, b) => a.kwp - b.kwp);
  if (candidates.length === 0) return "";
  const fit = candidates.find((c) => c.kwp >= tierKwp);
  return (fit ?? candidates[candidates.length - 1]).key;
}

/**
 * Terapkan harga paket sewa. Harga BELI diambil dari harga final paket cash
 * setara (key plts-* di tab "Packages" — sumber yang owner perbarui);
 * bulanan & tahunan SELALU diturunkan via aturan resmi (cash ÷ 36, bulat
 * ke atas Rp50rb) sehingga perbandingan sewa vs beli konsisten apa pun
 * kondisi Spreadsheet. Bila Sheets tidak terjangkau, dipakai snapshot statis
 * di rentalPackages.ts (sudah dihitung dengan aturan yang sama).
 */
export function applyRentalPriceOverrides(
  pkgs: RentalPackage[],
  overrides: PackagePriceOverrides | null | undefined
): RentalPackage[] {
  if (!pkgs) return pkgs;
  return pkgs.map((p) => {
    const cashKey = rentalCashPackageKey(p.kWp);
    const buy = pick(overrides, cashKey) ?? p.buyPrice;
    const monthly = rentalMonthlyFromBuyPrice(buy);
    const annual = rentalAnnualFromMonthly(monthly);
    return {
      ...p,
      monthlyPrice: monthly,
      annualPrice: annual,
      buyPrice: buy,
    };
  });
}

/** Indeks tier instalasi untuk kWp — cermin logika getInstallationFee(). */
function installationTierIndex(kWp: number): number {
  const last = installationFeeTiers.length - 1;
  for (let i = 0; i < installationFeeTiers.length; i++) {
    const t = installationFeeTiers[i];
    if (kWp >= t.minKwp && kWp <= t.maxKwp) return i;
  }
  if (kWp > installationFeeTiers[last].maxKwp) return last;
  return 0;
}

/**
 * Biaya instalasi sewa dengan override tier dari Sheets
 * (key rental-install-{min}-{max}, mis. rental-install-1-3).
 */
export function getInstallationFeeWithOverrides(
  kWp: number,
  overrides: PackagePriceOverrides | null | undefined
): number {
  const base = getInstallationFee(kWp);
  if (!hasOverrides(overrides)) return base;
  const idx = installationTierIndex(kWp);
  const tier = installationFeeTiers[idx];
  if (!tier) return base;
  const price = pick(overrides!, `rental-install-${tier.minKwp}-${tier.maxKwp}`);
  return price ?? base;
}

/**
 * Cicilan biaya instalasi (cermin getInstallationInstallment) namun
 * mengikuti biaya final termasuk override dari Sheets.
 */
export function getInstallationInstallmentWithOverrides(
  kWp: number,
  overrides: PackagePriceOverrides | null | undefined
): { installmentPerMonth: number; months: number; totalInstallment: number } | null {
  const maxMonths = rentalProgramConfig.installationInstallment.maxMonths;
  if (maxMonths <= 0) return null;
  const total = getInstallationFeeWithOverrides(kWp, overrides);
  if (total <= 0) return null;
  return {
    installmentPerMonth: Math.ceil(total / maxMonths / 1000) * 1000,
    months: maxMonths,
    totalInstallment: total,
  };
}

// --- Smart IoT -----------------------------------------------------------------

const IOT_CCTV_KEYS: Record<string, string> = {
  "Solar CCTV 4MP": "iot-cctv-4mp",
  "Solar CCTV 8MP": "iot-cctv-8mp",
  "Solar CCTV 4CH NVR Kit": "iot-cctv-4ch-nvr",
};

export function applySmartIoTPriceOverrides(
  monitoring: SmartMonitoringPackage[],
  cctv: SolarCCTVPackage[],
  overrides: PackagePriceOverrides | null | undefined
): { monitoring: SmartMonitoringPackage[]; cctv: SolarCCTVPackage[] } {
  if (!hasOverrides(overrides)) return { monitoring, cctv };
  return {
    monitoring: monitoring.map((p) => {
      const price = pick(overrides!, `iot-monitoring-${p.tier}`);
      return price === undefined ? p : { ...p, price };
    }),
    cctv: cctv.map((p) => {
      const price = pick(overrides!, IOT_CCTV_KEYS[p.name] ?? "");
      return price === undefined ? p : { ...p, price };
    }),
  };
}

// --- Solar Pump ------------------------------------------------------------------
// Dua varian per kapasitas: Non-Hybrid (DC, hanya siang hari — key
// "pump-1hp" dst.) dan Hybrid (solar + PLN, operasi 24 jam — key
// "pump-1hp-hybrid" dst.). Harga keduanya diatur di tab Packages.

export function applySolarPumpPriceOverrides(
  pkgs: SolarPumpPackage[],
  overrides: PackagePriceOverrides | null | undefined
): SolarPumpPackage[] {
  if (!hasOverrides(overrides) || !pkgs) return pkgs;
  return pkgs.map((p) => {
    const price = pick(overrides!, p.pkgKey || `pump-${p.hp}hp`);
    return price === undefined ? p : { ...p, price };
  });
}

// --- PJUTS -------------------------------------------------------------------------

export function applyPjutsPriceOverrides(
  pkgs: PJUTSPackage[],
  overrides: PackagePriceOverrides | null | undefined
): PJUTSPackage[] {
  if (!hasOverrides(overrides) || !pkgs) return pkgs;
  return pkgs.map((p) => {
    const price = pick(overrides!, `pjuts-${p.wattage}w`);
    return price === undefined ? p : { ...p, price };
  });
}

// --- Maintenance (src/app/maintenance/MaintenancePage.tsx — 5 layanan) ---------------

export const MAINTENANCE_PACKAGE_KEYS = [
  "maint-rutin",
  "maint-tahunan",
  "maint-emergency",
  "maint-audit",
  "maint-retrofit",
] as const;

export function applyMaintenancePriceOverrides<T extends { price: number }>(
  services: T[],
  overrides: PackagePriceOverrides | null | undefined
): T[] {
  if (!hasOverrides(overrides) || !services) return services;
  return services.map((s, i) => {
    const price = pick(overrides!, MAINTENANCE_PACKAGE_KEYS[i] ?? "");
    return price === undefined ? s : { ...s, price };
  });
}

// --- Cache lokal (client) -----------------------------------------------------------

const LS_PACKAGE_PRICES = "jmse_v6_package_prices";

/** Simpan snapshot harga paket ke localStorage (offline fallback). */
export function savePackagePricesCache(overrides: PackagePriceOverrides): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(LS_PACKAGE_PRICES, JSON.stringify(overrides));
  } catch {
    // kuota penuh / private mode — abaikan
  }
}

/** Ambil snapshot harga paket dari localStorage (boleh kosong). */
export function loadPackagePricesCache(): PackagePriceOverrides {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(LS_PACKAGE_PRICES);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    const out: PackagePriceOverrides = {};
    for (const [k, v] of Object.entries(parsed)) {
      const n = Number(v);
      if (k && isFinite(n) && n > 0) out[k] = n;
    }
    return out;
  } catch {
    return {};
  }
}

/** Bersihkan cache harga paket. */
export function clearPackagePricesCache(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(LS_PACKAGE_PRICES);
  } catch {
    // abaikan
  }
}
