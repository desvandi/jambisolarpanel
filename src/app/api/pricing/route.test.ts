/* ============================================================
   Integration test — /api/pricing GET & POST (perubahan Des 2026).

   Fokus:
   - GET: error Apps Script (HTTP 200 + body {error}) DITERJEMAHKAN
     -> 502 / stale-fallback; payload error TIDAK di-cache (no
     Cache-Control publik) dan TIDAK tersimpan sebagai lastGood.
   - POST: body tervalidasi (400 utk nilai non-numerik), metadata
     aktor (identitas yang DIKLAIM, via JSON body) diteruskan, error
     Apps Script -> bukan 200 (anti "sukses palsu"), auth admin tetap
     ketat (Basic Auth; jalur cookie sesi admin lama dihapus Des 2026
     bersama halaman /kalibrasi-harga).
   - POST: SYARAT KEBERHASILAN = isAppsScriptSuccess(data). Seluruh
     kegagalan upstream — HTTP non-2xx, body null/primitive/JSON
     kosong/HTML/`{}`/`{success:false}`/`{error}`/array, network
     down — wajib 502 + Cache-Control: no-store. Warnings upstream
     (mis. kegagalan audit log) diteruskan ke pemanggil + log server.
   ============================================================ */

import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

let GET: (typeof import("./route"))["GET"];
let POST: (typeof import("./route"))["POST"];
let resetFallback: (typeof import("./route"))["__resetPricingFallbackForTests"];
let savedEnv: Record<string, string | undefined>;

function postRequest(body: unknown, headers: Record<string, string> = {}): NextRequest {
  return new NextRequest("http://localhost:3000/api/pricing", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function basicAuth(user: string, pass: string): string {
  return "Basic " + Buffer.from(`${user}:${pass}`).toString("base64");
}

function mockAppsScript(handler: (url: string, init?: RequestInit) => Response | Promise<Response>) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    return handler(url, init);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const OK_PAYLOAD = {
  success: true,
  data: { panelWattage: 650, marginPct: 35 },
  packages: { "plts-1.3": 23_700_000 },
  capacities: { "plts-1.3": 1.3 },
  updatedAt: "2026-12-20T10:00:00.000Z",
};

beforeAll(async () => {
  savedEnv = {
    GOOGLE_SCRIPT_URL: process.env.GOOGLE_SCRIPT_URL,
    GOOGLE_SCRIPT_API_KEY: process.env.GOOGLE_SCRIPT_API_KEY,
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD,
    NODE_ENV: process.env.NODE_ENV,
  };
  process.env.GOOGLE_SCRIPT_URL = "https://script.example/exec";
  process.env.GOOGLE_SCRIPT_API_KEY = "test-key";
  const mod = await import("./route");
  GET = mod.GET;
  POST = mod.POST;
  resetFallback = mod.__resetPricingFallbackForTests;
});

afterAll(() => {
  for (const [k, v] of Object.entries(savedEnv)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
});

beforeEach(() => {
  process.env.ADMIN_PASSWORD = "admin-pass-kuat";
  resetFallback(); // tiap test mulai dari kondisi tanpa snapshot stale
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("GET /api/pricing — translasi error Apps Script", () => {
  it("Sukses: payload diteruskan dengan cache CDN 60 dtk", async () => {
    mockAppsScript(() => new Response(JSON.stringify(OK_PAYLOAD), { status: 200 }));
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toContain("s-maxage=60");
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.marginPct).toBe(35);
  });

  it("Apps Script 200 + {error} -> 502 (BUKAN 200), tanpa cache publik", async () => {
    mockAppsScript(() => new Response(JSON.stringify({ error: "API key tidak valid" }), { status: 200 }));
    const res = await GET();
    expect(res.status).toBe(502);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const json = await res.json();
    expect(json.error).toContain("Sumber harga");
    expect(json.detail).toContain("API key");
  });

  it("Setelah sukses, error upstream -> stale fallback bertanda X-Pricing-Fallback", async () => {
    // 1) sukses -> mengisi lastGood
    mockAppsScript(() => new Response(JSON.stringify(OK_PAYLOAD), { status: 200 }));
    await GET();
    // 2) upstream error (body error HTTP 200)
    mockAppsScript(() => new Response(JSON.stringify({ error: "API key tidak valid" }), { status: 200 }));
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("X-Pricing-Fallback")).toBe("stale");
    const json = await res.json();
    expect(json.success).toBe(true); // snapshot TERAKHIR yang valid — bukan payload error
  });

  it("Payload error TIDAK menjadi lastGood (fallback berikutnya tetap snapshot valid)", async () => {
    mockAppsScript(() => new Response(JSON.stringify(OK_PAYLOAD), { status: 200 }));
    await GET(); // lastGood = OK_PAYLOAD
    mockAppsScript(() => new Response(JSON.stringify({ error: "x" }), { status: 200 }));
    const stale = await GET(); // dilayani stale (masih OK)
    expect(stale.headers.get("X-Pricing-Fallback")).toBe("stale");
    mockAppsScript(() => {
      throw new Error("network down");
    });
    const res2 = await GET();
    expect(res2.headers.get("X-Pricing-Fallback")).toBe("stale");
    const json = await res2.json();
    expect(json.data.marginPct).toBe(35); // snapshot valid — bukan {error}
  });

  it("Payload tanpa success:true ditolak (bentuk tidak dikenal)", async () => {
    mockAppsScript(() => new Response(JSON.stringify({ data: { a: 1 } }), { status: 200 }));
    const res = await GET();
    expect(res.status).toBe(502);
  });
});

describe("POST /api/pricing — auth & validasi", () => {
  it("Tanpa kredensial (ADMIN_PASSWORD diset) -> 401", async () => {
    const res = await POST(postRequest({ data: { marginPct: 25 } }));
    expect(res.status).toBe(401);
  });

  it("Basic Auth valid -> diteruskan ke Apps Script dengan metadata aktor", async () => {
    let capturedInit: RequestInit | undefined;
    let capturedUrl = "";
    mockAppsScript((url, init) => {
      capturedUrl = url;
      capturedInit = init;
      return new Response(JSON.stringify({ success: true, changes: 1, updatedAt: "x" }), { status: 200 });
    });
    const res = await POST(
      postRequest({ data: { panelPerUnit: 2_600_000, marginPct: 35 } }, { Authorization: basicAuth("owner", "admin-pass-kuat") })
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(capturedUrl).toContain("https://script.example/exec?key=test-key");
    const forwarded = JSON.parse(String(capturedInit!.body));
    expect(forwarded.actor).toBe("owner"); // metadata aktor via JSON body
    expect(forwarded.source).toBe("jambisolarpanel/api/pricing");
    expect(forwarded.data.panelPerUnit).toBe(2_600_000);
  });

  it("Cookie sesi admin lama (mekanisme /kalibrasi-harga) TIDAK lagi diterima -> 401", async () => {
    // Des 2026: halaman /kalibrasi-harga dihapus; cookie admin_session
    // tidak lagi diset siapa pun. Token berformat benar pun (sha256
    // ADMIN_PASSWORD) wajib ditolak — hanya Basic Auth yang berlaku.
    const { createHash } = await import("node:crypto");
    const legacyToken = createHash("sha256").update("admin-pass-kuat").digest("hex");
    const fetchMock = mockAppsScript(() => new Response(JSON.stringify({ success: true, changes: 0, updatedAt: "x" }), { status: 200 }));
    const res = await POST(
      postRequest({ data: { marginPct: 25 } }, { cookie: `admin_session=${legacyToken}` })
    );
    expect(res.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled(); // ditolak sebelum menyentuh Apps Script
  });

  it("Body dengan nilai non-numerik -> 400 + daftar field invalid (tidak diteruskan)", async () => {
    const fetchMock = mockAppsScript(() => new Response("{}", { status: 200 }));
    const res = await POST(
      postRequest(
        { data: { marginPct: 25, panelPerUnit: "abc", batteryPerKwh: null } },
        { Authorization: basicAuth("owner", "admin-pass-kuat") }
      )
    );
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.invalid).toContain("panelPerUnit");
    expect(json.invalid).toContain("batteryPerKwh");
    expect(fetchMock).not.toHaveBeenCalled(); // ditolak sebelum menyentuh Apps Script
  });

  it("Body bukan JSON -> 400", async () => {
    const res = await POST(
      postRequest("{{{bukan json", { Authorization: basicAuth("owner", "admin-pass-kuat") })
    );
    expect(res.status).toBe(400);
  });

  it("Apps Script 200 + {success:false, invalid} -> 502 + detail invalid (anti sukses palsu)", async () => {
    mockAppsScript(
      () =>
        new Response(
          JSON.stringify({
            success: false,
            error: "Payload ditolak — 1 field tidak valid. Tidak ada nilai yang ditulis.",
            invalid: ["marginPct (500 di luar batas 0..100)"],
          }),
          { status: 200 }
        )
    );
    const res = await POST(
      postRequest({ data: { marginPct: 500 } }, { Authorization: basicAuth("owner", "admin-pass-kuat") })
    );
    expect(res.status).toBe(502);
    const json = await res.json();
    expect(json.error).toContain("gagal");
    expect(json.invalid[0]).toContain("marginPct");
  });

  it("Apps Script 200 + {error} tanpa invalid -> 502 + detail", async () => {
    mockAppsScript(() => new Response(JSON.stringify({ error: "API key tidak valid" }), { status: 200 }));
    const res = await POST(
      postRequest({ data: { marginPct: 25 } }, { Authorization: basicAuth("owner", "admin-pass-kuat") })
    );
    expect(res.status).toBe(502);
    expect((await res.json()).detail).toContain("API key");
  });

  it("Sukses penulisan: response berisi success:true (kontrak pemanggil POST terjaga)", async () => {
    mockAppsScript(() => new Response(JSON.stringify({ success: true, changes: 3, updatedAt: "x" }), { status: 200 }));
    const res = await POST(
      postRequest(
        { data: { panelPerUnit: 2_600_000, batteryPerKwh: 1_300_000, marginPct: 35 } },
        { Authorization: basicAuth("owner", "admin-pass-kuat") }
      )
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
  });

  it("Sukses + warnings (audit log gagal di sisi Apps Script) -> 200, warnings diteruskan & tercatat di log", async () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    mockAppsScript(
      () =>
        new Response(
          JSON.stringify({
            success: true,
            changes: 1,
            updatedAt: "x",
            warnings: ["audit_log_write_failed: jejak perubahan GAGAL dicatat ke tab _AuditLog"],
          }),
          { status: 200 }
        )
    );
    const res = await POST(
      postRequest({ data: { marginPct: 25 } }, { Authorization: basicAuth("owner", "admin-pass-kuat") })
    );
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.warnings[0]).toContain("audit_log_write_failed"); // terlapor ke pemanggil
    expect(warnSpy).toHaveBeenCalledWith( // tercatat traceable di log server
      expect.stringContaining("[api/pricing] POST sukses TETAPI ada peringatan"),
      expect.any(String)
    );
    warnSpy.mockRestore();
  });
});

describe("POST /api/pricing — seluruh kegagalan upstream = 502 + no-store (isAppsScriptSuccess)", () => {
  const ADMIN = { Authorization: basicAuth("owner", "admin-pass-kuat") };

  // Seluruh variasi body upstream yang BUKAN payload sukses.
  // Syarat keberhasilan = isAppsScriptSuccess(data): wajib objek
  // { success: true } tanpa field error. null, primitive, string
  // kosong/JSON kosong, {}, {success:false}, {error} -> 502.
  it.each([
    ["null", "null"],
    ["primitive string", "\"ok\""],
    ["primitive number", "42"],
    ["primitive boolean", "true"],
    ["JSON kosong (empty body)", ""],
    ["body HTML error page", "<html><body>502 Bad Gateway</body></html>"],
    ["objek kosong {}", "{}"],
    ["{ success: false }", JSON.stringify({ success: false })],
    ["{ success: false, error }", JSON.stringify({ success: false, error: "Payload ditolak" })],
    ["{ error } (tanpa success)", JSON.stringify({ error: "API key tidak valid" })],
    ["{ data } tanpa success", JSON.stringify({ data: { a: 1 } })],
    ["array", "[1,2,3]"],
  ])("upstream body %s -> 502 + no-store", async (_label, rawBody) => {
    mockAppsScript(() => new Response(rawBody, { status: 200 }));
    const res = await POST(postRequest({ data: { marginPct: 25 } }, ADMIN));
    expect(res.status).toBe(502);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const json = await res.json();
    expect(json.error).toBeTruthy();
    expect(json.success).not.toBe(true); // tidak pernah terlihat sebagai sukses
  });

  it.each([
    ["HTTP 404 (deployment terhapus)", 404],
    ["HTTP 500 (server error Google)", 500],
    ["HTTP 302 diikuti 404", 404],
  ])("upstream %s -> 502 + no-store (bukan status passthrough)", async (_label, status) => {
    mockAppsScript(() => new Response("upstream error", { status }));
    const res = await POST(postRequest({ data: { marginPct: 25 } }, ADMIN));
    expect(res.status).toBe(502); // selalu 502, bukan 404/500 upstream
    expect(res.headers.get("Cache-Control")).toBe("no-store");
  });

  it("Upstream tak terjangkau (network down / timeout) -> 502 + no-store", async () => {
    mockAppsScript(() => {
      throw new Error("network down");
    });
    const res = await POST(postRequest({ data: { marginPct: 25 } }, ADMIN));
    expect(res.status).toBe(502);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    const json = await res.json();
    expect(json.error).toContain("Apps Script");
  });

  it("Kegagalan upstream tidak pernah 200 — konfirmasi silang seluruh jalur gagal", async () => {
    // Setelah satu kegagalan, request sukses berikutnya tetap bekerja normal.
    mockAppsScript(() => new Response("null", { status: 200 }));
    const fail = await POST(postRequest({ data: { marginPct: 25 } }, ADMIN));
    expect(fail.status).toBe(502);

    mockAppsScript(() => new Response(JSON.stringify({ success: true, changes: 1, updatedAt: "x" }), { status: 200 }));
    const ok = await POST(postRequest({ data: { marginPct: 25 } }, ADMIN));
    expect(ok.status).toBe(200);
    expect((await ok.json()).success).toBe(true);
  });
});
