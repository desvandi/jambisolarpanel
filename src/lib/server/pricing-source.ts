/* ============================================================
   PRICING SOURCE (server-only) — akses LANGSUNG ke Apps Script
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   Khusus proses KATALOG PDF (dan kebutuhan "fresh read" lain):
   - Membaca GOOGLE_SCRIPT_URL + GOOGLE_SCRIPT_API_KEY langsung
     (konfigurasi rahasia yang sama dengan /api/pricing — TIDAK
     membuat env baru).
   - fetch cache: "no-store" — TIDAK memakai /api/pricing (yang
     di-cache Vercel CDN s-maxage 60 & punya stale fallback
     `lastGood`), sehingga mustahil snapshot lama dikembalikan
     sebagai "data terbaru".
   - TIDAK ADA silent fallback: bila sumber gagal / struktur tidak
     sesuai, error terstruktur dilempar ke pemanggil — endpoint
     katalog wajib menolak membuat PDF, bukan memakai harga default.

   JANGAN mengimpor modul ini dari komponen client.
   ============================================================ */

import type { ComponentPrices, InverterPrices, PricingSettings } from "../pricing";
import type { PackagePriceOverrides } from "../package-prices";
import type { PackageCapacityOverrides } from "../pricing";
import {
  COMPONENT_FIELD_RULES,
  INVERTER_FIELD_RULES,
  SETTING_FIELD_RULES,
  parseFieldsByRules,
  toNumber,
} from "../pricing-fields";

/** Bentuk respons Apps Script ( doGet / Code.gs v2.3+ ). */
interface AppsScriptPayload {
  success?: boolean;
  data?: Record<string, unknown>;
  packages?: Record<string, unknown>;
  capacities?: Record<string, unknown>;
  updatedAt?: string;
  error?: string;
}

/** Payload harga terverifikasi dari sumber pusat. */
export interface FreshPricingSnapshot {
  components: ComponentPrices;
  inverters: InverterPrices;
  settings: PricingSettings;
  packages: PackagePriceOverrides;
  capacities: PackageCapacityOverrides;
  /**
   * Waktu pembaruan pada sumber pusat (Apps Script `updatedAt` — waktu
   * respons dibuat, BUKAN waktu admin terakhir mengubah harga; jangan
   * disajikan sebagai "terakhir diubah admin").
   */
  sourceUpdatedAt?: string;
  /** Waktu server berhasil mengambil data (ISO). */
  sourceFetchedAt: string;
}

/** Error terstruktur — dipakai endpoint katalog untuk menolak generasi. */
export class PricingSourceError extends Error {
  readonly reason:
    | "not_configured"
    | "http_error"
    | "bad_json"
    | "invalid_shape"
    | "timeout";

  constructor(reason: PricingSourceError["reason"], message: string) {
    super(message);
    this.name = "PricingSourceError";
    this.reason = reason;
  }
}

// toNumber & semantik min (0 sah / tanpa min wajib > 0) kini menjadi
// SATU SUMBER di src/lib/pricing-fields.ts — dipakai bersama oleh
// pricing-source (katalog, fail-closed), server-pricing (halaman publik,
// fallback default) dan pricing.ts (client kalibrasi).

/**
 * Ambil snapshot harga TERBARU langsung dari Apps Script (Google Sheets).
 * Tanpa cache, tanpa fallback — gagal = PricingSourceError.
 */
export async function fetchFreshPricing(): Promise<FreshPricingSnapshot> {
  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  const apiKey = process.env.GOOGLE_SCRIPT_API_KEY;

  if (!scriptUrl) {
    throw new PricingSourceError(
      "not_configured",
      "Sumber harga belum dikonfigurasi di server."
    );
  }

  let payload: AppsScriptPayload;
  try {
    const res = await fetch(
      `${scriptUrl}?key=${encodeURIComponent(apiKey || "")}`,
      {
        cache: "no-store",
        // Apps Script terukur ± 2,6 s; 15 s memberi ruang cukup.
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!res.ok) {
      throw new PricingSourceError(
        "http_error",
        `Sumber harga merespons ${res.status}.`
      );
    }

    const text = await res.text();
    try {
      payload = JSON.parse(text) as AppsScriptPayload;
    } catch {
      throw new PricingSourceError("bad_json", "Respons sumber harga tidak valid.");
    }
  } catch (err) {
    if (err instanceof PricingSourceError) throw err;
    if (err instanceof Error && err.name === "TimeoutError") {
      throw new PricingSourceError("timeout", "Sumber harga tidak merespons (timeout).");
    }
    throw new PricingSourceError("http_error", "Sumber harga tidak dapat diakses.");
  }

  const data = payload.data;
  if (
    !payload.success ||
    !data ||
    typeof data !== "object" ||
    !payload.packages ||
    typeof payload.packages !== "object"
  ) {
    throw new PricingSourceError("invalid_shape", "Struktur data sumber harga tidak dikenali.");
  }

  // --- Validasi field wajib (komponen / inverter / pengaturan) ---
  // Aturan & konversi angka: src/lib/pricing-fields.ts (satu sumber).
  const componentsParsed = parseFieldsByRules(data, COMPONENT_FIELD_RULES);
  const invertersParsed = parseFieldsByRules(data, INVERTER_FIELD_RULES);
  const settingsParsed = parseFieldsByRules(data, SETTING_FIELD_RULES);
  const missing = [
    ...componentsParsed.missing,
    ...invertersParsed.missing,
    ...settingsParsed.missing,
  ];

  const components = componentsParsed.values as unknown as ComponentPrices;
  const inverters = invertersParsed.values as unknown as InverterPrices;
  const settings = settingsParsed.values as unknown as PricingSettings;

  if (missing.length > 0) {
    throw new PricingSourceError(
      "invalid_shape",
      `Data sumber tidak lengkap: ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? ", …" : ""}.`
    );
  }

  // --- Harga final per paket (angka > 0 saja) ---
  const packages: PackagePriceOverrides = {};
  for (const [k, v] of Object.entries(payload.packages)) {
    const n = toNumber(v);
    if (k && n !== undefined && n > 0) packages[k] = n;
  }
  if (Object.keys(packages).length === 0) {
    throw new PricingSourceError("invalid_shape", "Daftar harga paket kosong.");
  }

  // --- Kapasitas per paket (opsional; valid bila > 0) ---
  const capacities: PackageCapacityOverrides = {};
  for (const [k, v] of Object.entries(payload.capacities ?? {})) {
    const n = toNumber(v);
    if (k && n !== undefined && n > 0) capacities[k] = n;
  }

  return {
    components,
    inverters,
    settings,
    packages,
    capacities,
    sourceUpdatedAt:
      typeof payload.updatedAt === "string" ? payload.updatedAt : undefined,
    sourceFetchedAt: new Date().toISOString(),
  };
}
