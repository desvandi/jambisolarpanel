/* ============================================================
   Unit test — pricing-fields: SATU SUMBER semantik nilai harga.
   Skenario brief §6A (pricing): nilai nol sah, kosong, negatif,
   tipe salah, string numerik, batas kewajaran.
   ============================================================ */

import { describe, expect, it } from "vitest";
import {
  COMPONENT_FIELD_RULES,
  INVERTER_FIELD_RULES,
  SETTING_FIELD_RULES,
  buildFallbackRecord,
  fieldOrFallback,
  isValidNumber,
  parseFieldsByRules,
  toNumber,
} from "./pricing-fields";

describe("toNumber — konversi & penolakan tipe", () => {
  it("Angka berhingga diterima apa adanya (termasuk 0)", () => {
    expect(toNumber(0)).toBe(0);
    expect(toNumber(1_850_000)).toBe(1_850_000);
    expect(toNumber(-5)).toBe(-5); // konversi saja; validitas via aturan min
  });

  it("String numerik diterima ('0', '12.5', ' 3 ')", () => {
    expect(toNumber("0")).toBe(0);
    expect(toNumber("12.5")).toBe(12.5);
    expect(toNumber(" 3 ")).toBe(3);
  });

  it("String kosong / spasi DITOLAK — kosong bukan nol", () => {
    expect(toNumber("")).toBeUndefined();
    expect(toNumber("   ")).toBeUndefined();
  });

  it("null/undefined/boolean/object DITOLAK", () => {
    expect(toNumber(null)).toBeUndefined();
    expect(toNumber(undefined)).toBeUndefined();
    expect(toNumber(true)).toBeUndefined();
    expect(toNumber({ v: 1 })).toBeUndefined();
    expect(toNumber([1])).toBeUndefined();
  });

  it("NaN dan ±Infinity DITOLAK (wajib berhingga)", () => {
    expect(toNumber(NaN)).toBeUndefined();
    expect(toNumber(Infinity)).toBeUndefined();
    expect(toNumber(-Infinity)).toBeUndefined();
    expect(toNumber("NaN")).toBeUndefined();
    expect(toNumber("Infinity")).toBeUndefined();
  });
});

describe("isValidNumber — semantik minimum mengikuti aturan", () => {
  it("min: 0 -> nilai 0 SAH (marginPct 0, komisi 0)", () => {
    expect(isValidNumber(0, 0)).toBe(true);
    expect(isValidNumber(0.5, 0)).toBe(true);
  });

  it("min: 0 -> NEGATIF ditolak", () => {
    expect(isValidNumber(-1, 0)).toBe(false);
    expect(isValidNumber(-0.0001, 0)).toBe(false);
  });

  it("tanpa min -> wajib > 0 (panelWattage/inverter/pshHours)", () => {
    expect(isValidNumber(0, undefined)).toBe(false);
    expect(isValidNumber(-3, undefined)).toBe(false);
    expect(isValidNumber(650, undefined)).toBe(true);
  });

  it("undefined / non-finite selalu tidak valid", () => {
    expect(isValidNumber(undefined, 0)).toBe(false);
    expect(isValidNumber(NaN, 0)).toBe(false);
    expect(isValidNumber(undefined, undefined)).toBe(false);
  });
});

describe("parseFieldsByRules — daftar field hilang utk fail-closed", () => {
  it("Field lengkap & valid -> tidak ada yang hilang", () => {
    const src: Record<string, unknown> = { marginPct: 25, ppnPct: 11 };
    const r = parseFieldsByRules(src, SETTING_FIELD_RULES);
    // pshHours & efficiency sengaja tidak disediakan -> missing
    expect(r.values.marginPct).toBe(25);
    expect(r.missing).toEqual(["pshHours", "efficiency"]);
  });

  it("Sel kosong (string '') tidak dianggap 0 — masuk daftar missing", () => {
    const r = parseFieldsByRules({ panelPerUnit: "" }, COMPONENT_FIELD_RULES);
    expect(r.values.panelPerUnit).toBeUndefined();
    expect(r.missing).toContain("panelPerUnit");
  });

  it("Margin 0 valid; margin negatif missing", () => {
    const ok = parseFieldsByRules({ marginPct: 0, ppnPct: 11, pshHours: 3.75, efficiency: 0.98 }, SETTING_FIELD_RULES);
    expect(ok.missing).toEqual([]);
    expect(ok.values.marginPct).toBe(0);

    const bad = parseFieldsByRules({ marginPct: -1, ppnPct: 11, pshHours: 3.75, efficiency: 0.98 }, SETTING_FIELD_RULES);
    expect(bad.missing).toContain("marginPct");
  });

  it("Inverter 0 / negatif tidak valid", () => {
    const r = parseFieldsByRules({ inv3k6: 0, inv6k: -1, inv8k: 1 }, INVERTER_FIELD_RULES);
    expect(r.missing).toContain("inv3k6");
    expect(r.missing).toContain("inv6k");
    expect(r.missing).not.toContain("inv8k");
  });
});

describe("buildFallbackRecord / fieldOrFallback — jalur resilien", () => {
  const fallback = { marginPct: 25, ppnPct: 11, pshHours: 3.75, efficiency: 0.8 };

  it("Nilai 0 yang sah DIPAKAI (bukan diganti default)", () => {
    const out = buildFallbackRecord({ marginPct: 0, ppnPct: 11, pshHours: 3.75, efficiency: 0.98 }, SETTING_FIELD_RULES, fallback);
    expect(out.marginPct).toBe(0);
  });

  it("Hilang / kosong / negatif -> fallback default", () => {
    const out = buildFallbackRecord({ marginPct: "", ppnPct: -11, pshHours: 3.75, efficiency: 0.98 }, SETTING_FIELD_RULES, fallback);
    expect(out.marginPct).toBe(25);
    expect(out.ppnPct).toBe(11);
  });

  it("fieldOrFallback mengikuti aturan min field", () => {
    expect(fieldOrFallback({ commissioningFee: 0 }, { key: "commissioningFee", min: 0 }, 1_000_000)).toBe(0);
    expect(fieldOrFallback({ commissioningFee: "" }, { key: "commissioningFee", min: 0 }, 1_000_000)).toBe(1_000_000);
    expect(fieldOrFallback({ panelWattage: 0 }, { key: "panelWattage" }, 650)).toBe(650);
  });
});
