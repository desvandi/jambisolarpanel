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

function toNumber(v: unknown): number | undefined {
  // Eksplisit per brief Bagian B:
  // - null/undefined, boolean, object/array, dan tipe lainnya -> ditolak.
  // - String kosong / spasi saja -> ditolak (bukan dianggap "bernilai 0").
  // - NaN dan (±)Infinity -> ditolak (wajib berhingga).
  // - String numerik (mis. "0", "12.5") tetap diterima — Apps Script dapat
  //   mengirim angka sebagai string.
  if (v === null || v === undefined) return undefined;
  if (typeof v === "number") return Number.isFinite(v) ? v : undefined;
  if (typeof v === "string") {
    const s = v.trim();
    if (s === "") return undefined;
    const n = Number(s);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

/**
 * Semantik minimum mengikuti metadata field (bukan hardcoded):
 * - `min` eksplisit (mis. 0): nilai SAMA dengan min DITERIMA
 *   (marginPct = 0 / ppnPct = 0 valid), di bawah min ditolak.
 * - tanpa `min`: field wajib positif (> 0) — nilai 0 ditolak.
 * Angka tidak berhingga selalu ditolak (toNumber sudah menyaring,
 * pemeriksaan di sini menjaga eksplisit jika dipakai ulang).
 */
function isInvalidNumber(n: number | undefined, min: number | undefined): boolean {
  if (n === undefined || !Number.isFinite(n)) return true;
  return min === undefined ? n <= 0 : n < min;
}

/**
 * Field harga komponen wajib.
 * `min` opsional: tanpa `min` = wajib > 0; `min: 0` = nilai 0 sah.
 */
const COMPONENT_FIELDS: Array<{ key: keyof ComponentPrices; min?: number }> = [
  { key: "panelWattage" },
  { key: "panelPerUnit", min: 0 },
  { key: "mountingPerPanel", min: 0 },
  { key: "carportPerKwp", min: 0 },
  { key: "bosPerPanel", min: 0 },
  { key: "spdGroundingPerSystem", min: 0 },
  { key: "laborPerPanel", min: 0 },
  { key: "laborInverterPerUnit", min: 0 },
  { key: "laborBatteryPerKwh", min: 0 },
  { key: "batteryPerKwh", min: 0 },
  { key: "bosBatteryPerKwh", min: 0 },
  { key: "surveyDesignFee", min: 0 },
  { key: "commissioningFee", min: 0 },
  { key: "logisticsPerPanel", min: 0 },
  { key: "monitoringBasic", min: 0 },
  { key: "monitoringStandard", min: 0 },
  { key: "monitoringIndustrial", min: 0 },
];

const INVERTER_FIELDS: Array<keyof InverterPrices> = [
  "inv3k6", "inv6k", "inv8k", "inv10k", "inv3p10k", "inv3p15k", "inv3p20k",
];

/** Field pengaturan wajib. margin/pajak BOLEH 0 (kontrak sistem). */
const SETTING_FIELDS: Array<{ key: keyof PricingSettings; min?: number }> = [
  { key: "marginPct", min: 0 },
  { key: "ppnPct", min: 0 },
  { key: "pshHours" },
  { key: "efficiency" },
];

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
  const missing: string[] = [];

  const components = {} as ComponentPrices;
  for (const f of COMPONENT_FIELDS) {
    const n = toNumber(data[f.key]);
    if (n !== undefined && !isInvalidNumber(n, f.min)) {
      components[f.key] = n;
    } else {
      missing.push(String(f.key));
    }
  }

  const inverters = {} as InverterPrices;
  for (const k of INVERTER_FIELDS) {
    const n = toNumber(data[k]);
    if (n !== undefined && !isInvalidNumber(n, undefined)) {
      inverters[k] = n;
    } else {
      missing.push(k);
    }
  }

  const settings = {} as PricingSettings;
  for (const f of SETTING_FIELDS) {
    const n = toNumber(data[f.key]);
    if (n !== undefined && !isInvalidNumber(n, f.min)) {
      settings[f.key] = n;
    } else {
      missing.push(String(f.key));
    }
  }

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
