/* ============================================================
   Unit test — server-pricing (jalur Server Component, resilien).

   Fokus perubahan Des 2026: semantik nilai 0 kini konsisten dengan
   katalog PDF (pricing-fields). Dulu `num()` menolak 0 sehingga
   marginPct = 0 di Sheets diam-diamsi menjadi 35 di halaman publik.
   ============================================================ */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getServerPricing } from "./server-pricing";
import { defaultComponentPrices, defaultSettings } from "./pricing";
import liveSnapshot from "./__fixtures__/apps-script-live-2026-12-20.json";

const fixture = liveSnapshot as unknown as {
  data: Record<string, number>;
  packages: Record<string, number>;
  capacities: Record<string, number>;
};

function mockAppsScript(payload: unknown) {
  const fetchMock = vi.fn(
    async () => new Response(JSON.stringify(payload), { status: 200 })
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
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

describe("getServerPricing — snapshot live produksi", () => {
  it("Membaca seluruh komponen dari Sheets (harga live, bukan default)", async () => {
    mockAppsScript({ success: true, ...fixture });
    const pricing = await getServerPricing();
    expect(pricing.components.panelPerUnit).toBe(2_600_000);
    expect(pricing.components.batteryPerKwh).toBe(1_300_000);
    expect(pricing.settings.marginPct).toBe(35);
    expect(pricing.packages["plts-1.3"]).toBe(23_700_000);
    expect(pricing.capacities["plts-5.2"]).toBe(5.2);
  });
});

describe("getServerPricing — nilai 0 yang sah (perbaikan Des 2026)", () => {
  it("marginPct = 0 DIPAKAI (dulu diganti default 35)", async () => {
    mockAppsScript({
      success: true,
      data: { ...fixture.data, marginPct: 0 },
      packages: fixture.packages,
      capacities: fixture.capacities,
    });
    const pricing = await getServerPricing();
    expect(pricing.settings.marginPct).toBe(0);
  });

  it("ppnPct = 0 dan komponen berharga 0 (komisi) dipakai apa adanya", async () => {
    mockAppsScript({
      success: true,
      data: { ...fixture.data, ppnPct: 0, commissioningFee: 0, monitoringBasic: 0 },
      packages: fixture.packages,
      capacities: fixture.capacities,
    });
    const pricing = await getServerPricing();
    expect(pricing.settings.ppnPct).toBe(0);
    expect(pricing.components.commissioningFee).toBe(0);
    expect(pricing.components.monitoringBasic).toBe(0);
  });
});

describe("getServerPricing — nilai tidak valid jatuh ke default (resilien)", () => {
  it("Sel kosong (field hilang) -> default statis, bukan 0", async () => {
    const data = { ...fixture.data };
    delete data.panelPerUnit; // sel kosong: Apps Script v2.4 tidak meneruskan field
    mockAppsScript({ success: true, data, packages: fixture.packages, capacities: fixture.capacities });
    const pricing = await getServerPricing();
    expect(pricing.components.panelPerUnit).toBe(defaultComponentPrices.panelPerUnit);
  });

  it("panelWattage = 0 / negatif -> default (wajib > 0)", async () => {
    mockAppsScript({
      success: true,
      data: { ...fixture.data, panelWattage: 0 },
      packages: fixture.packages,
      capacities: fixture.capacities,
    });
    expect((await getServerPricing()).components.panelWattage).toBe(defaultComponentPrices.panelWattage);

    mockAppsScript({
      success: true,
      data: { ...fixture.data, panelWattage: -650 },
      packages: fixture.packages,
      capacities: fixture.capacities,
    });
    expect((await getServerPricing()).components.panelWattage).toBe(defaultComponentPrices.panelWattage);
  });

  it("marginPct negatif -> default 25 (bukan diteruskan)", async () => {
    mockAppsScript({
      success: true,
      data: { ...fixture.data, marginPct: -25 },
      packages: fixture.packages,
      capacities: fixture.capacities,
    });
    expect((await getServerPricing()).settings.marginPct).toBe(defaultSettings.marginPct);
  });
});

describe("getServerPricing — kegagalan sumber", () => {
  it("Apps Script error body (HTTP 200 + error) -> fallback default (tidak crash)", async () => {
    mockAppsScript({ error: "API key tidak valid" });
    const pricing = await getServerPricing();
    expect(pricing.components.panelPerUnit).toBe(defaultComponentPrices.panelPerUnit);
    expect(pricing.packages).toEqual({});
  });

  it("HTTP 500 -> fallback default", async () => {
    const fetchMock = vi.fn(async () => new Response("boom", { status: 500 }));
    vi.stubGlobal("fetch", fetchMock);
    const pricing = await getServerPricing();
    expect(pricing.settings.marginPct).toBe(defaultSettings.marginPct);
  });

  it("Env tidak diset -> default tanpa fetch", async () => {
    delete process.env.GOOGLE_SCRIPT_URL;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const pricing = await getServerPricing();
    expect(pricing.components.panelPerUnit).toBe(defaultComponentPrices.panelPerUnit);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
