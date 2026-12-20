/* ============================================================
   Unit test — aturan harga sewa & konsistensi snapshot (brief §6C).

   Aturan resmi (keputusan owner 17 Des 2026):
   - bulanan = harga paket CASH setara ÷ 36, dibulatkan KE ATAS ke
     kelipatan Rp 50.000;
   - tahunan = bulanan × 12 × (1 − diskon 5%).
   Snapshot statis rentalPackages (fallback offline) wajib konsisten
   dengan aturan yang sama + harga cash pasca-revisi Des 2026.
   ============================================================ */

import { describe, expect, it } from "vitest";
import {
  RENTAL_MONTHS_EQUIVALENCE,
  RENTAL_ROUNDING_STEP,
  applyRentalPriceOverrides,
  rentalAnnualFromMonthly,
  rentalCashPackageKey,
  rentalMonthlyFromBuyPrice,
} from "./package-prices";
import { rentalPackages } from "./rentalPackages";

describe("Aturan sewa — turunan harga", () => {
  it("Bulanan = cash ÷ 36, ceil ke Rp50rb (bukan round, bukan floor)", () => {
    // 21.100.000 / 36 = 586.111 -> ceil ke 600.000
    expect(rentalMonthlyFromBuyPrice(21_100_000)).toBe(600_000);
    // 23.700.000 / 36 = 658.333 -> ceil ke 700.000 (bukan 650.000)
    expect(rentalMonthlyFromBuyPrice(23_700_000)).toBe(700_000);
    // tepat kelipatan: 1.800.000 / 36 = 50.000 -> 50.000
    expect(rentalMonthlyFromBuyPrice(1_800_000)).toBe(50_000);
    expect(RENTAL_MONTHS_EQUIVALENCE).toBe(36);
    expect(RENTAL_ROUNDING_STEP).toBe(50_000);
  });

  it("Tahunan = bulanan × 12 × 0,95 (diskon 5%)", () => {
    expect(rentalAnnualFromMonthly(600_000)).toBe(6_840_000);
    expect(rentalAnnualFromMonthly(2_800_000)).toBe(31_920_000);
  });

  it("Input tidak valid -> 0 (bukan NaN/Infinity)", () => {
    expect(rentalMonthlyFromBuyPrice(0)).toBe(0);
    expect(rentalMonthlyFromBuyPrice(-1)).toBe(0);
    expect(rentalMonthlyFromBuyPrice(NaN)).toBe(0);
  });
});

describe("applyRentalPriceOverrides — paket sewa mengikuti harga cash Sheets", () => {
  it("Override cash plts-* mengubah bulanan & tahunan semua tier terpeta", () => {
    const out = applyRentalPriceOverrides(rentalPackages, {
      "plts-1.3": 21_100_000, // Starter (1 kWp)
      "plts-2.6": 29_600_000, // Home (2 kWp)
      "plts-3.25": 33_800_000, // Family (3 kWp)
      "plts-5.2": 48_800_000, // Premium & Business (4-5 kWp)
      "plts-7.15": 66_800_000, // Estate & Villa (6-7 kWp)
      "plts-10.4": 100_400_000, // Commercial/Industrial/Enterprise (8-10)
    });
    const byId = Object.fromEntries(out.map((p) => [p.id, p]));
    expect(byId.starter.monthlyPrice).toBe(600_000);
    expect(byId.starter.annualPrice).toBe(6_840_000);
    expect(byId.home.monthlyPrice).toBe(850_000);
    expect(byId.family.monthlyPrice).toBe(950_000);
    expect(byId.premium.monthlyPrice).toBe(1_400_000);
    expect(byId.business.monthlyPrice).toBe(1_400_000);
    expect(byId.estate.monthlyPrice).toBe(1_900_000);
    expect(byId.villa.monthlyPrice).toBe(1_900_000);
    expect(byId.commercial.monthlyPrice).toBe(2_800_000);
    expect(byId.industrial.monthlyPrice).toBe(2_800_000);
    expect(byId.enterprise.monthlyPrice).toBe(2_800_000);
  });

  it("Tanpa override -> nilai statis (fallback offline) konsisten aturan ÷36", () => {
    const out = applyRentalPriceOverrides(rentalPackages, null);
    for (const p of out) {
      expect(p.monthlyPrice).toBe(rentalMonthlyFromBuyPrice(p.buyPrice));
      expect(p.annualPrice).toBe(rentalAnnualFromMonthly(p.monthlyPrice));
    }
  });
});

describe("Pemetaan tier -> paket cash (rentalCashPackageKey)", () => {
  it("Tier dipetakan ke paket cash terkecil yang >= kWp tier", () => {
    expect(rentalCashPackageKey(1)).toBe("plts-1.3");
    expect(rentalCashPackageKey(2)).toBe("plts-2.6");
    expect(rentalCashPackageKey(3)).toBe("plts-3.25");
    expect(rentalCashPackageKey(4)).toBe("plts-5.2");
    expect(rentalCashPackageKey(6)).toBe("plts-7.15");
    expect(rentalCashPackageKey(10)).toBe("plts-10.4");
  });
});

describe("Snapshot statis pasca-revisi Des 2026 (fallback offline)", () => {
  it("Starter = cash plts-1.3 baru (Rp21,1jt)", () => {
    const starter = rentalPackages.find((p) => p.id === "starter")!;
    expect(starter.buyPrice).toBe(21_100_000);
    expect(starter.monthlyPrice).toBe(600_000);
    expect(starter.annualPrice).toBe(6_840_000);
  });

  it("Enterprise = cash plts-10.4 baru (Rp100,4jt)", () => {
    const ent = rentalPackages.find((p) => p.id === "enterprise")!;
    expect(ent.buyPrice).toBe(100_400_000);
    expect(ent.monthlyPrice).toBe(2_800_000);
  });
});
