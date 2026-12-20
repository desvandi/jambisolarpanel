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
import {
  COMPONENT_FIELD_RULES,
  INVERTER_FIELD_RULES,
  SETTING_FIELD_RULES,
  buildFallbackRecord,
} from "./pricing-fields";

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

// Perubahan penting (revisi pricing Des 2026): pengganti num() lama yang
// menolak nilai 0 (`n > 0`). Semantik kini SATU SUMBER di pricing-fields:
// - field `min: 0` (marginPct, ppnPct, seluruh harga komponen) -> nilai 0
//   SAH dan dipakai apa adanya (margin 0 = kontrak sistem yang sah);
// - field tanpa min (panelWattage, inverter, pshHours, efficiency) -> wajib
//   > 0, nilai 0/negatif/kosong jatuh ke default;
// - sel kosong / non-numerik -> default (resilien, halaman tetap render).
// Sebelumnya marginPct = 0 di Sheets diam-diam menjadi 35 di halaman
// publik (katalog PDF sudah benar memakai 0) — inkonsistensi itu ditutup.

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

    // Validitas field = src/lib/pricing-fields.ts (satu sumber bersama
    // katalog PDF & client kalibrasi); fallback = default statis pricing.ts.
    const components = buildFallbackRecord(
      d,
      COMPONENT_FIELD_RULES,
      defaultComponentPrices
    );
    const inverters = buildFallbackRecord(
      d,
      INVERTER_FIELD_RULES,
      defaultInverterPrices
    );
    const settings = buildFallbackRecord(
      d,
      SETTING_FIELD_RULES,
      defaultSettings
    );

    return {
      components,
      inverters,
      settings,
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
