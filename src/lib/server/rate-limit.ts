/* ============================================================
   RATE LIMIT SHARED COUNTER (server-only) — lintas instance
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   Menggantikan in-memory Map (per-instance, tidak konsisten saat
   serverless berjalan pada banyak instance) dengan counter bersama
   Upstash Redis via REST API (tanpa dependensi npm baru):

   - Pipeline [INCR, EXPIRE NX, TTL]: INCR atomic; EXPIRE NX memasang
     TTL tepat satu kali di awal jendela; TTL memberi sisa waktu untuk
     header Retry-After. Setiap perintah atomic sendiri, sehingga
     pipeline aman terhadap interleave klien lain.
   - Counter lintas instance (semua instance serverless memakai
     penyimpanan yang sama) + TTL otomatis membersihkan key.
   - IP pengunjung di-hash (SHA-256, dipotong) sebelum menjadi bagian
     key — alamat IP mentah tidak disimpan di store maupun log.
   - Kegagalan store TIDAK diam-diam jatuh kembali ke in-memory Map
     (bisa dipalsukan). Kebijakan eksplisit fail-closed: pemanggil
     menerima "unavailable" dan endpoint menolak dengan 503.

   Variabel lingkungan (sama seperti konsol Upstash, tanpa akronim baru):
   - UPSTASH_REDIS_REST_URL   (mis. https://xxx.upstash.io)
   - UPSTASH_REDIS_REST_TOKEN

   Alternatif yang dievaluasi (dokumentasi lengkap di PR / worklog):
   - Vercel WAF Rate Limiting: lapisan edge yang bagus, tetapi hitungan
     per-region sehingga tidak menjamin batas global konsisten
     (https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting).
   - Edge Config: TIDAK untuk counter frekuensi tinggi (bukan use case-nya).

   JANGAN mengimpor modul ini dari komponen client.
   ============================================================ */

import { createHash } from "node:crypto";

/** Kebijakan awal dipertahankan (brief §13): 5 permintaan / IP / 5 menit. */
export const RATE_LIMIT_MAX = 5;
export const RATE_LIMIT_WINDOW_SECONDS = 300;

/** Batas waktu tunggu store bersama — gagal cepat, kebijakan gagal eksplisit. */
const STORE_TIMEOUT_MS = 4000;

export type RateLimitDecision =
  | { result: "allowed" }
  | { result: "limited"; retryAfterSeconds: number }
  | {
      result: "unavailable";
      reason: "not_configured" | "store_error";
    };

export interface RateLimiterOptions {
  /** URL REST Redis (mis. https://xxx.upstash.io). */
  url: string;
  /** Token REST Redis. */
  token: string;
  /** Prefix key (namespace endpoint). */
  namespace?: string;
  /** Batas per subjek per jendela — default 5. */
  max?: number;
  /** Panjang jendela dalam detik — default 300 (5 menit). */
  windowSeconds?: number;
  /** Untuk pengujian; default fetch global. */
  fetchImpl?: typeof fetch;
}

interface UpstashPipelineItem {
  result?: unknown;
  error?: string;
}

/**
 * Identitas IP dari proxy terpercaya platform (Vercel), BUKAN nilai
 * yang bisa disetel pengunjung:
 * - x-real-ip: disetel Vercel untuk setiap permintaan.
 * - Fallback x-forwarded-for: entri TERAKHIR (di-append oleh proxy
 *   terakhir/Vercel). Entri PERTAMA bisa disuntik pengunjung, jadi
 *   tidak dipakai.
 */
export function trustedClientIp(request: Request): string {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const xff = request.headers
    .get("x-forwarded-for")
    ?.split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (xff && xff.length > 0) return xff[xff.length - 1];
  return "unknown";
}

/** IP di-hash agar IP mentah tidak tersimpan di store bersama / log. */
export function subjectKeyFromIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

export function createRateLimiter(opts: RateLimiterOptions) {
  const max = opts.max ?? RATE_LIMIT_MAX;
  const windowSeconds = opts.windowSeconds ?? RATE_LIMIT_WINDOW_SECONDS;
  const namespace = opts.namespace ?? "jmse:ratelimit:catalog-pdf";
  const doFetch = opts.fetchImpl ?? fetch;

  return {
    /**
     * Cek satu permintaan untuk satu subjek (mis. hash IP).
     * Selalu menambah counter (termasuk permintaan yang ditolak), sesuai
     * perilaku limiter sebelumnya — menolak di kuota ke-6 dst.
     */
    async check(subject: string): Promise<RateLimitDecision> {
      const key = `${namespace}:${subject}`;
      const pipeline = [
        ["INCR", key],
        ["EXPIRE", key, String(windowSeconds), "NX"],
        ["TTL", key],
      ] as const;

      let items: UpstashPipelineItem[];
      try {
        const res = await doFetch(opts.url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${opts.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ pipeline }),
          cache: "no-store",
          signal: AbortSignal.timeout(STORE_TIMEOUT_MS),
        });
        if (!res.ok) {
          return { result: "unavailable", reason: "store_error" };
        }
        items = (await res.json()) as UpstashPipelineItem[];
        if (!Array.isArray(items) || items.length !== 3) {
          return { result: "unavailable", reason: "store_error" };
        }
        for (const item of items) {
          if (item.error || item.result === undefined) {
            return { result: "unavailable", reason: "store_error" };
          }
        }
      } catch {
        // Timeout, jaringan, DNS, dsb. — gagal eksplisit, bukan fail-open.
        return { result: "unavailable", reason: "store_error" };
      }

      const count = Number(items[0].result);
      const ttl = Number(items[2].result);
      if (!Number.isFinite(count) || !Number.isFinite(ttl)) {
        return { result: "unavailable", reason: "store_error" };
      }
      if (count > max) {
        // retryAfter: sisa TTL jendela; minimal 1 detik.
        return {
          result: "limited",
          retryAfterSeconds: Math.max(1, Math.ceil(ttl)),
        };
      }
      return { result: "allowed" };
    },
  };
}

/**
 * Pemeriksaan rate limit endpoint katalog PDF dari Request aktual.
 * Membaca konfigurasi env saat pemanggilan (mudah diuji).
 *
 * Kebijakan kegagalan (fail-closed, eksplisit):
 * - UPSTASH_REDIS_REST_URL/TOKEN tidak disetel -> "not_configured";
 *   endpoint menolak dengan 503. TIDAK ada fallback in-memory diam-diam.
 * - Store tidak dapat diakses / format rusak -> "store_error"; 503.
 */
export async function checkCatalogPdfRateLimit(
  request: Request
): Promise<RateLimitDecision> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) {
    return { result: "unavailable", reason: "not_configured" };
  }
  const limiter = createRateLimiter({ url, token });
  return limiter.check(subjectKeyFromIp(trustedClientIp(request)));
}
