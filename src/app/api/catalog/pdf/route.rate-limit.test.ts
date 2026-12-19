/* ============================================================
   Integration test — /api/catalog/pdf GET (khusus jalur rate limit).

   Hanya jalur rate limit yang diuji end-to-end (terjadi SEBELUM
   pengambilan data & render Chromium). Kebijakan 2026-12-18
   "selalu membatasi, tidak pernah mati":
   - Tanpa env Upstash -> counter LOKAL: 5 pertama lolos rate limit,
     keenam -> 429 + Retry-After. TIDAK ADA 503 rate limiter.
   - Store bersama down (env diset, store 500) -> fallback counter
     LOKAL — unduhan tetap dibatasi & diizinkan, bukan 503.
   - Dalam kuota, permintaan diteruskan ke pipeline data; di sini
     sumber data sengaja dibuat gagal -> 503 data_unverified (berbeda
     dari kegagalan rate limit).
   ============================================================ */

import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";
import { __resetLocalRateLimitStoreForTests } from "@/lib/server/rate-limit";

/** Fake Upstash REST sederhana (protokol pipeline INCR/EXPIRE NX/TTL). */
function startFakeUpstash() {
  const store = new Map<string, { count: number; expiresAt: number | null }>();
  let failMode = false;
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c: string) => {
      body += c;
    });
    req.on("end", () => {
      if (failMode) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: "down" }));
        return;
      }
      // SDK @upstash/redis mengirim array polos + perintah lowercase
      // (klien manual dulu: {pipeline: [...]} uppercase) — diterima
      // dua-duanya, op dinormalisasi ke uppercase.
      const parsed = JSON.parse(body) as string[][] | { pipeline: string[][] };
      const pipeline = Array.isArray(parsed) ? parsed : parsed.pipeline;
      const results: Array<{ result?: number }> = [];
      for (const cmd of pipeline) {
        const [rawOp, key, ...args] = cmd;
        const op = String(rawOp).toUpperCase();
        const e = store.get(key);
        const now = Date.now();
        const expired = !!e && e.expiresAt !== null && now >= e.expiresAt;
        if (op === "INCR") {
          const cur = expired ? undefined : e;
          const count = (cur?.count ?? 0) + 1;
          store.set(key, { count, expiresAt: cur?.expiresAt ?? null });
          results.push({ result: count });
        } else if (op === "EXPIRE" && args[1] === "NX") {
          const live = expired ? undefined : e;
          if (live && live.expiresAt === null) {
            live.expiresAt = now + Number(args[0]) * 1000;
            results.push({ result: 1 });
          } else {
            results.push({ result: 0 });
          }
        } else if (op === "TTL") {
          const live = expired ? undefined : e;
          if (!live) results.push({ result: -2 });
          else if (live.expiresAt === null) results.push({ result: -1 });
          else results.push({ result: Math.ceil((live.expiresAt - now) / 1000) });
        }
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(results));
    });
  });
  return new Promise<{ url: string; setFailMode: (v: boolean) => void; close: () => Promise<void> }>(
    (resolve) => {
      server.listen(0, "127.0.0.1", () => {
        const addr = server.address() as AddressInfo;
        resolve({
          url: `http://127.0.0.1:${addr.port}`,
          setFailMode: (v) => {
            failMode = v;
          },
          close: () => new Promise((done) => server.close(() => done())),
        });
      });
    }
  );
}

let fake: Awaited<ReturnType<typeof startFakeUpstash>>;
let savedEnv: Record<string, string | undefined> = {};

function setEnv(upstashUrl?: string, upstashToken?: string) {
  if (upstashUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
  else process.env.UPSTASH_REDIS_REST_URL = upstashUrl;
  if (upstashToken === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
  else process.env.UPSTASH_REDIS_REST_TOKEN = upstashToken;
}

function makeRequest(ip: string): Request {
  return new Request("http://localhost:3000/api/catalog/pdf", {
    headers: { "x-real-ip": ip },
  });
}

/** fetch mock: store Upstash diteruskan ke fetch asli; lainnya gagal 500. */
function mockOuterFetch(upstashUrl: string) {
  const realFetch = globalThis.fetch.bind(globalThis);
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    if (url.startsWith(upstashUrl)) return realFetch(input, init);
    return new Response("upstream down", { status: 500 });
  });
}

beforeAll(async () => {
  fake = await startFakeUpstash();
  savedEnv = {
    UPSTASH_REDIS_REST_URL: process.env.UPSTASH_REDIS_REST_URL,
    UPSTASH_REDIS_REST_TOKEN: process.env.UPSTASH_REDIS_REST_TOKEN,
    GOOGLE_SCRIPT_URL: process.env.GOOGLE_SCRIPT_URL,
    GOOGLE_SCRIPT_API_KEY: process.env.GOOGLE_SCRIPT_API_KEY,
  };
});

afterAll(async () => {
  await fake.close();
});

beforeEach(() => {
  process.env.GOOGLE_SCRIPT_URL = "https://script.example/exec";
  process.env.GOOGLE_SCRIPT_API_KEY = "test-key";
  __resetLocalRateLimitStoreForTests();
});

afterEach(() => {
  vi.unstubAllGlobals();
  for (const [k, v] of Object.entries(savedEnv)) {
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
});

describe("GET /api/catalog/pdf — jalur rate limit", () => {
  it("Tanpa env Upstash -> counter LOKAL: 5 pertama lolos (data_unverified), keenam -> 429 (BUKAN 503 rate limiter)", async () => {
    setEnv(undefined, undefined);
    // Semua fetch non-Upstash (pipeline data) gagal 500 — sumber data
    // memang diuji "down" agar respons 503 data_unverified terjadi cepat.
    mockOuterFetch("http://unused.invalid");

    for (let i = 0; i < 5; i++) {
      const res = await GET(makeRequest("203.0.113.11") as never);
      // Dalam kuota: lanjut ke pipeline data; sumber sengaja down
      // (fetch mock selalu gagal utk non-Upstash) -> 503 data_unverified.
      expect(res.status).toBe(503);
      expect(res.headers.get("retry-after")).toBeNull();
      const body = (await res.json()) as { error: string };
      expect(body.error).toBe("data_unverified");
    }

    const sixth = await GET(makeRequest("203.0.113.11") as never);
    expect(sixth.status).toBe(429);
    const retryAfter = Number(sixth.headers.get("retry-after"));
    expect(Number.isFinite(retryAfter)).toBe(true);
    expect(retryAfter).toBeGreaterThanOrEqual(1);
    expect(retryAfter).toBeLessThanOrEqual(300);
    const body = (await sixth.json()) as { error: string; message: string };
    expect(body.error).toBe("rate_limited");
    expect(body.message).toBeTruthy();
  });

  it("Store bersama down -> fallback counter LOKAL: diteruskan ke pipeline data (data_unverified), BUKAN 503 rate limiter", async () => {
    setEnv(fake.url, "route-token");
    fake.setFailMode(true);
    mockOuterFetch(fake.url);
    try {
      const res = await GET(makeRequest("203.0.113.12") as never);
      expect(res.status).toBe(503);
      const body = (await res.json()) as { error: string };
      expect(body.error).toBe("data_unverified");
    } finally {
      fake.setFailMode(false);
    }
  });

  it("IP berbeda tidak saling membatasi (kuota per IP)", async () => {
    setEnv(fake.url, "route-token");
    mockOuterFetch(fake.url);
    const res = await GET(makeRequest("198.51.100.77") as never);
    expect(res.status).not.toBe(429);
  });
});
