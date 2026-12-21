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

/** Test-only: kosongkan snapshot fallback (dipakai route.test.ts). */
export function __resetPricingFallbackForTests(): void {
  lastGood = null;
}

/**
 * Deteksi payload error dari Apps Script.
 *
 * Apps Script Web App TIDAK BISA mengatur HTTP status code — error
 * (API key salah, key belum dikonfigurasi, dsb.) dikirim sebagai
 * HTTP 200 dengan field `error` di body. Tanpa translasi ini error
 * akan (a) di-cache oleh CDN 60 detik dan (b) tersimpan sebagai
 * snapshot `lastGood` sehingga bisa disajikan sebagai "harga terakhir
 * yang valid" — keduanya pelanggaran kontrak (harga lama/error tidak
 * boleh dianggap sukses).
 */
function isAppsScriptError(payload: unknown): payload is { error: string } {
  return (
    !!payload &&
    typeof payload === "object" &&
    typeof (payload as { error?: unknown }).error === "string" &&
    (payload as { error?: unknown }).error !== ""
  );
}

/** Payload sukses Apps Script wajib menandai success: true. */
function isAppsScriptSuccess(payload: unknown): boolean {
  return (
    !!payload &&
    typeof payload === "object" &&
    (payload as { success?: unknown }).success === true &&
    !isAppsScriptError(payload)
  );
}

/**
 * Baca body respons upstream secara aman: kembalikan { ok, data }.
 * Body upstream yang bukan JSON valid (kosong, HTML error page, teks
 * bebas) -> ok: false — dianggap KEGAGALAN upstream, bukan error internal.
 */
async function readUpstreamJson(
  res: Response
): Promise<{ ok: true; data: unknown } | { ok: false; reason: string }> {
  let raw: string;
  try {
    raw = await res.text();
  } catch (err) {
    return { ok: false, reason: `body tidak terbaca: ${err instanceof Error ? err.message : String(err)}` };
  }
  if (raw.trim() === "") {
    return { ok: false, reason: "body kosong (empty response)" };
  }
  try {
    return { ok: true, data: JSON.parse(raw) };
  } catch {
    return {
      ok: false,
      reason: `body bukan JSON valid (awalan: ${raw.slice(0, 80).replace(/\s+/g, " ")})`,
    };
  }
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

    const data: unknown = await res.json();

    // Translasi error Apps Script (HTTP 200 + body error) -> gagal upstream.
    // Jangan cache, jangan simpan ke lastGood.
    if (!isAppsScriptSuccess(data)) {
      const errMsg = isAppsScriptError(data) ? data.error : "Respons sukses tidak valid dari Apps Script";
      console.error("[api/pricing] GET Apps Script melaporkan error:", errMsg);
      const fallback = staleFallback();
      if (fallback) {
        console.warn("[api/pricing] Melayani snapshot harga terakhir (fallback).");
        return fallback;
      }
      return NextResponse.json(
        { error: "Sumber harga (Apps Script) menolak permintaan", detail: errMsg },
        { status: 502, headers: { "Cache-Control": "no-store" } }
      );
    }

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
 * Username dari header Basic Auth ("user:pass" -> "user"), bila ada.
 * Dipakai sebagai metadata AKTOR perubahan harga yang diteruskan ke
 * Apps Script via JSON body (Apps Script TIDAK BISA membaca header
 * kustom — mekanisme body yang sudah dipakai untuk payload harga).
 *
 * BATASAN: ini IDENTITAS YANG DIKLAIM, bukan identitas terverifikasi.
 * Autentikasi hanya membuktikan penguasaan ADMIN_PASSWORD bersama —
 * username bebas diisi klien dan Apps Script tidak bisa memverifikasi
 * aktor (siapa pun pemegang API key dapat menuliskan nama apa pun).
 * Baca kolom "Aktor" di _AuditLog sebagai klaim, bukan fakta identitas.
 */
function basicAuthUsername(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Basic ")) return null;
  try {
    const decoded = Buffer.from(authHeader.slice(6), "base64").toString("utf-8");
    const sepIndex = decoded.indexOf(":");
    if (sepIndex <= 0) return null;
    const user = decoded.slice(0, sepIndex).trim();
    return user ? user.slice(0, 100) : null;
  } catch {
    return null;
  }
}

/**
 * Validasi bentuk body penulisan harga SEBELUM diteruskan ke Apps Script
 * (pertahanan lapis pertama; Apps Script memvalidasi batas kewajaran
 * lengkap di sisi tulis). Menerima bentuk "{ data: {...angka} }" (dipakai
 * halaman /kalibrasi-harga) maupun flat "{ key: angka }".
 */
function validatePricingBody(
  body: unknown
): { ok: true; pricingData: Record<string, unknown> } | { ok: false; invalid: string[] } {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, invalid: ["body"] };
  }
  const b = body as Record<string, unknown>;
  const pricingData =
    b.data && typeof b.data === "object" && !Array.isArray(b.data)
      ? (b.data as Record<string, unknown>)
      : b;

  const keys = Object.keys(pricingData).filter((k) => !k.startsWith("_"));
  if (keys.length === 0) return { ok: false, invalid: ["data (kosong)"] };

  const invalid: string[] = [];
  for (const k of keys) {
    const v = pricingData[k];
    const n = typeof v === "number" ? v : Number(v);
    if (typeof v === "boolean" || v === null || v === undefined || !Number.isFinite(n)) {
      invalid.push(k);
    }
  }
  return invalid.length > 0 ? { ok: false, invalid } : { ok: true, pricingData };
}

/**
 * POST /api/pricing — Save pricing data to Google Sheets.
 * Terproteksi admin (lihat isAdminWriteRequest).
 * Body: { "data": { "panelWattage": 650, "panelPerUnit": 2300000, ... },
 *         "actor"?: string (diisi otomatis dari sesi/Basic Auth) }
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Body permintaan bukan JSON yang valid." },
      { status: 400, headers: noStore }
    );
  }

  const validated = validatePricingBody(body);
  if (!validated.ok) {
    return NextResponse.json(
      {
        error: "Payload harga tidak valid — seluruh nilai harus angka berhingga.",
        invalid: validated.invalid,
      },
      { status: 400, headers: noStore }
    );
  }

  // Metadata aktor untuk jejak audit di Apps Script (via JSON body —
  // Apps Script tidak bisa membaca header kustom). Hanya disematkan
  // pada bentuk { data: {...} } agar Code.gs versi lama (yang membaca
  // body flat apa adanya) tidak ikut menulis baris "actor" ke Sheets.
  const basicUser = basicAuthUsername(request);
  const actor = basicUser ?? "admin-kalibrasi-harga";
  const outboundBody =
    body && typeof body === "object" && "data" in (body as Record<string, unknown>)
      ? { ...(body as Record<string, unknown>), actor, source: "jambisolarpanel/api/pricing" }
      : body;

  try {
    const res = await fetch(
      `${SCRIPT_URL}?key=${encodeURIComponent(API_KEY || "")}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(outboundBody),
        signal: AbortSignal.timeout(15000),
      }
    );

    // Seluruh kegagalan upstream (HTTP non-2xx, body bukan JSON, body
    // bukan payload sukses) -> 502 Bad Gateway + no-store. Kegagalan
    // sinkronisasi TIDAK boleh terlihat sebagai sukses (HTTP 200 OK)
    // maupun error internal (500).
    if (!res.ok) {
      console.error("[api/pricing] POST upstream HTTP error:", res.status, await res.text().catch(() => ""));
      return NextResponse.json(
        { error: "Failed to save pricing to Google Sheets", detail: `Apps Script merespons HTTP ${res.status}` },
        { status: 502, headers: noStore }
      );
    }

    const parsed = await readUpstreamJson(res);
    if (!parsed.ok) {
      console.error("[api/pricing] POST upstream body invalid:", parsed.reason);
      return NextResponse.json(
        { error: "Penyimpanan ke Google Sheets gagal", detail: parsed.reason },
        { status: 502, headers: noStore }
      );
    }
    const data: unknown = parsed.data;

    // Syarat keberhasilan POST = isAppsScriptSuccess(data): wajib
    // objek dengan success === true dan tanpa field error. Respons
    // `null`, primitive (string/angka/boolean), `{}`, `{success:false}`,
    // dan `{error:...}` semuanya ditolak sebagai 502 (anti sukses palsu).
    if (!isAppsScriptSuccess(data)) {
      const errMsg = isAppsScriptError(data)
        ? data.error
        : "Apps Script tidak mengonfirmasi keberhasilan penulisan.";
      console.error("[api/pricing] POST Apps Script error:", errMsg);
      const payload: Record<string, unknown> = {
        error: "Penyimpanan ke Google Sheets gagal",
        detail: errMsg,
      };
      const invalidFields = (data as { invalid?: unknown })?.invalid;
      if (Array.isArray(invalidFields)) payload.invalid = invalidFields;
      return NextResponse.json(payload, { status: 502, headers: noStore });
    }

    // Peringatan upstream (mis. kegagalan pencatatan audit log di Apps
    // Script) diteruskan agar TERLAPOR: masuk log Vercel (traceable)
    // dan tetap terlihat oleh pemanggil pada body respons.
    const upstreamWarnings = (data as { warnings?: unknown }).warnings;
    if (Array.isArray(upstreamWarnings) && upstreamWarnings.length > 0) {
      console.warn(
        "[api/pricing] POST sukses TETAPI ada peringatan dari Apps Script:",
        JSON.stringify(upstreamWarnings)
      );
    }

    return NextResponse.json(data, { headers: noStore });
  } catch (err) {
    // Gagal jaringan/timeout ke upstream = kegagalan upstream -> 502.
    console.error("[api/pricing] POST upstream unreachable:", err);
    return NextResponse.json(
      {
        error: "Gagal menghubungi Apps Script",
        detail: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 502, headers: noStore }
    );
  }
}
