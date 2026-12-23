/* ============================================================
   Unit test — konsistensi kalkulasi harga (brief §2, §4, §6A/C).

   1. PARITAS: calculatePackages(params live) == harga final tab
      Packages (fixture snapshot produksi 2026-12-20) — membuktikan
      HPP BOM -> margin -> PPN -> API -> website satu rantai konsisten.
   2. Default statis = snapshot LIVE produksi 2026-12-20 (panel 2,6jt |
      baterai 1,3jt | margin 35 | PPN 11) — revisi harga ditunda ke fase
      migrasi terpisah (keputusan owner 23 Des 2026).
   3. Margin & PPN dipakai TEPAT SEKALI (anti margin/PPN ganda).
   4. Override harga paket MENGGANTIKAN hasil hitung (tidak di-margin
      ulang).
   5. Nilai 0 yang sah tetap berfungsi (margin 0 -> jual seharga HPP;
      baterai 0 -> add-on 0).
   ============================================================ */

import { describe, expect, it } from "vitest";
import liveSnapshot from "./__fixtures__/apps-script-live-2026-12-20.json";
import {
  calculatePackages,
  defaultComponentPrices,
  defaultInverterPrices,
  defaultSettings,
  type ComponentPrices,
  type InverterPrices,
  type PricingSettings,
} from "./pricing";
import { applyCorePriceOverrides } from "./package-prices";

const fixture = liveSnapshot as unknown as {
  data: Record<string, number>;
  packages: Record<string, number>;
  capacities: Record<string, number>;
};

function snapshotParams(): {
  components: ComponentPrices;
  inverters: InverterPrices;
  settings: PricingSettings;
} {
  return {
    components: fixture.data as unknown as ComponentPrices,
    inverters: fixture.data as unknown as InverterPrices,
    settings: {
      marginPct: fixture.data.marginPct,
      ppnPct: fixture.data.ppnPct,
      pshHours: fixture.data.pshHours,
      efficiency: fixture.data.efficiency,
    },
  };
}

/** Seluruh key plts-* pada snapshot live (sumber tab Packages). */
const PLTS_KEYS = Object.keys(fixture.packages).filter((k) => k.startsWith("plts-"));

describe("1. Paritas formula kode vs tab Packages (snapshot live 2026-12-20)", () => {
  it("Semua harga paket plts-* identik antara calculatePackages dan Sheets", () => {
    const { components, inverters, settings } = snapshotParams();
    const calculated = calculatePackages(components, inverters, settings, fixture.capacities);
    expect(PLTS_KEYS.length).toBeGreaterThanOrEqual(8);
    for (const pkg of calculated) {
      const fromSheets = fixture.packages[pkg.pkgKey];
      expect(fromSheets, `paket ${pkg.pkgKey} harus ada di snapshot`).toBeDefined();
      expect(pkg.price).toBe(fromSheets);
    }
  });

  it("Kapasitas paket mengikuti kolom KAPASITAS (kWp) dari Sheets", () => {
    const { components, inverters, settings } = snapshotParams();
    const calculated = calculatePackages(components, inverters, settings, fixture.capacities);
    for (const pkg of calculated) {
      expect(pkg.kWp).toBe(fixture.capacities[pkg.pkgKey]);
    }
  });
});

describe("2. Default statis = snapshot LIVE produksi 2026-12-20 (keputusan owner 23 Des 2026: revisi harga ditunda)", () => {
  it("Default = snapshot live: panel 2,6jt | baterai 1,3jt | margin 35 | PPN 11", () => {
    expect(defaultComponentPrices.panelPerUnit).toBe(2_600_000);
    expect(defaultComponentPrices.batteryPerKwh).toBe(1_300_000);
    expect(defaultSettings.marginPct).toBe(35);
    expect(defaultSettings.ppnPct).toBe(11); // PPN TIDAK berubah
    expect(defaultComponentPrices.panelWattage).toBe(650);
    // Inverter disinkronkan ke live produksi (bukan nilai lama)
    expect(defaultInverterPrices.inv3k6).toBe(4_920_000);
  });

  it("Harga paket default = harga live produksi (fixture 2026-12-20)", () => {
    const live: ComponentPrices = {
      ...defaultComponentPrices,
      // seluruh komponen = snapshot live produksi (bukan harga usulan revisi)
    };
    const liveSettings: PricingSettings = { ...defaultSettings };
    const pkgs = calculatePackages(live, defaultInverterPrices, liveSettings, {});
    const byKey = Object.fromEntries(pkgs.map((p) => [p.pkgKey, p.price]));
    expect(byKey["plts-1.3"]).toBe(23_700_000);
    expect(byKey["plts-2.6"]).toBe(33_700_000);
    expect(byKey["plts-3.25"]).toBe(38_800_000);
    expect(byKey["plts-5.2"]).toBe(56_300_000);
    expect(byKey["plts-7.15"]).toBe(77_100_000);
    expect(byKey["plts-10.4"]).toBe(115_600_000);
    expect(byKey["plts-11.7"]).toBe(135_600_000);
    expect(byKey["plts-20.8"]).toBe(244_900_000);
  });

  it("Add-on baterai 4,8 kWh = Rp13.700.000 (harga live produksi)", () => {
    const pkgs = calculatePackages(defaultComponentPrices, defaultInverterPrices, defaultSettings, {});
    const first = pkgs[0];
    expect(first.batteryPricePerUnit).toBe(13_700_000);
    expect(first.batteryOptions[0].price).toBe(13_700_000);
  });
});

describe("3. Margin & PPN dipakai TEPAT SEKALI (anti ganda)", () => {
  it("Harga = HPP × (1+margin) × (1+PPN), pembulatan Rp100rb — bukan bertingkat", () => {
    const { components, inverters } = snapshotParams();
    const settings: PricingSettings = { marginPct: 25, ppnPct: 11, pshHours: 3.75, efficiency: 0.98 };
    const pkgs = calculatePackages(components, inverters, settings, {});
    const pkg = pkgs.find((p) => p.pkgKey === "plts-1.3")!;

    const costPerPanel =
      components.panelPerUnit + components.mountingPerPanel + components.bosPerPanel +
      components.laborPerPanel + components.logisticsPerPanel;
    const hpp = 2 * costPerPanel + inverters.inv3k6 + components.laborInverterPerUnit +
      components.spdGroundingPerSystem + components.surveyDesignFee + components.commissioningFee;

    // SATU kali margin lalu SATU kali PPN (bukan (1+m+p) atau (1+m)(1+m)(1+p))
    const expected = Math.round((Math.round(hpp * 1.25) * 1.11) / 100_000) * 100_000;
    expect(pkg.price).toBe(expected);
    expect(pkg.price).toBeGreaterThan(hpp * 1.25); // PPN benar-benar diterapkan sekali
    expect(pkg.price).toBeLessThan(hpp * 1.25 * 1.12); // ...dan tidak lebih dari sekali
  });
});

describe("4. Override harga paket MENGGANTIKAN (tidak di-margin ulang)", () => {
  it("applyCorePriceOverrides memakai harga Sheets apa adanya", () => {
    const { components, inverters, settings } = snapshotParams();
    const base = calculatePackages(components, inverters, settings, fixture.capacities);
    const manualPrice = 20_000_000; // harga "manual" ganjil — bila di-margin ulang pasti berubah
    const overridden = applyCorePriceOverrides(base, { "plts-1.3": manualPrice });
    const pkg = overridden.find((p) => p.pkgKey === "plts-1.3")!;
    expect(pkg.price).toBe(manualPrice);
    expect(pkg.priceFormatted).toContain("20");
  });

  it("Override hanya utk key yang ada; paket lain tetap hasil hitung", () => {
    const { components, inverters, settings } = snapshotParams();
    const base = calculatePackages(components, inverters, settings, fixture.capacities);
    const overridden = applyCorePriceOverrides(base, { "plts-1.3": 20_000_000 });
    const other = overridden.find((p) => p.pkgKey === "plts-2.6")!;
    expect(other.price).toBe(fixture.packages["plts-2.6"]);
  });
});

describe("5. Nilai 0 yang sah tetap berfungsi (brief §2/§6A)", () => {
  it("marginPct = 0 -> harga = HPP × PPN saja (jual seharga HPP)", () => {
    const { components, inverters } = snapshotParams();
    const settings: PricingSettings = { marginPct: 0, ppnPct: 11, pshHours: 3.75, efficiency: 0.98 };
    const pkgs = calculatePackages(components, inverters, settings, {});
    const pkg = pkgs.find((p) => p.pkgKey === "plts-1.3")!;

    const costPerPanel =
      components.panelPerUnit + components.mountingPerPanel + components.bosPerPanel +
      components.laborPerPanel + components.logisticsPerPanel;
    const hpp = 2 * costPerPanel + inverters.inv3k6 + components.laborInverterPerUnit +
      components.spdGroundingPerSystem + components.surveyDesignFee + components.commissioningFee;
    const expected = Math.round((hpp * 1.11) / 100_000) * 100_000;
    expect(pkg.price).toBe(expected);
  });

  it("batteryPerKwh = 0 diterima — harga add-on hanya berisi labor + BOS baterai", () => {
    const { components, inverters, settings } = snapshotParams();
    const noBatteryCell = { ...components, batteryPerKwh: 0 };
    const pkgs = calculatePackages(noBatteryCell, inverters, settings, {});
    // (laborBatteryPerKwh + bosBatteryPerKwh) x 4,8 kWh x margin x PPN
    const perKwh = components.laborBatteryPerKwh + components.bosBatteryPerKwh;
    const mult = (1 + settings.marginPct / 100) * (1 + settings.ppnPct / 100);
    const expected = Math.round((perKwh * 4.8 * mult) / 100_000) * 100_000;
    expect(pkgs[0].batteryPricePerUnit).toBe(expected);
  });

  it("Seluruh biaya baterai 0 (sel + labor + BOS) -> add-on baterai 0", () => {
    const { components, inverters, settings } = snapshotParams();
    const noBattery = {
      ...components,
      batteryPerKwh: 0,
      laborBatteryPerKwh: 0,
      bosBatteryPerKwh: 0,
    };
    const pkgs = calculatePackages(noBattery, inverters, settings, {});
    expect(pkgs[0].batteryPricePerUnit).toBe(0);
    expect(pkgs[0].batteryOptions.every((o) => o.price === 0)).toBe(true);
  });

  it("ppnPct = 0 -> harga tanpa pajak = HPP × margin saja", () => {
    const { components, inverters } = snapshotParams();
    const settings: PricingSettings = { marginPct: 25, ppnPct: 0, pshHours: 3.75, efficiency: 0.98 };
    const pkgs = calculatePackages(components, inverters, settings, {});
    const pkg = pkgs.find((p) => p.pkgKey === "plts-1.3")!;
    const costPerPanel =
      components.panelPerUnit + components.mountingPerPanel + components.bosPerPanel +
      components.laborPerPanel + components.logisticsPerPanel;
    const hpp = 2 * costPerPanel + inverters.inv3k6 + components.laborInverterPerUnit +
      components.spdGroundingPerSystem + components.surveyDesignFee + components.commissioningFee;
    expect(pkg.price).toBe(Math.round((hpp * 1.25) / 100_000) * 100_000);
  });
});
