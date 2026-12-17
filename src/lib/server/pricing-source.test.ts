/* ============================================================
   Unit test — validasi numerik pricing-source (brief Bagian B §10)

   Semua skenario diuji MELALUI fetchFreshPricing() dengan payload
   Apps Script lengkap (data aktual), bukan menguji fungsi pembanding
   secara terpisah.
   ============================================================ */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  fetchFreshPricing,
  PricingSourceError,
} from "./pricing-source";

/** Data komponen/inverter/pengaturan valid sebagai baseline. */
const BASE_COMPONENTS: Record<string, number> = {
  panelWattage: 550,
  panelPerUnit: 1_850_000,
  mountingPerPanel: 350_000,
  carportPerKwp: 1_500_000,
  bosPerPanel: 425_000,
  spdGroundingPerSystem: 2_750_000,
  laborPerPanel: 200_000,
  laborInverterPerUnit: 750_000,
  laborBatteryPerKwh: 500_000,
  batteryPerKwh: 3_450_000,
  bosBatteryPerKwh: 950_000,
  surveyDesignFee: 500_000,
  commissioningFee: 750_000,
  logisticsPerPanel: 85_000,
  monitoringBasic: 0, // min: 0 — nilai 0 sah
  monitoringStandard: 1_500_000,
  monitoringIndustrial: 4_500_000,
};

const BASE_INVERTERS: Record<string, number> = {
  inv3k6: 5_100_000,
  inv6k: 7_800_000,
  inv8k: 9_200_000,
  inv10k: 11_400_000,
  inv3p10k: 13_900_000,
  inv3p15k: 19_500_000,
  inv3p20k: 25_800_000,
};

const BASE_SETTINGS: Record<string, number> = {
  marginPct: 0, // min: 0 — nilai 0 sah
  ppnPct: 0, // min: 0 — nilai 0 sah
  pshHours: 4.2, // tanpa min — wajib > 0
  efficiency: 0.82, // tanpa min — wajib > 0
};

const BASE_PACKAGES: Record<string, number> = {
  "rumah-3kwp": 58_000_000,
  "rumah-5kwp": 89_000_000,
};

function appsScriptPayload(overrides?: {
  data?: Record<string, unknown>;
  packages?: Record<string, unknown>;
}): Record<string, unknown> {
  return {
    success: true,
    data: { ...BASE_COMPONENTS, ...BASE_INVERTERS, ...BASE_SETTINGS, ...(overrides?.data ?? {}) },
    packages: { ...(overrides?.packages ?? BASE_PACKAGES) },
    capacities: { "rumah-3kwp": 3, "rumah-5kwp": 5 },
    updatedAt: "2026-12-17T08:00:00.000Z",
  };
}

/** Mock fetch Apps Script -> respons 200 dengan payload tertentu. */
function mockAppsScript(payload: Record<string, unknown>) {
  const fetchMock = vi.fn(
    async () => new Response(JSON.stringify(payload), { status: 200 })
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

/** Ambil daftar field yang dilaporkan hilang dari pesan error. */
function missingFields(err: unknown): string {
  expect(err).toBeInstanceOf(PricingSourceError);
  const e = err as PricingSourceError;
  expect(e.reason).toBe("invalid_shape");
  const m = /Data sumber tidak lengkap: (.+)\.$/.exec(e.message);
  expect(m).not.toBeNull();
  return m![1];
}

beforeEach(() => {
  process.env.GOOGLE_SCRIPT_URL = "https://script.example/exec";
  process.env.GOOGLE_SCRIPT_API_KEY = "test-key";
});

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.GOOGLE_SCRIPT_URL;
  delete process.env.GOOGLE_SCRIPT_API_KEY;
});

describe("fetchFreshPricing — skenario wajib brief §10 (data aktual)", () => {
  it("1&10. Field min:0 dengan nilai 0 DITERIMA (marginPct = 0)", async () => {
    mockAppsScript(appsScriptPayload());
    const snap = await fetchFreshPricing();
    expect(snap.settings.marginPct).toBe(0);
    expect(snap.settings.ppnPct).toBe(0);
    expect(snap.components.monitoringBasic).toBe(0);
  });

  it("2. Field min:0 dengan nilai positif diterima", async () => {
    mockAppsScript(
      appsScriptPayload({ data: { marginPct: 11, ppnPct: 11 } })
    );
    const snap = await fetchFreshPricing();
    expect(snap.settings.marginPct).toBe(11);
    expect(snap.settings.ppnPct).toBe(11);
  });

  it("3&9. Field min:0 dengan nilai NEGATIF (di bawah minimum) ditolak", async () => {
    mockAppsScript(appsScriptPayload({ data: { marginPct: -1 } }));
    await expect(fetchFreshPricing()).rejects.toThrow(PricingSourceError);
    try {
      await fetchFreshPricing();
      expect.unreachable("harus melempar");
    } catch (err) {
      expect(missingFields(err)).toContain("marginPct");
    }
  });

  it("4. Field tanpa min dengan nilai 0 DITOLAK (panelWattage = 0)", async () => {
    mockAppsScript(appsScriptPayload({ data: { panelWattage: 0 } }));
    try {
      await fetchFreshPricing();
      expect.unreachable("harus melempar");
    } catch (err) {
      expect(missingFields(err)).toContain("panelWattage");
    }
  });

  it("5. Field tanpa min dengan nilai positif diterima", async () => {
    mockAppsScript(appsScriptPayload({ data: { panelWattage: 600 } }));
    const snap = await fetchFreshPricing();
    expect(snap.components.panelWattage).toBe(600);
  });

  it("6. Nilai NaN ditolak (string 'NaN' dari sumber)", async () => {
    mockAppsScript(appsScriptPayload({ data: { marginPct: "NaN", panelWattage: "NaN" } }));
    try {
      await fetchFreshPricing();
      expect.unreachable("harus melempar");
    } catch (err) {
      const fields = missingFields(err);
      expect(fields).toContain("marginPct");
      expect(fields).toContain("panelWattage");
    }
  });

  it("7. Nilai Infinity ditolak (string 'Infinity' dari sumber)", async () => {
    mockAppsScript(appsScriptPayload({ data: { ppnPct: "Infinity" } }));
    try {
      await fetchFreshPricing();
      expect.unreachable("harus melempar");
    } catch (err) {
      expect(missingFields(err)).toContain("ppnPct");
    }
  });

  it("8. Nilai kosong / non-numerik ditolak (string kosong, spasi, huruf, null)", async () => {
    mockAppsScript(
      appsScriptPayload({ data: { marginPct: "", ppnPct: "   ", pshHours: "abc", efficiency: null } })
    );
    try {
      await fetchFreshPricing();
      expect.unreachable("harus melempar");
    } catch (err) {
      const fields = missingFields(err);
      expect(fields).toContain("marginPct");
      expect(fields).toContain("ppnPct");
      expect(fields).toContain("pshHours");
      expect(fields).toContain("efficiency");
    }
  });

  it("String numerik dari sumber tetap diterima ('0' utk min:0, '12.5' utk wajib positif)", async () => {
    mockAppsScript(
      appsScriptPayload({ data: { marginPct: "0", panelWattage: "12.5" } })
    );
    const snap = await fetchFreshPricing();
    expect(snap.settings.marginPct).toBe(0);
    expect(snap.components.panelWattage).toBe(12.5);
  });

  it("Boolean / object ditolak sebagai angka", async () => {
    mockAppsScript(appsScriptPayload({ data: { marginPct: true, panelWattage: { v: 550 } } }));
    try {
      await fetchFreshPricing();
      expect.unreachable("harus melempar");
    } catch (err) {
      const fields = missingFields(err);
      expect(fields).toContain("marginPct");
      expect(fields).toContain("panelWattage");
    }
  });

  it("Inverter wajib positif: 0 dan negatif ditolak", async () => {
    mockAppsScript(appsScriptPayload({ data: { inv3k6: 0 } }));
    await expect(fetchFreshPricing()).rejects.toThrow(/inv3k6/);

    mockAppsScript(appsScriptPayload({ data: { inv6k: -100 } }));
    await expect(fetchFreshPricing()).rejects.toThrow(/inv6k/);
  });

  it("Pengaturan tanpa min (pshHours/efficiency) menolak 0 dan negatif", async () => {
    mockAppsScript(appsScriptPayload({ data: { pshHours: 0 } }));
    await expect(fetchFreshPricing()).rejects.toThrow(/pshHours/);

    mockAppsScript(appsScriptPayload({ data: { efficiency: -0.5 } }));
    await expect(fetchFreshPricing()).rejects.toThrow(/efficiency/);
  });

  it("Snapshot valid lengkap: nilai benar-benar dipakai (end-to-end data aktual)", async () => {
    const fetchMock = mockAppsScript(appsScriptPayload());
    const snap = await fetchFreshPricing();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(snap.components.panelPerUnit).toBe(1_850_000);
    expect(snap.settings.pshHours).toBe(4.2);
    expect(snap.packages["rumah-3kwp"]).toBe(58_000_000);
    expect(snap.capacities["rumah-5kwp"]).toBe(5);
    expect(snap.sourceUpdatedAt).toBe("2026-12-17T08:00:00.000Z");
    expect(snap.sourceFetchedAt).toBeTruthy();
  });

  it("Paket harga 0 difilter (aturan bisnis > 0 tetap); seluruh 0 -> ditolak", async () => {
    mockAppsScript(
      appsScriptPayload({ packages: { "rumah-3kwp": 0, "rumah-5kwp": 89_000_000 } })
    );
    const snap = await fetchFreshPricing();
    expect(snap.packages["rumah-3kwp"]).toBeUndefined();
    expect(snap.packages["rumah-5kwp"]).toBe(89_000_000);

    mockAppsScript(appsScriptPayload({ packages: { "rumah-3kwp": 0 } }));
    await expect(fetchFreshPricing()).rejects.toThrow(/Daftar harga paket kosong/);
  });
});
