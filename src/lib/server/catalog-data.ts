/* ============================================================
   CATALOG DATA (server-only) — builder DTO katalog tervalidasi
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   Membangun data katalog SIAP RENDER dari snapshot harga segar
   (pricing-source.ts), memakai calculatePackages() +
   applyCorePriceOverrides() — MESIN HITUNG & PRIORITAS HARGA YANG
   SAMA dengan halaman produk website. Tidak ada rumus kedua.

   HANYA data publik yang lolos ke DTO: harga jual paket, kapasitas,
   spesifikasi tampilan. HPP / margin / biaya komponen internal /
   kredensial TIDAK PERNAH masuk (lihat tipe di bawah — tidak ada
   field-nya sama sekali).
   ============================================================ */

import {
  calculatePackages,
  inverterDisplayNames,
  BATTERY_UNIT_KWH,
} from "../pricing";
import { applyCorePriceOverrides } from "../package-prices";
import { DESIGN_PARAMS, CLAIM_DISCLAIMERS, WARRANTY_CONFIG } from "../methodology";
import type { FreshPricingSnapshot } from "./pricing-source";

/** Paket PLTS cash — hanya field publik. */
export interface CatalogPackage {
  pkgKey: string;
  name: string;
  segment: "Rumah Tangga" | "Bisnis & UMKM" | "Industri";
  kWp: number;
  panelCount: number;
  panelWattage: number;
  inverter: string;
  phase: string;
  price: number;
  priceFormatted: string;
  dailyProductionKwh: number;
  desc: string;
  tier: string;
  popular: boolean;
}

/** Layanan non-paket dengan harga satuan (solar pump / PJUTS / IoT / EV). */
export interface CatalogServiceItem {
  pkgKey: string;
  name: string;
  category: string;
  unit: string;
  price: number | null;
  priceFormatted: string;
  spec: string;
  desc: string;
}

/** Add-on opsional (baterai / carport / monitoring). */
export interface CatalogAddOn {
  name: string;
  spec: string;
  price: number | null;
  priceFormatted: string;
  note: string;
}

/** Garansi terverifikasi (dari WARRANTY_CONFIG methodology.ts). */
export interface CatalogWarranty {
  component: string;
  duration: string;
}

/** Info perusahaan (publik, dari dokumen resmi). */
export interface CatalogCompanyInfo {
  brand: string;
  legalName: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  nib: string;
  npwp: string;
}

/** DTO katalog lengkap — satu snapshot dipakai preview & PDF. */
export interface CatalogData {
  generatedAt: string;
  /** Waktu pembaruan pada sumber (jika dapat dipastikan maknanya). */
  sourceUpdatedAt?: string;
  /** Waktu server berhasil mengambil data sumber. */
  sourceFetchedAt: string;
  /** "Data sumber berhasil diperiksa pada …" (Asia/Jakarta). */
  sourceCheckedLabel: string;
  packages: CatalogPackage[];
  services: CatalogServiceItem[];
  addOns: CatalogAddOn[];
  warranties: CatalogWarranty[];
  company: CatalogCompanyInfo;
  /** Disclaimers estimasi (methodology.ts) — wajib ikut katalog. */
  assumptionNotes: string[];
}

function formatRp(v: number): string {
  return "Rp " + v.toLocaleString("id-ID");
}

/** Zona waktu tampilan pengunjung (brief: Asia/Jakarta). */
function formatJakartaDateTime(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(iso));
}

/** Segmen paket dari pkgKey (sesuai packageSpecs pricing.ts). */
function segmentOf(pkgKey: string): CatalogPackage["segment"] {
  if (pkgKey === "plts-1.3" || pkgKey === "plts-2.6" || pkgKey === "plts-3.25" || pkgKey === "plts-5.2") {
    return "Rumah Tangga";
  }
  if (pkgKey === "plts-7.15" || pkgKey === "plts-10.4") return "Bisnis & UMKM";
  return "Industri";
}

/**
 * Bangun data katalog dari snapshot segar.
 * Melempar Error bila ada paket inti tanpa harga valid — TIDAK
 * menghasilkan katalog dengan harga kosong / salah pemetaan.
 */
export function buildCatalogData(snapshot: FreshPricingSnapshot): CatalogData {
  const { components, inverters, settings, packages, capacities } = snapshot;

  // Mesin & prioritas harga sama dengan website:
  // calculatePackages (BOM × margin × PPN, kapasitas dari Sheets) lalu
  // applyCorePriceOverrides (harga final tab "Packages" menang).
  const calculated = applyCorePriceOverrides(
    calculatePackages(components, inverters, settings, capacities),
    packages
  );

  if (!calculated || calculated.length === 0) {
    throw new Error("Daftar paket kosong — katalog tidak dapat dibuat.");
  }

  const catalogPackages: CatalogPackage[] = calculated.map((p) => {
    const price = p.price;
    if (typeof price !== "number" || !isFinite(price) || price <= 0) {
      throw new Error(`Paket ${p.name} tidak memiliki harga valid.`);
    }
    return {
      pkgKey: p.pkgKey,
      name: p.name,
      segment: segmentOf(p.pkgKey),
      kWp: p.kWp,
      panelCount: p.panelCount,
      panelWattage: components.panelWattage,
      inverter: inverterDisplayNames[p.inverterKey],
      phase: p.inverterKey.startsWith("inv3p") ? "3 Fase" : "1 Fase",
      price,
      priceFormatted: formatRp(price),
      dailyProductionKwh: Math.round(p.kWp * settings.pshHours * settings.efficiency * 10) / 10,
      desc: p.desc,
      tier: p.tier === "platinum" ? "Platinum" : p.tier === "gold" ? "Gold" : "Silver",
      popular: p.popular,
    };
  });

  // --- Layanan berharga satuan dari tab "Packages" (harga final) ---
  const P = packages;
  const pickPrice = (key: string): number | null => {
    const n = P[key];
    return typeof n === "number" && isFinite(n) && n > 0 ? n : null;
  };
  const rp = (n: number | null) => (n === null ? "Hubungi kami" : formatRp(n));

  const services: CatalogServiceItem[] = [];

  // Solar Pump (Non-Hybrid & Hybrid) — harga final live.
  const pumpSpecs: Array<[string, string, string, string, string]> = [
    ["pump-1hp", "Solar Pump 1 HP — Non-Hybrid", "pompa DC + MPPT, operasi siang hari", "paket", "Pompa submersible 1 HP, stainless steel, dry-run protection."],
    ["pump-1.5hp", "Solar Pump 1,5 HP — Non-Hybrid", "pompa DC + MPPT, operasi siang hari", "paket", "Pompa submersible 1,5 HP untuk irigasi kebun menengah."],
    ["pump-2hp", "Solar Pump 2 HP — Non-Hybrid", "pompa DC + MPPT, operasi siang hari", "paket", "Pompa submersible 2 HP untuk sawit/pertanian skala besar."],
    ["pump-3hp", "Solar Pump 3 HP — Non-Hybrid", "pompa DC + MPPT, operasi siang hari", "paket", "Pompa submersible 3 HP untuk irigasi industri."],
    ["pump-1hp-hybrid", "Solar Pump 1 HP — Hybrid", "pompa + inverter hybrid solar & PLN", "paket", "Operasi 24 jam — malam via PLN/baterai (opsional)."],
    ["pump-1.5hp-hybrid", "Solar Pump 1,5 HP — Hybrid", "pompa + inverter hybrid solar & PLN", "paket", "Operasi 24 jam untuk kebutuhan debit stabil."],
    ["pump-2hp-hybrid", "Solar Pump 2 HP — Hybrid", "pompa + inverter hybrid solar & PLN", "paket", "Operasi 24 jam, debit stabil walau mendung."],
    ["pump-3hp-hybrid", "Solar Pump 3 HP — Hybrid", "pompa + inverter hybrid solar & PLN", "paket", "Operasi 24 jam untuk irigasi skala industri."],
  ];
  for (const [key, name, spec, unit, desc] of pumpSpecs) {
    services.push({
      pkgKey: key,
      name,
      category: "Solar Water Pump",
      unit,
      price: pickPrice(key),
      priceFormatted: rp(pickPrice(key)),
      spec,
      desc,
    });
  }

  // PJUTS 30–150 W (harga final live).
  const pjutsSpecs: Array<[string, string, string]> = [
    ["pjuts-30w", "PJUTS 30W", "Tiang all-in-one 4m, LED 30W, baterai LiFePO4 20Ah"],
    ["pjuts-40w", "PJUTS 40W", "Tiang all-in-one 5m, LED 40W, baterai LiFePO4 30Ah"],
    ["pjuts-60w", "PJUTS 60W", "Tiang all-in-one 6m, LED 60W, baterai LiFePO4 50Ah"],
    ["pjuts-80w", "PJUTS 80W", "Tiang all-in-one 6m, LED 80W, baterai LiFePO4 60Ah"],
    ["pjuts-100w", "PJUTS 100W", "Tiang all-in-one 7m, LED 100W, baterai LiFePO4 80Ah"],
    ["pjuts-150w", "PJUTS 150W", "Tiang XL 7m, LED 150W, baterai LiFePO4 100Ah"],
  ];
  for (const [key, name, spec] of pjutsSpecs) {
    services.push({
      pkgKey: key,
      name,
      category: "PJUTS (Penerangan Jalan Umum Tenaga Surya)",
      unit: "titik",
      price: pickPrice(key),
      priceFormatted: rp(pickPrice(key)),
      spec,
      desc: "Penerangan jalan mandiri tenaga surya — auto on/off, IP65.",
    });
  }

  // Smart IoT: monitoring & CCTV solar (harga final live).
  const iotSpecs: Array<[string, string, string, string]> = [
    ["iot-monitoring-basic", "Smart Monitoring Basic", "unit", "Monitoring produksi PLTS via aplikasi (per sistem)"],
    ["iot-monitoring-standard", "Smart Monitoring Standard", "unit", "Monitoring + kontrol beban jarak jauh"],
    ["iot-monitoring-industrial", "Smart Monitoring Industrial", "unit", "Monitoring industrial multi-sistem + laporan"],
    ["iot-cctv-4mp", "Solar CCTV 4MP", "unit", "Kamera CCTV solar 4MP — tanpa kabel listrik"],
    ["iot-cctv-8mp", "Solar CCTV 8MP", "unit", "Kamera CCTV solar 8MP untuk area luas"],
    ["iot-cctv-4ch-nvr", "Solar CCTV 4CH + NVR", "set", "Paket 4 kamera solar + NVR perekam"],
  ];
  for (const [key, name, unit, spec] of iotSpecs) {
    services.push({
      pkgKey: key,
      name,
      category: "Smart Energy & IoT",
      unit,
      price: pickPrice(key),
      priceFormatted: rp(pickPrice(key)),
      spec,
      desc: "Solusi monitoring & keamanan berbasis tenaga surya.",
    });
  }

  // EV Charging (harga final live).
  const evSpecs: Array<[string, string, string]> = [
    ["ev-charger-only", "EV Home Charger (AC 7,2 kW)", "Instalasi charger EV di rumah"],
    ["ev-solar-5.2", "EV Solar 5,2 kWp + Charger", "PLTS + charger EV terintegrasi"],
    ["ev-solar-7.8", "EV Solar 7,8 kWp + Charger", "PLTS + charger EV terintegrasi"],
    ["ev-solar-10.4", "EV Solar 10,4 kWp + Charger", "PLTS 3-fase + charger EV terintegrasi"],
  ];
  for (const [key, name, spec] of evSpecs) {
    services.push({
      pkgKey: key,
      name,
      category: "EV Charging",
      unit: "paket",
      price: pickPrice(key),
      priceFormatted: rp(pickPrice(key)),
      spec,
      desc: "Infrastruktur pengisian kendaraan listrik bertenaga surya.",
    });
  }

  // --- Add-on (harga dari komponen live — mesin yang sama dengan situs) ---
  const batteryCostPerKwh =
    components.batteryPerKwh + components.laborBatteryPerKwh + components.bosBatteryPerKwh;
  const addonMultiplier =
    (1 + settings.marginPct / 100) * (1 + settings.ppnPct / 100);
  const batteryUnitPrice =
    batteryCostPerKwh > 0
      ? Math.round((batteryCostPerKwh * BATTERY_UNIT_KWH * addonMultiplier) / 100_000) * 100_000
      : null;
  const carportPrice =
    components.carportPerKwp > 0
      ? Math.round((components.carportPerKwp * addonMultiplier) / 100_000) * 100_000
      : null;

  const addOns: CatalogAddOn[] = [
    {
      name: "Baterai LiFePO4",
      spec: `Unit ${BATTERY_UNIT_KWH} kWh (48V) — garansi 5–10 tahun`,
      price: batteryUnitPrice,
      priceFormatted: rp(batteryUnitPrice),
      note: "Tambah kapan pun pada sistem hybrid tanpa bongkar instalasi utama.",
    },
    {
      name: "Kanopi Carport Surya",
      spec: "Per kWp kapasitas panel",
      price: carportPrice,
      priceFormatted: rp(carportPrice),
      note: "Alternatif titik pasang bila luas atap terbatas.",
    },
    {
      name: "Smart Monitoring",
      spec: "Basic / Standard / Industrial",
      price: pickPrice("iot-monitoring-basic"),
      priceFormatted: pickPrice("iot-monitoring-basic") ? `Mulai ${formatRp(pickPrice("iot-monitoring-basic")!)}` : "Hubungi kami",
      note: "Pantau produksi & kesehatan sistem dari ponsel.",
    },
    {
      name: "Maintenance Berkala",
      spec: "Paket rutin / tahunan / audit",
      price: pickPrice("maint-rutin"),
      priceFormatted: pickPrice("maint-rutin") ? `Mulai ${formatRp(pickPrice("maint-rutin")!)}` : "Hubungi kami",
      note: "Pembersihan panel, pengecekan proteksi & laporan kesehatan sistem.",
    },
  ];

  // --- Garansi (dari WARRANTY_CONFIG — klaim terverifikasi situs) ---
  const warranties: CatalogWarranty[] = [
    { component: "Panel Surya", duration: WARRANTY_CONFIG.panel },
    { component: "Inverter Hybrid", duration: WARRANTY_CONFIG.inverter },
    { component: "Baterai LiFePO4", duration: WARRANTY_CONFIG.battery },
    { component: "Instalasi & Pekerjaan", duration: WARRANTY_CONFIG.installation },
    { component: "Solar Pump (pompa)", duration: WARRANTY_CONFIG.solarPump },
    { component: "PJUTS", duration: WARRANTY_CONFIG.pjuts },
  ];

  const company: CatalogCompanyInfo = {
    brand: "JAMBI SOLAR PANEL",
    legalName: "PT. Jaya Mandiri Smart Energy",
    tagline: "SMART ENERGY, BETTER FUTURE.",
    address:
      "Tangkit Baru Residence Blok D15, Jl. H. Saing, RT.001/RW.001, Desa Tangkit Baru, Kec. Sungai Gelam, Kab. Muaro Jambi, Jambi 36373",
    phone: "+62 813-2819-0707",
    email: "jayamandirismartenergy@gmail.com",
    website: "https://jambisolarpanel.vercel.app",
    nib: "2606250003405",
    npwp: "1000 0000 0332 9114",
  };

  return {
    generatedAt: new Date().toISOString(),
    sourceUpdatedAt: snapshot.sourceUpdatedAt,
    sourceFetchedAt: snapshot.sourceFetchedAt,
    sourceCheckedLabel: `Data sumber berhasil diperiksa pada ${formatJakartaDateTime(snapshot.sourceFetchedAt)} WIB`,
    packages: catalogPackages,
    services,
    addOns,
    warranties,
    company,
    assumptionNotes: [...CLAIM_DISCLAIMERS],
  };
}

/** Parameter desain untuk ditampilkan dengan disclaimer (methodology). */
export function catalogDesignParams() {
  return {
    psh: DESIGN_PARAMS.pshJambi,
    efficiency: DESIGN_PARAMS.systemEfficiency,
    tariff: DESIGN_PARAMS.plnTariffPerKwh,
    kwhPerKwpDay: DESIGN_PARAMS.kWhPerKwpPerDay,
  };
}
