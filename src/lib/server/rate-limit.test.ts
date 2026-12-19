/* ============================================================
   Unit/integration test — rate limit "selalu membatasi, tidak
   pernah mati" (revisi kebijakan 2026-12-18).

   Fake Upstash REST server lokal (HTTP, protokol REST asli) dipakai
   agar perilaku lintas instance diuji lewat jaringan nyata. Klien yang
   dites = SDK resmi @upstash/redis (src/lib/redis.ts); fake server
   menerima body pipeline bentuk array polos (SDK, tanpa pembungkus
   {pipeline}) maupun {pipeline: [...]}, nama perintah lowercase:
   - Pengujian lintas PROSES nyata ada di "state bersama antar-instance"
     (tests/rate-limit-child.ts dijalankan via child_process).
   - Fake store memproses perintah secara berurutan seperti Redis
     single-threaded, sehingga race condition teruji.
   - Counter LOKAL (fallback saat Upstash tidak diset/gangguan) diuji
     terpisah: kuota sama 5/jendela, pulih setelah jendela, per-IP,
     dan checkCatalogPdfRateLimit TIDAK PERNAH mengembalikan
     "unavailable".
   ============================================================ */

import http from "node:http";
import type { AddressInfo } from "node:net";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  __resetLocalRateLimitStoreForTests,
  checkCatalogPdfRateLimit,
  createLocalRateLimiter,
  createRateLimiter,
  subjectKeyFromIp,
  trustedClientIp,
} from "./rate-limit";

const execFileAsync = promisify(execFile);

interface FakeEntry {
  count: number;
  expiresAt: number | null;
}

/** Server yang meniru semantik Upstash REST pipeline: INCR/EXPIRE NX/TTL. */
function startFakeUpstash() {
  const store = new Map<string, FakeEntry>();
  let failMode = false;
  let malformedMode = false;
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c: string) => {
      body += c;
    });
    req.on("end", () => {
      if (failMode || !body) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "internal" }));
        return;
      }
      if (malformedMode) {
        // 200 OK tetapi isi pipeline tidak sesuai (terlalu pendek) —
        // kasus yang harus ditolak validasi panjang di rate-limit
        // (SDK sendiri TIDAK melempar untuk respons seperti ini).
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify([{ result: 1 }]));
        return;
      }
      // SDK @upstash/redis mengirim array polos dengan perintah
      // lowercase (mis. ["incr", key]); klien manual dulu memakai
      // {pipeline: [...]} uppercase — dua-duanya diterima di sini.
      const parsed = JSON.parse(body) as string[][] | { pipeline: string[][] };
      const pipeline = Array.isArray(parsed) ? parsed : parsed.pipeline;
      const results: Array<{ result?: number; error?: string }> = [];
      const now = () => Date.now();
      for (const cmd of pipeline) {
        const [rawOp, key, ...args] = cmd;
        const op = String(rawOp).toUpperCase();
        const expired = (e: FakeEntry | undefined): boolean =>
          !!e && e.expiresAt !== null && now() >= e.expiresAt;
        if (op === "INCR") {
          const e = store.get(key);
          if (expired(e)) store.delete(key);
          const cur = store.get(key);
          const count = (cur?.count ?? 0) + 1;
          store.set(key, { count, expiresAt: cur?.expiresAt ?? null });
          results.push({ result: count });
        } else if (op === "EXPIRE") {
          const seconds = Number(args[0]);
          const nx = args[1] === "NX";
          const cur = store.get(key);
          if (expired(cur)) store.delete(key);
          const live = store.get(key);
          if (live && (!nx || live.expiresAt === null)) {
            live.expiresAt = now() + seconds * 1000;
            results.push({ result: 1 });
          } else {
            results.push({ result: 0 });
          }
        } else if (op === "TTL") {
          const cur = store.get(key);
          if (expired(cur)) store.delete(key);
          const live = store.get(key);
          if (!live) results.push({ result: -2 });
          else if (live.expiresAt === null) results.push({ result: -1 });
          else results.push({ result: Math.ceil((live.expiresAt - now()) / 1000) });
        } else {
          results.push({ error: `ERR unknown command '${op}'` });
        }
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(results));
    });
  });
  return new Promise<{ url: string; store: Map<string, FakeEntry>; setFailMode: (v: boolean) => void; setMalformedMode: (v: boolean) => void; close: () => Promise<void> }>(
    (resolve) => {
      server.listen(0, "127.0.0.1", () => {
        const addr = server.address() as AddressInfo;
        resolve({
          url: `http://127.0.0.1:${addr.port}`,
          store,
          setFailMode: (v: boolean) => {
            failMode = v;
          },
          setMalformedMode: (v: boolean) => {
            malformedMode = v;
          },
          close: () =>
            new Promise((done) => server.close(() => done())),
        });
      });
    }
  );
}

let fake: Awaited<ReturnType<typeof startFakeUpstash>>;

beforeAll(async () => {
  fake = await startFakeUpstash();
});

afterAll(async () => {
  await fake.close();
});

describe("trustedClientIp — identitas IP dari proxy terpercaya", () => {
  it("Memakai x-real-ip (disetel platform Vercel)", () => {
    const req = new Request("https://x/api", {
      headers: { "x-real-ip": "203.0.113.9" },
    });
    expect(trustedClientIp(req)).toBe("203.0.113.9");
  });

  it("Fallback x-forwarded-for memakai entri TERAKHIR, bukan entri pertama yang bisa disuntik pengunjung", () => {
    const req = new Request("https://x/api", {
      headers: { "x-forwarded-for": "1.1.1.1, 198.51.100.7" },
    });
    // 1.1.1.1 = nilai buatan pengunjung; 198.51.100.7 = ditambahkan proxy.
    expect(trustedClientIp(req)).toBe("198.51.100.7");
  });

  it("Tanpa header IP -> 'unknown' (bucket terpisah, tetap dibatasi)", () => {
    expect(trustedClientIp(new Request("https://x/api"))).toBe("unknown");
  });

  it("IP di-hash stabil & tidak menyimpan IP mentah sebagai key", () => {
    const h1 = subjectKeyFromIp("203.0.113.9");
    expect(h1).toBe(subjectKeyFromIp("203.0.113.9"));
    expect(h1).not.toContain("203.0.113.9");
    expect(h1).toHaveLength(32);
    expect(subjectKeyFromIp("198.51.100.7")).not.toBe(h1);
  });
});

describe("createRateLimiter — counter bersama via REST (lapis utama)", () => {
  it("1-2. Lima pertama diizinkan; keenam ditolak dengan Retry-After", async () => {
    const limiter = createRateLimiter({ url: fake.url, token: "t", namespace: "t1" });
    for (let i = 0; i < 5; i++) {
      expect((await limiter.check("ip-a")).result).toBe("allowed");
    }
    const sixth = await limiter.check("ip-a");
    expect(sixth.result).toBe("limited");
    if (sixth.result === "limited") {
      // Jendela 300s baru dimulai; sisa TTL harus mendekati 300.
      expect(sixth.retryAfterSeconds).toBeGreaterThanOrEqual(295);
      expect(sixth.retryAfterSeconds).toBeLessThanOrEqual(300);
    }
  });

  it("3. Setelah jendela berakhir, kuota pulih", async () => {
    const limiter = createRateLimiter({
      url: fake.url,
      token: "t",
      namespace: "t2",
      max: 2,
      windowSeconds: 1,
    });
    expect((await limiter.check("ip-b")).result).toBe("allowed");
    expect((await limiter.check("ip-b")).result).toBe("allowed");
    expect((await limiter.check("ip-b")).result).toBe("limited");
    await new Promise((r) => setTimeout(r, 1300));
    expect((await limiter.check("ip-b")).result).toBe("allowed");
  });

  it("6. IP berbeda memiliki kuota terpisah", async () => {
    const limiter = createRateLimiter({ url: fake.url, token: "t", namespace: "t3" });
    for (let i = 0; i < 5; i++) await limiter.check("ip-c");
    expect((await limiter.check("ip-c")).result).toBe("limited");
    // IP lain tidak terdampak.
    expect((await limiter.check("ip-d")).result).toBe("allowed");
  });

  it("5. Permintaan bersamaan tidak melewati batas (race condition)", async () => {
    const limiter = createRateLimiter({ url: fake.url, token: "t", namespace: "t4" });
    const results = await Promise.all(
      Array.from({ length: 12 }, () => limiter.check("ip-e"))
    );
    const allowed = results.filter((r) => r.result === "allowed").length;
    const limited = results.filter((r) => r.result === "limited").length;
    expect(allowed).toBe(5);
    expect(limited).toBe(7);
  });

  it("7. Kegagalan store dijawab eksplisit (unavailable/store_error) oleh lapis UTAMA — ditangani fallback lokal oleh pemanggil", async () => {
    fake.setFailMode(true);
    const limiter = createRateLimiter({ url: fake.url, token: "t", namespace: "t5" });
    const d = await limiter.check("ip-f");
    expect(d).toEqual({ result: "unavailable", reason: "store_error" });
    fake.setFailMode(false);
  });

  it("7b. Store tak terjangkau (jaringan mati) -> unavailable/store_error", async () => {
    const limiter = createRateLimiter({ url: "http://127.0.0.1:1", token: "t" });
    const d = await limiter.check("ip-g");
    expect(d).toEqual({ result: "unavailable", reason: "store_error" });
  });

  it("7c. Respons pipeline rusak -> unavailable/store_error", async () => {
    // 200 OK tetapi isi pipeline terlalu pendek -> ditolak validasi
    // panjang di rate-limit (SDK TIDAK melempar utk respons ini).
    fake.setMalformedMode(true);
    const limiter = createRateLimiter({ url: fake.url, token: "t", namespace: "t5c" });
    expect(await limiter.check("ip-h")).toEqual({
      result: "unavailable",
      reason: "store_error",
    });
    fake.setMalformedMode(false);
  });

  it("Env tidak disetel -> fallback counter LOKAL (allowed/limited), BUKAN unavailable — tombol unduh tetap hidup", async () => {
    const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
    const prevToken = process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    __resetLocalRateLimitStoreForTests();
    const req = new Request("https://x/api", { headers: { "x-real-ip": "203.0.113.20" } });
    try {
      for (let i = 0; i < 5; i++) {
        const d = await checkCatalogPdfRateLimit(req);
        expect(d.result).toBe("allowed");
        if (d.result === "allowed") expect(d.mode).toBe("local");
      }
      const sixth = await checkCatalogPdfRateLimit(req);
      expect(sixth.result).toBe("limited");
      if (sixth.result === "limited") {
        expect(sixth.mode).toBe("local");
        expect(sixth.retryAfterSeconds).toBeGreaterThanOrEqual(1);
        expect(sixth.retryAfterSeconds).toBeLessThanOrEqual(300);
      }
    } finally {
      if (prevUrl !== undefined) process.env.UPSTASH_REDIS_REST_URL = prevUrl;
      if (prevToken !== undefined) process.env.UPSTASH_REDIS_REST_TOKEN = prevToken;
    }
  });

  it("Store bersama down (env diset, store 500) -> fallback counter LOKAL, keputusan tetap definitif", async () => {
    const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
    const prevToken = process.env.UPSTASH_REDIS_REST_TOKEN;
    process.env.UPSTASH_REDIS_REST_URL = "http://127.0.0.1:1"; // tak terjangkau
    process.env.UPSTASH_REDIS_REST_TOKEN = "t";
    __resetLocalRateLimitStoreForTests();
    const req = new Request("https://x/api", { headers: { "x-real-ip": "203.0.113.21" } });
    try {
      const d = await checkCatalogPdfRateLimit(req);
      expect(d.result).toBe("allowed");
      if (d.result === "allowed") expect(d.mode).toBe("local");
    } finally {
      if (prevUrl !== undefined) process.env.UPSTASH_REDIS_REST_URL = prevUrl;
      else delete process.env.UPSTASH_REDIS_REST_URL;
      if (prevToken !== undefined) process.env.UPSTASH_REDIS_REST_TOKEN = prevToken;
      else delete process.env.UPSTASH_REDIS_REST_TOKEN;
    }
  });

  it("Env diset & store sehat -> mode SHARED (counter bersama dipakai)", async () => {
    const prevUrl = process.env.UPSTASH_REDIS_REST_URL;
    const prevToken = process.env.UPSTASH_REDIS_REST_TOKEN;
    process.env.UPSTASH_REDIS_REST_URL = fake.url;
    process.env.UPSTASH_REDIS_REST_TOKEN = "t";
    __resetLocalRateLimitStoreForTests();
    const req = new Request("https://x/api", { headers: { "x-real-ip": "203.0.113.22" } });
    try {
      const d = await checkCatalogPdfRateLimit(req);
      expect(d.result).toBe("allowed");
      if (d.result === "allowed") expect(d.mode).toBe("shared");
    } finally {
      if (prevUrl !== undefined) process.env.UPSTASH_REDIS_REST_URL = prevUrl;
      else delete process.env.UPSTASH_REDIS_REST_URL;
      if (prevToken !== undefined) process.env.UPSTASH_REDIS_REST_TOKEN = prevToken;
      else delete process.env.UPSTASH_REDIS_REST_TOKEN;
    }
  });
});

describe("createLocalRateLimiter — fallback per-instance (kuota sama)", () => {
  it("Lima pertama diizinkan; keenam ditolak dengan Retry-After", async () => {
    const limiter = createLocalRateLimiter({ namespace: "local-t1" });
    for (let i = 0; i < 5; i++) {
      const d = await limiter.check("ip-l1");
      expect(d.result).toBe("allowed");
      if (d.result === "allowed") expect(d.mode).toBe("local");
    }
    const sixth = await limiter.check("ip-l1");
    expect(sixth.result).toBe("limited");
    if (sixth.result === "limited") {
      expect(sixth.retryAfterSeconds).toBeGreaterThanOrEqual(1);
      expect(sixth.retryAfterSeconds).toBeLessThanOrEqual(300);
    }
  });

  it("Setelah jendela berakhir, kuota pulih (EXPIRE NX: jendela dari permintaan pertama)", async () => {
    const limiter = createLocalRateLimiter({ namespace: "local-t2", max: 2, windowSeconds: 1 });
    expect((await limiter.check("ip-l2")).result).toBe("allowed");
    expect((await limiter.check("ip-l2")).result).toBe("allowed");
    expect((await limiter.check("ip-l2")).result).toBe("limited");
    await new Promise((r) => setTimeout(r, 1100));
    expect((await limiter.check("ip-l2")).result).toBe("allowed");
  });

  it("Subjek berbeda memiliki kuota terpisah", async () => {
    const limiter = createLocalRateLimiter({ namespace: "local-t3" });
    for (let i = 0; i < 5; i++) await limiter.check("ip-l3");
    expect((await limiter.check("ip-l3")).result).toBe("limited");
    expect((await limiter.check("ip-l4")).result).toBe("allowed");
  });

  it("Permintaan bersamaan tidak melewati batas (single-threaded event loop)", async () => {
    const limiter = createLocalRateLimiter({ namespace: "local-t4" });
    const results = await Promise.all(
      Array.from({ length: 12 }, () => limiter.check("ip-l5"))
    );
    const allowed = results.filter((r) => r.result === "allowed").length;
    const limited = results.filter((r) => r.result === "limited").length;
    expect(allowed).toBe(5);
    expect(limited).toBe(7);
  });
});

describe("4. State bersama antar-INSTANCE (dua proses nyata, satu store)", () => {
  it("Proses induk + proses anak membaca counter yang sama", async () => {
    // Induks (proses vitest ini) membuat 3 permintaan pertama.
    const limiter = createRateLimiter({ url: fake.url, token: "t", namespace: "t6" });
    expect((await limiter.check("cross-proc")).result).toBe("allowed");
    expect((await limiter.check("cross-proc")).result).toBe("allowed");
    expect((await limiter.check("cross-proc")).result).toBe("allowed");

    // Proses KEDUA (node murni, memori terpisah) melanjutkan counter
    // yang sama lewat store: permintaan ke-4 & ke-5 diizinkan,
    // ke-6 & ke-7 ditolak. Ini mustahil bila state tersimpan per-instance.
    const { stdout } = await execFileAsync(
      process.execPath,
      ["tests/rate-limit-child.ts", fake.url, "t", "cross-proc", "4"],
      { cwd: process.cwd() }
    );
    const results = JSON.parse(stdout) as string[];
    expect(results).toEqual(["allowed", "allowed", "limited", "limited"]);
  });
});
