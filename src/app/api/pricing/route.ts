import { createHash } from "crypto";
import { NextRequest, NextResponse } from "next/server";

const SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL;
const API_KEY = process.env.GOOGLE_SCRIPT_API_KEY;

/**
 * GET /api/pricing — Fetch pricing data from Google Sheets.
 * Returns flat key-value pairs (ComponentPrices + InverterPrices + PricingSettings).
 *
 * Publik (hanya baca) — dipakai halaman publik untuk harga terbaru,
 * dengan fallback ke harga statis di src/lib/pricing.ts bila gagal.
 *
 * Falls back gracefully if GOOGLE_SCRIPT_URL is not configured.
 */
export async function GET() {
  if (!SCRIPT_URL) {
    return NextResponse.json(
      {
        error: "GOOGLE_SCRIPT_URL not configured",
        hint: "Set GOOGLE_SCRIPT_URL and GOOGLE_SCRIPT_API_KEY in Vercel environment variables",
      },
      { status: 503 }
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
      return NextResponse.json(
        { error: "Failed to fetch pricing from Google Sheets" },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    console.error("[api/pricing] GET error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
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
  if (!isAdminWriteRequest(request)) {
    return NextResponse.json(
      {
        error: "Tidak diizinkan. Penyimpanan harga hanya untuk admin — buka /kalibrasi-harga dan login terlebih dahulu.",
      },
      { status: 401 }
    );
  }

  if (!SCRIPT_URL) {
    return NextResponse.json(
      {
        error: "GOOGLE_SCRIPT_URL not configured",
        hint: "Set GOOGLE_SCRIPT_URL and GOOGLE_SCRIPT_API_KEY in Vercel environment variables",
      },
      { status: 503 }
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
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (err) {
    console.error("[api/pricing] POST error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
