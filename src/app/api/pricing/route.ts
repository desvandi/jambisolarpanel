import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";

const SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL;
const API_KEY = process.env.GOOGLE_SCRIPT_API_KEY;

/**
 * GET /api/pricing — Fetch pricing data from Google Sheets.
 * Returns { success, data: {...komponen/inverter/pengaturan},
 *           packages: { "plts-1.3": 35900000, ... }, updatedAt }.
 * `data` = passthrough Apps Script (flat, kompatibel v1); `packages`
 * = harga final per paket dari tab "Packages" di Spreadsheet.
 *
 * Publik (hanya baca) — dipakai halaman publik untuk harga terbaru,
 * dengan fallback ke harga statis di src/lib/pricing.ts bila gagal.
 *
 * Falls back gracefully if GOOGLE_SCRIPT_URL is not configured.
 *
 * Cache: respons di-cache di Vercel CDN (s-maxage=60, stale-while-revalidate=300)
 * sehingga pengunjung berikutnya dalam 1 menit dilayani dari edge (<50 ms)
 * alih-alih menunggu round-trip Google Apps Script (±2,6 s terukur).
 * Harga berubah lewat Spreadsheet — tampil di halaman publik maksimal
 * 1 menit kemudian.
 */
const PRICING_CACHE_CONTROL =
  "public, s-maxage=60, stale-while-revalidate=300";

/**
 * Snapshot respons sukses terakhir (per instance serverless). Bila Apps
 * Script mati sementara (mis. deployment terhapus / URL berganti),
 * pengunjung tetap dilayani harga terakhir yang valid — bukan error.
 */
let lastGood: { payload: unknown; at: number } | null = null;

function staleFallback(): NextResponse | null {
  if (!lastGood) return null;
  return NextResponse.json(lastGood.payload, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      "X-Pricing-Fallback": "stale",
    },
  });
}

export async function GET() {
  if (!SCRIPT_URL) {
    return NextResponse.json(
      {
        error: "GOOGLE_SCRIPT_URL not configured",
        hint: "Set GOOGLE_SCRIPT_URL and GOOGLE_SCRIPT_API_KEY in Vercel environment variables",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const url = `${SCRIPT_URL}?key=${encodeURIComponent(API_KEY || "")}`;
    const res = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      console.error("[api/pricing] GET failed:", res.status, await res.text());
      const fallback = staleFallback();
      if (fallback) {
        console.warn("[api/pricing] Melayani snapshot harga terakhir (fallback).");
        return fallback;
      }
      return NextResponse.json(
        { error: "Failed to fetch pricing from Google Sheets" },
        { status: res.status, headers: { "Cache-Control": "no-store" } }
      );
    }

    const data = await res.json();
    lastGood = { payload: data, at: Date.now() };
    // s-maxage → Vercel CDN melayani cache hit; fetch Apps Script hanya
    // terjadi maksimal 1x per menit per region, bukan per pengunjung.
    return NextResponse.json(data, {
      headers: { "Cache-Control": PRICING_CACHE_CONTROL },
    });
  } catch (err) {
    console.error("[api/pricing] GET error:", err);
    const fallback = staleFallback();
    if (fallback) {
      console.warn("[api/pricing] Melayani snapshot harga terakhir (fallback).");
      return fallback;
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

/**
 * Verifikasi bahwa request POST datang dari admin yang sudah
 * melewati Basic Auth /kalibrasi-harga. Dua jalur diterima:
 * 1. Cookie `admin_session` (httpOnly) yang diset proxy.ts saat
 *    Basic Auth halaman admin berhasil.
 * 2. Header Authorization: Basic dengan password = ADMIN_PASSWORD
 *    (untuk pemakaian CLI/integrasi manual).
 *
 * Tanpa ADMIN_PASSWORD di production, penulisan ditolak mentah —
 * konsisten dengan proteksi halaman /kalibrasi-harga di proxy.ts.
 */
function isAdminWriteRequest(request: NextRequest): boolean {
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword) {
    // Dev tanpa password: izinkan (paralel dengan perilaku proxy.ts).
    // Production tanpa password: tolak.
    return process.env.NODE_ENV !== "production";
  }

  // Jalur 1: Basic Auth header
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Basic ")) {
    try {
      const decoded = Buffer.from(authHeader.slice(6), "base64").toString("utf-8");
      const sepIndex = decoded.indexOf(":");
      if (sepIndex !== -1) {
        const password = decoded.slice(sepIndex + 1);
        if (password === adminPassword) return true;
      }
    } catch {
      // lanjut ke pengecekan cookie
    }
  }

  // Jalur 2: cookie sesi admin dari /kalibrasi-harga
  const expectedToken = createHash("sha256")
    .update(adminPassword)
    .digest("hex");
  const sessionCookie = request.cookies.get("admin_session")?.value;
  return sessionCookie === expectedToken;
}

/**
 * POST /api/pricing — Save pricing data to Google Sheets.
 * Terproteksi admin (lihat isAdminWriteRequest).
 * Body: { "data": { "panelWattage": 650, "panelPerUnit": 2500000, ... } }
 */
export async function POST(request: NextRequest) {
  // POST tidak boleh pernah di-cache (menulis harga baru ke Sheets).
  const noStore = { "Cache-Control": "no-store" } as const;

  if (!isAdminWriteRequest(request)) {
    return NextResponse.json(
      {
        error: "Tidak diizinkan. Penyimpanan harga hanya untuk admin — buka /kalibrasi-harga dan login terlebih dahulu.",
      },
      { status: 401, headers: noStore }
    );
  }

  if (!SCRIPT_URL) {
    return NextResponse.json(
      {
        error: "GOOGLE_SCRIPT_URL not configured",
        hint: "Set GOOGLE_SCRIPT_URL and GOOGLE_SCRIPT_API_KEY in Vercel environment variables",
      },
      { status: 503, headers: noStore }
    );
  }

  try {
    const body = await request.json();

    const res = await fetch(
      `${SCRIPT_URL}?key=${encodeURIComponent(API_KEY || "")}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!res.ok) {
      console.error("[api/pricing] POST failed:", res.status, await res.text());
      return NextResponse.json(
        { error: "Failed to save pricing to Google Sheets" },
        { status: res.status, headers: noStore }
      );
    }

    const data = await res.json();
    return NextResponse.json(data, { headers: noStore });
  } catch (err) {
    console.error("[api/pricing] POST error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500, headers: noStore }
    );
  }
}
