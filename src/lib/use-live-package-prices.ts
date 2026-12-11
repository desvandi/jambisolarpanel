"use client";

/* ============================================================
   USE LIVE PACKAGE PRICES — hook client untuk harga per paket
   dari Google Sheets (tab "Packages" via /api/pricing).

   - Dedupe lintas komponen: hanya 1 fetch dalam flight.
   - Snapshot disimpan ke localStorage agar paint berikutnya instan.
   - Fallback ke cache lokal bila API gagal.
   ============================================================ */

import { useEffect, useState } from "react";
import {
  loadPackagePricesCache,
  savePackagePricesCache,
  type PackagePriceOverrides,
} from "./package-prices";

let inflight: Promise<PackagePriceOverrides> | null = null;

async function fetchPackagePrices(): Promise<PackagePriceOverrides> {
  try {
    const res = await fetch("/api/pricing", {
      // Tanpa "no-store": biarkan browser + Vercel CDN (s-maxage 60s)
      // yang mengatur — respons identik untuk semua pengunjung.
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = (await res.json()) as { packages?: Record<string, unknown> };
    if (json?.packages && typeof json.packages === "object") {
      const out: PackagePriceOverrides = {};
      for (const [k, v] of Object.entries(json.packages)) {
        const n = Number(v);
        if (k && isFinite(n) && n > 0) out[k] = n;
      }
      if (Object.keys(out).length > 0) {
        savePackagePricesCache(out);
        return out;
      }
    }
    throw new Error("Field packages kosong");
  } catch {
    // API gagal (offline / belum deploy Apps Script baru) → cache lokal
    return loadPackagePricesCache();
  }
}

/**
 * Harga per paket live dari Google Sheets.
 * `ready` = fetch selesai (true walau fallback ke cache).
 */
export function useLivePackagePrices(): {
  prices: PackagePriceOverrides;
  ready: boolean;
} {
  const [prices, setPrices] = useState<PackagePriceOverrides>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // Fetch (didedupe lintas komponen pemakai hook ini).
    // Bila API gagal/offline, fetchPackagePrices otomatis fallback ke
    // snapshot localStorage — jadi cache lokal tetap terpakai, hanya
    // tidak dalam render sinkron (hindari cascading render).
    inflight = inflight ?? fetchPackagePrices();
    inflight
      .then((p) => {
        if (!cancelled) setPrices(p);
      })
      .catch(() => {
        // sudah ditangani di fetchPackagePrices (fallback cache)
      })
      .finally(() => {
        inflight = null;
        if (!cancelled) setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { prices, ready };
}
