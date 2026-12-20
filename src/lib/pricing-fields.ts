/* ============================================================
   PRICING FIELDS — SATU SUMBER metadata field harga + validasi
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   Dipakai bersama oleh tiga jalur baca harga agar semantik nilai
   (terutama nilai 0 yang sah) TIDAK berbeda antar konsumen:
   - src/lib/server/pricing-source.ts (katalog PDF — fail-closed)
   - src/lib/server-pricing.ts (Server Component — fallback default)
   - src/lib/pricing.ts (client /kalibrasi-harga — fallback default)

   Semantik minimum (mengikuti metadata field, bukan hardcode per file):
   - `min: 0`  -> nilai 0 SAH (mis. marginPct = 0, komisi = 0);
                  di bawah 0 (negatif) DITOLAK.
   - tanpa min -> field wajib positif (> 0); nilai 0 DITOLAK.
   - null/undefined/boolean/object/array -> ditolak.
   - String kosong / spasi -> ditolak (BUKAN dianggap 0 — sel kosong
     pada tab Pricing tidak boleh diam-diam menjadi nol).
   - NaN / ±Infinity -> ditolak (wajib berhingga).
   - String numerik ("0", "12.5") diterima — Apps Script dapat
     mengirim angka sebagai string.

   Konsumen fail-closed (katalog PDF): field hilang/tidak valid ->
   error terstruktur, PDF ditolak.
   Konsumen resilien (halaman publik): field hilang/tidak valid ->
   fallback ke default statis (harga tetap tampil), VIA FUNGSI YANG
   SAMA — satu definisi validitas untuk semua jalur.
   ============================================================ */

/** Aturan satu field numerik pada tab Pricing. */
export interface NumericFieldRule {
  /** Key field (identik key tab Pricing / payload Apps Script). */
  key: string;
  /** Minimum sah. `0` = nilai 0 valid; `undefined` = wajib > 0. */
  min?: number;
}

/**
 * Field harga komponen (tab Pricing) yang wajib tersedia.
 * Semua komponen `min: 0` — nilai 0 sah (mis. komisi/promo dihapus),
 * NEGATIF tidak sah. `panelWattage` wajib > 0 (panel 0 Wp tak masuk
 * akal dan membatalkan seluruh perhitungan kapasitas).
 */
export const COMPONENT_FIELD_RULES: readonly NumericFieldRule[] = [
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
] as const;

/** Field inverter (tab Pricing) — wajib > 0. */
export const INVERTER_FIELD_RULES: readonly NumericFieldRule[] = [
  { key: "inv3k6" },
  { key: "inv6k" },
  { key: "inv8k" },
  { key: "inv10k" },
  { key: "inv3p10k" },
  { key: "inv3p15k" },
  { key: "inv3p20k" },
] as const;

/**
 * Field pengaturan (tab Pricing). margin/PPN BOLEH 0 (kontrak sistem —
 * margin 0 = jual seharga HPP); pshHours & efficiency wajib > 0.
 */
export const SETTING_FIELD_RULES: readonly NumericFieldRule[] = [
  { key: "marginPct", min: 0 },
  { key: "ppnPct", min: 0 },
  { key: "pshHours" },
  { key: "efficiency" },
] as const;

/**
 * Konversi nilai apa pun menjadi angka berhingga, atau undefined bila
 * tidak sah. Lihat semantik lengkap di header modul.
 */
export function toNumber(v: unknown): number | undefined {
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
 * Validasi angka terhadap aturan minimum:
 * - `min === 0`    -> n >= 0 sah (0 diterima, negatif ditolak)
 * - `min undefined`-> wajib n > 0
 * Angka tidak berhenti (non-finite) selalu tidak valid.
 */
export function isValidNumber(n: number | undefined, min?: number): boolean {
  if (n === undefined || !Number.isFinite(n)) return false;
  return min === undefined ? n > 0 : n >= min;
}

/** Validasi angka terhadap aturan field lengkap (type guard). */
export function isValidByRule(n: number | undefined, rule: NumericFieldRule): n is number {
  return isValidNumber(n, rule.min);
}

/**
 * Parse sekumpulan field dari sumber (payload Apps Script) sesuai
 * aturan. Mengembalikan nilai yang valid + daftar field hilang/tidak
 * valid (untuk konsumen fail-closed yang melaporkan error lengkap).
 */
export function parseFieldsByRules(
  source: Record<string, unknown>,
  rules: readonly NumericFieldRule[]
): { values: Record<string, number>; missing: string[] } {
  const values: Record<string, number> = {};
  const missing: string[] = [];
  for (const rule of rules) {
    const n = toNumber(source[rule.key]);
    if (isValidByRule(n, rule)) {
      values[rule.key] = n;
    } else {
      missing.push(rule.key);
    }
  }
  return { values, missing };
}

/**
 * Ambil satu field valid dari sumber; jatuh ke `fallback` bila
 * hilang/tidak valid. (Untuk konsumen resilien — halaman publik.)
 */
export function fieldOrFallback(
  source: Record<string, unknown>,
  rule: NumericFieldRule,
  fallback: number
): number {
  const n = toNumber(source[rule.key]);
  return isValidByRule(n, rule) ? n : fallback;
}

/**
 * Bangun record lengkap dari sumber mengikuti aturan; field yang
 * hilang/tidak valid memakai nilai dari `fallback` (default statis).
 * `fallback` juga menjadi acuan kunci — hanya field pada `rules`
 * yang ditulis (field asing diabaikan).
 */
export function buildFallbackRecord<T extends object>(
  source: Record<string, unknown>,
  rules: readonly NumericFieldRule[],
  fallback: T
): T {
  const out: Record<string, number> = {};
  const fallbackRecord = fallback as Record<string, number>;
  for (const rule of rules) {
    out[rule.key] = fieldOrFallback(source, rule, fallbackRecord[rule.key]);
  }
  return out as T;
}
