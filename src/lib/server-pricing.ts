/* ============================================================
   SERVER PRICING — fetch Google Apps Script dari Server Component
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   Dipakai halaman server (async) untuk render harga live tanpa JS
   tambahan di client. Data di-cache ISR 60 detik (fetch revalidate)
   sehingga origin Apps Script paling kena 1x/menit per instance.

   JANGAN diimpor dari komponen client — untuk client gunakan
   use-live-package-prices.ts (lewat /api/pricing).
   ============================================================ */

import {
  defaultComponentPrices,
  defaultInverterPrices,
  defaultSettings,
  type ComponentPrices,
  type InverterPrices,
  type PricingSettings,
  type PackageCapacityOverrides,
} from "./pricing";
import type { PackagePriceOverrides } from "./package-prices";

/** Seluruh data harga dari Spreadsheet (komponen + harga per paket). */
export interface ServerPricing {
  components: ComponentPrices;
  inverters: InverterPrices;
  settings: PricingSettings;
  packages: PackagePriceOverrides;
  /** Kapasitas kWp per paket (kolom "KAPASITAS (kWp)" tab Packages) — jumlah panel BOM × panelWattage, atau manual. Kosong = pakai hitungan kode. */
  capacities: PackageCapacityOverrides;
}

/** Cache ISR untuk fetch Apps Script (detik). */
export const PRICING_REVALIDATE_SECONDS = 60;

function num(v: unknown, fallback: number): number {
  const n = Number(v);
  return isFinite(n) && n > 0 ? n : fallback;
}

/**
 * Ambil pricing dari Google Sheets untuk Server Component.
 * Resilien: bila env belum diset / Apps Script gagal / tab Packages
 * belum ada, kembalikan nilai default dari source code — halaman
 * tetap ter-render (harga statis, perilaku lama).
 */
export async function getServerPricing(): Promise<ServerPricing> {
  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  const apiKey = process.env.GOOGLE_SCRIPT_API_KEY;

  if (!scriptUrl) {
    return {
      components: { ...defaultComponentPrices },
      inverters: { ...defaultInverterPrices },
      settings: { ...defaultSettings },
      packages: {},
      capacities: {},
    };
  }

  try {
    const res = await fetch(`${scriptUrl}?key=${encodeURIComponent(apiKey ?? "")}`, {
      next: { revalidate: PRICING_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`Apps Script HTTP ${res.status}`);

    const json = (await res.json()) as {
      success?: boolean;
      data?: Record<string, unknown>;
      packages?: Record<string, unknown>;
      capacities?: Record<string, unknown>;
    };
    if (!json?.success || !json.data) throw new Error("Respons Apps Script tidak valid");

    const d = json.data;
    const packages: PackagePriceOverrides = {};
    if (json.packages && typeof json.packages === "object") {
      for (const [k, v] of Object.entries(json.packages)) {
        const n = Number(v);
        if (k && isFinite(n) && n > 0) packages[k] = n;
      }
    }

    const capacities: PackageCapacityOverrides = {};
    if (json.capacities && typeof json.capacities === "object") {
      for (const [k, v] of Object.entries(json.capacities)) {
        const n = Number(v);
        if (k && isFinite(n) && n > 0) capacities[k] = n;
      }
    }

    return {
      components: {
        panelWattage: num(d.panelWattage, defaultComponentPrices.panelWattage),
        panelPerUnit: num(d.panelPerUnit, defaultComponentPrices.panelPerUnit),
        mountingPerPanel: num(d.mountingPerPanel, defaultComponentPrices.mountingPerPanel),
        carportPerKwp: num(d.carportPerKwp, defaultComponentPrices.carportPerKwp),
        bosPerPanel: num(d.bosPerPanel, defaultComponentPrices.bosPerPanel),
        spdGroundingPerSystem: num(d.spdGroundingPerSystem, defaultComponentPrices.spdGroundingPerSystem),
        laborPerPanel: num(d.laborPerPanel, defaultComponentPrices.laborPerPanel),
        laborInverterPerUnit: num(d.laborInverterPerUnit, defaultComponentPrices.laborInverterPerUnit),
        laborBatteryPerKwh: num(d.laborBatteryPerKwh, defaultComponentPrices.laborBatteryPerKwh),
        batteryPerKwh: num(d.batteryPerKwh, defaultComponentPrices.batteryPerKwh),
        bosBatteryPerKwh: num(d.bosBatteryPerKwh, defaultComponentPrices.bosBatteryPerKwh),
        surveyDesignFee: num(d.surveyDesignFee, defaultComponentPrices.surveyDesignFee),
        commissioningFee: num(d.commissioningFee, defaultComponentPrices.commissioningFee),
        logisticsPerPanel: num(d.logisticsPerPanel, defaultComponentPrices.logisticsPerPanel),
        monitoringBasic: num(d.monitoringBasic, defaultComponentPrices.monitoringBasic),
        monitoringStandard: num(d.monitoringStandard, defaultComponentPrices.monitoringStandard),
        monitoringIndustrial: num(d.monitoringIndustrial, defaultComponentPrices.monitoringIndustrial),
      },
      inverters: {
        inv3k6: num(d.inv3k6, defaultInverterPrices.inv3k6),
        inv6k: num(d.inv6k, defaultInverterPrices.inv6k),
        inv8k: num(d.inv8k, defaultInverterPrices.inv8k),
        inv10k: num(d.inv10k, defaultInverterPrices.inv10k),
        inv3p10k: num(d.inv3p10k, defaultInverterPrices.inv3p10k),
        inv3p15k: num(d.inv3p15k, defaultInverterPrices.inv3p15k),
        inv3p20k: num(d.inv3p20k, defaultInverterPrices.inv3p20k),
      },
      settings: {
        marginPct: num(d.marginPct, defaultSettings.marginPct),
        ppnPct: num(d.ppnPct, defaultSettings.ppnPct),
        pshHours: num(d.pshHours, defaultSettings.pshHours),
        efficiency: num(d.efficiency, defaultSettings.efficiency),
      },
      packages,
      capacities,
    };
  } catch {
    // Fallback total — harga statis dari source code (perilaku lama).
    return {
      components: { ...defaultComponentPrices },
      inverters: { ...defaultInverterPrices },
      settings: { ...defaultSettings },
      packages: {},
      capacities: {},
    };
  }
}
