/**
 * Pricing API Client — communicates with Google Sheets via /api/pricing
 *
 * All calls are proxied through Next.js API route to keep the
 * Google Apps Script API key secret (server-side only).
 */

const API_BASE = "/api/pricing";

export interface RemotePricingData {
  // Komponen
  panelWattage: number;
  panelPerUnit: number;
  mountingPerPanel: number;
  carportPerKwp: number;
  bosPerPanel: number;
  spdGroundingPerSystem: number;
  laborPerPanel: number;
  laborInverterPerUnit: number;
  laborBatteryPerKwh: number;
  batteryPerKwh: number;
  bosBatteryPerKwh: number;
  surveyDesignFee: number;
  commissioningFee: number;
  logisticsPerPanel: number;
  monitoringBasic: number;
  monitoringStandard: number;
  monitoringIndustrial: number;
  // Inverter
  inv3k6: number;
  inv6k: number;
  inv8k: number;
  inv10k: number;
  inv3p10k: number;
  inv3p15k: number;
  inv3p20k: number;
  // Pengaturan
  marginPct: number;
  ppnPct: number;
  pshHours: number;
  efficiency: number;
}

/**
 * Respons lengkap /api/pricing.
 * - data: harga komponen/inverter/pengaturan (flat, kompatibel v1)
 * - packages: harga final per paket dari tab "Packages" di Sheets
 *   (kolom "Harga Manual" bila diisi, jika tidak "Harga Auto" dari BOM)
 * - capacities: kapasitas kWp per paket dari kolom "KAPASITAS (kWp)"
 *   tab Packages (jumlah panel BOM × panelWattage, atau manual).
 */
export interface RemotePricingPayload {
  success: boolean;
  data?: RemotePricingData;
  packages?: Record<string, number>;
  capacities?: Record<string, number>;
  updatedAt?: string;
}

/**
 * Fetch respons penuh /api/pricing (komponen + harga per paket).
 * Returns null if API not configured or request fails.
 */
export async function fetchRemotePricingPayload(): Promise<RemotePricingPayload | null> {
  try {
    const res = await fetch(API_BASE, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    return (await res.json()) as RemotePricingPayload;
  } catch {
    // Network error, timeout, or API not configured — fall back gracefully
    return null;
  }
}

/**
 * Fetch pricing data from Google Sheets via /api/pricing proxy.
 * Returns null if API not configured or request fails.
 */
export async function fetchRemotePricing(): Promise<RemotePricingData | null> {
  try {
    const res = await fetch(API_BASE, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;

    const json = await res.json();
    if (!json.success || !json.data) return null;

    return json.data as RemotePricingData;
  } catch {
    // Network error, timeout, or API not configured — fall back gracefully
    return null;
  }
}

/**
 * Push pricing data to Google Sheets via /api/pricing proxy.
 * Returns true on success, false on failure.
 */
export async function pushRemotePricing(
  data: Record<string, number>
): Promise<boolean> {
  try {
    const res = await fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return false;

    const json = await res.json();
    return json.success === true;
  } catch {
    return false;
  }
}
