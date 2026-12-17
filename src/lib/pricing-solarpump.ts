/* ============================================================
   SOLAR PUMP PRICING — PT. Jaya Mandiri Smart Energy
   Pompa Air Tenaga Surya untuk Irigasi & Pertanian

   Dua varian per kapasitas (v2.2):
   - Non-Hybrid (DC)  : pompa submersible DC + panel + MPPT
                        controller — hanya bekerja saat matahari
                        bersinar (day-only), 100% tanpa listrik PLN.
   - Hybrid           : pompa + inverter hybrid (solar + PLN 220V)
                        — operasi 24 jam; malam hari via PLN
                        (baterai opsional lewat survei).

   Kapasitas panel paket mengikuti tab "Packages" Spreadsheet:
   jumlah panel (tab BOM) × wattase panel (key panelWattage di tab
   Pricing) — lihat applySolarPumpCapacity().
   ============================================================ */

/** Varian paket pompa surya. */
export type SolarPumpVariant = "dc" | "hybrid";

export interface SolarPumpPackage {
  /** Key stabil di tab "Packages" Spreadsheet — "pump-1hp" / "pump-1hp-hybrid" dst. */
  pkgKey: string;
  /** Varian: "dc" = Non-Hybrid (hanya siang), "hybrid" = operasi 24 jam. */
  variant: SolarPumpVariant;
  name: string;
  hp: number;
  /** Jumlah panel surya dalam paket (mengikuti tab BOM di Spreadsheet). */
  panelCount: number;
  /** Wattase per panel (snapshot 650 Wp; diperbarui live dari Spreadsheet). */
  panelWattage: number;
  /** Total kapasitas panel dalam Wp (panelCount × panelWattage). */
  panelKwp: number;
  price: number;
  pump: string;
  panel: string;
  controller: string;
  flowRate: string;
  maxHead: string;
  features: string[];
  desc: string;
}

/** Label tampilan varian — dipakai toggle & kartu. */
export const SOLAR_PUMP_VARIANT_LABEL: Record<SolarPumpVariant, string> = {
  dc: "Non-Hybrid",
  hybrid: "Hybrid",
};

/** Fitur bersama kedua varian. */
const COMMON_FEATURES = [
  "Auto-dry run protection",
  "Stainless steel body",
  "Garansi pompa 2 tahun",
  "Gratis instalasi",
];

const DC_FEATURES = ["MPPT controller", "Day-only operation (siang hari)", ...COMMON_FEATURES];

const HYBRID_FEATURES = [
  "Inverter hybrid solar + PLN",
  "Operasi 24 jam (malam via PLN)",
  "Siap tambah baterai (opsional)",
  ...COMMON_FEATURES,
];

const DC_DESC = [
  "Ideal untuk kebutuhan air rumah tangga, taman kecil, kolam ikan, dan irigasi lahan kecil < 1 hektar.",
  "Cocok untuk irigasi sawit kecil (1-2 hektar), pertanian sayuran, peternakan skala menengah.",
  "Solusi irigasi kebun sawit 2-4 hektar, kebun karet, perkebunan skala menengah.",
  "Irigasi perkebunan besar 5-10 hektar, supply air untuk pabrik mini, kebutuhan industrial ringan.",
];

const HYBRID_DESC = [
  "Untuk rumah tangga yang butuh pasokan air stabil seharian (termasuk sore/malam) — tanpa bergantung jam matahari.",
  "Untuk lahan 1-2 hektar yang butuh pengairan pagi dan sore; malam hari otomatis lanjut via PLN.",
  "Untuk kebun 2-4 hektar dengan jadwal pengairan fleksibel — kapasitas pompa penuh 24 jam.",
  "Untuk perkebunan besar & pabrik mini yang butuh pasokan air kontinu setiap hari, setiap jam.",
];

interface TierSpec {
  hp: number;
  hpLabel: string;
  panelCount: number;
  flowRate: string;
  maxHead: string;
}

/**
 * Kapasitas & jumlah panel per tier — sinkron dengan tab "BOM" Spreadsheet
 * (google-apps-script/Code.gs, const BOM_DATA) per 2026-12-17:
 *   1 HP = 2 panel • 1,5 HP = 3 panel • 2 HP = 4 panel • 3 HP = 6 panel.
 * Jika owner mengubah qty panel di BOM, jumlah panel (dan kapasitas Wp) di
 * halaman otomatis mengikuti lewat applySolarPumpCapacity — perbarui nilai
 * fallback di sini agar mode tanpa Spreadsheet tetap konsisten.
 */
const TIER_SPECS: TierSpec[] = [
  { hp: 1, hpLabel: "1", panelCount: 2, flowRate: "1-2 m³/jam", maxHead: "30 meter" },
  { hp: 1.5, hpLabel: "1.5", panelCount: 3, flowRate: "2-4 m³/jam", maxHead: "45 meter" },
  { hp: 2, hpLabel: "2", panelCount: 4, flowRate: "4-6 m³/jam", maxHead: "60 meter" },
  { hp: 3, hpLabel: "3", panelCount: 6, flowRate: "6-10 m³/jam", maxHead: "80 meter" },
];

function makePump(t: TierSpec, price: number, variant: SolarPumpVariant, tierIndex: number): SolarPumpPackage {
  const isHybrid = variant === "hybrid";
  return {
    pkgKey: `pump-${t.hpLabel}hp${isHybrid ? "-hybrid" : ""}`,
    variant,
    name: `Solar Pump ${t.hpLabel} HP${isHybrid ? " Hybrid" : ""}`,
    hp: t.hp,
    panelCount: t.panelCount,
    panelWattage: 650,
    panelKwp: t.panelCount * 650,
    price,
    pump: `Pompa Submersible ${t.hpLabel} HP`,
    panel: `${t.panelCount}× Panel Surya 650Wp`,
    controller: isHybrid
      ? "Inverter Hybrid Pump (Solar + PLN)"
      : "MPPT Solar Pump Controller",
    flowRate: t.flowRate,
    maxHead: t.maxHead,
    features: isHybrid ? HYBRID_FEATURES : DC_FEATURES,
    desc: (isHybrid ? HYBRID_DESC : DC_DESC)[tierIndex],
  };
}

/** Harga fallback Non-Hybrid — snapshot harga final tab "Packages" Spreadsheet per 2026-12-17. */
const DC_PRICES = [19_200_000, 24_900_000, 30_600_000, 44_800_000];

/** Harga fallback Hybrid — snapshot harga final tab "Packages" Spreadsheet per 2026-12-17. */
const HYBRID_PRICES = [23_700_000, 29_400_000, 35_100_000, 49_300_000];

/** Paket Non-Hybrid (DC) — hanya siang hari, tanpa listrik PLN. */
export const solarPumpPackages: SolarPumpPackage[] = TIER_SPECS.map((t, i) =>
  makePump(t, DC_PRICES[i], "dc", i)
);

/** Paket Hybrid — operasi 24 jam (siang surya + malam PLN via inverter hybrid). */
export const solarPumpHybridPackages: SolarPumpPackage[] = TIER_SPECS.map((t, i) =>
  makePump(t, HYBRID_PRICES[i], "hybrid", i)
);

/**
 * Kapasitas & JUMLAH PANEL dinamis — label panel, jumlah panel, dan total Wp
 * mengikuti Spreadsheet: wattase panel (key panelWattage, mis. 740 Wp) atau
 * kolom "KAPASITAS (kWp)" tab Packages bila terisi manual. Kapasitas di
 * Spreadsheet = jumlah panel BOM × wattase panel, sehingga jumlah panel
 * diturunkan kembali: panelCount = kapasitas (Wp) ÷ wattase — halaman selalu
 * menampilkan jumlah panel yang sama dengan tab BOM, apa pun qty di sana.
 */
export function applySolarPumpCapacity(
  pkgs: SolarPumpPackage[],
  panelWattage: number,
  capacities?: Record<string, number>
): SolarPumpPackage[] {
  if (!pkgs) return pkgs;
  const watt = isFinite(panelWattage) && panelWattage > 0 ? panelWattage : 650;
  return pkgs.map((p) => {
    const override = capacities?.[p.pkgKey];
    const hasOverride = typeof override === "number" && isFinite(override) && override > 0;
    const totalWp = hasOverride ? Math.round(override * 1000) : p.panelCount * watt;
    // Jumlah panel diturunkan dari kapasitas BOM agar label selalu == Spreadsheet.
    const panelCount = hasOverride
      ? Math.max(1, Math.round(totalWp / watt))
      : p.panelCount;
    return {
      ...p,
      panelCount,
      panelWattage: watt,
      panelKwp: panelCount * watt,
      panel: `${panelCount}× Panel Surya ${watt}Wp`,
    };
  });
}
