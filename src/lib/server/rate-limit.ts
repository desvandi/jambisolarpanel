/* ============================================================
   RATE LIMIT (server-only) — "selalu membatasi, tidak pernah mati"
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   Dua lapis dengan kebijakan kuota SAMA (brief §13: 5 unduhan /
   IP / 5 menit):

   1. UTAMA — counter BERSAMA Upstash Redis REST via klien resmi
      @upstash/redis (src/lib/redis.ts) dengan pipeline
      [INCR, EXPIRE NX, TTL]; tiap perintah atomic: akurat lintas
      instance serverless Vercel.
   2. FALLBACK — counter LOKAL per-instance (Map in-memory, semantik
      sama INCR + EXPIRE NX + TTL) saat Upstash BELUM dikonfigurasi
      atau store error (timeout/5xx/format rusak). Kuota & jendela
      identik; hanya presisi lintas instance yang berkurang
      (instance baru memulai kuota baru).

   Revisi kebijakan 2026-12-18 — menggantikan kebijakan fail-closed
   lama (PR #18) yang menolak SEMUA unduhan dengan 503 saat env
   Upstash belum diset; insiden produksi: tombol "Unduh Katalog PDF"
   mati total untuk seluruh pengunjung. Prinsip baru: kegagalan
   infra pembatas TIDAK boleh mematikan layanan; penurunan mode
   dicatat ke log (console.warn) untuk diagnosis.

   - IP pengunjung di-hash (SHA-256, dipotong) sebelum menjadi
     bagian key — alamat IP mentah tidak disimpan di store/log.
   - Circuit breaker 60 detik: setelah store error, percobaan ke
     store dilewati (langsung counter lokal) agar latensi unduhan
     tidak menanggung timeout store (4 detik, dikonfigurasi di
     src/lib/redis.ts) berkali-kali saat Upstash gangguan lama.
   - Transport lapis utama sejak koneksi resmi database Upstash
     "Jambisoparpanel" (18 Des 2026) = SDK resmi @upstash/redis.
     Error SDK (5xx, error per-perintah, jaringan/DNS, timeout,
     format URL salah) DITANGKAP di check() lalu diturunkan ke
     counter lokal — modul ini tidak pernah mati karena Upstash.

   Variabel lingkungan (OPSIONAL — kuota tetap berlaku tanpa ini;
   disarankan diset agar pembatasan konsisten lintas instance):
   - UPSTASH_REDIS_REST_URL   (mis. https://xxx.upstash.io)
   - UPSTASH_REDIS_REST_TOKEN

   JANGAN mengimpor modul ini dari komponen client.
   ============================================================ */

import { createHash } from "node:crypto";

// Import relatif BEREKSTENSI .ts: file ini juga dijalankan oleh
// proses node murni (tests/rate-limit-child.ts — native TS tanpa
// bundler) yang tidak mengenali alias "@/". Vitest dan Next.js
// (turbopack) menangani ekstensi .ts dengan baik.
import { __resetRedisClientCacheForTests, getRedis } from "../redis.ts";

/** Kebijakan kuota (brief §13): 5 permintaan / IP / 5 menit. */
export const RATE_LIMIT_MAX = 5;
export const RATE_LIMIT_WINDOW_SECONDS = 300;

/** Lama circuit breaker store setelah error (ms). */
const STORE_BREAKER_MS = 60_000;

/** Pagar ukuran counter lokal — cegah pertumbuhan tak terbatas. */
const LOCAL_STORE_MAX_KEYS = 10_000;

export type RateLimitMode = "shared" | "local";

/** Keputusan DEFINITIF yang dihadapi endpoint — tidak ada "unavailable". */
export type RateLimitDecision =
  | { result: "allowed"; mode: RateLimitMode }
  | { result: "limited"; retryAfterSeconds: number; mode: RateLimitMode };

/** Hasil internal store bersama — kegagalan ditangani fallback lokal. */
type SharedStoreDecision =
  | { result: "allowed" }
  | { result: "limited"; retryAfterSeconds: number }
  | { result: "unavailable"; reason: "not_configured" | "store_error" };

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

  return {
    /**
     * Cek satu permintaan untuk satu subjek (mis. hash IP) via store
     * bersama (klien resmi @upstash/redis). Selalu menambah counter
     * (termasuk permintaan yang ditolak) — menolak di kuota ke-6 dst.
     * Kegagalan store dikembalikan sebagai "unavailable" untuk
     * ditangani fallback lokal oleh pemanggil (checkCatalogPdfRateLimit).
     */
    async check(subject: string): Promise<SharedStoreDecision> {
      const key = `${namespace}:${subject}`;

      const redis = getRedis({ url: opts.url, token: opts.token });
      if (!redis) {
        return { result: "unavailable", reason: "not_configured" };
      }

      let items: unknown[];
      try {
        const pipeline = redis.pipeline();
        pipeline.incr(key);
        // EXPIRE NX: jendela hanya dipasang pada permintaan pertama.
        pipeline.expire(key, windowSeconds, "NX");
        pipeline.ttl(key);
        items = (await pipeline.exec()) as unknown[];
        // SDK mengembalikan array hasil; respons "200 OK" dengan isi
        // yang bentuknya tidak sesuai tetap harus ditolak eksplisit —
        // jangan percaya panjang respons store.
        if (!Array.isArray(items) || items.length !== 3) {
          return { result: "unavailable", reason: "store_error" };
        }
      } catch {
        // 5xx, error per-perintah, jaringan, DNS, timeout 4 s, format
        // URL salah (redis://) — SDK melempar; ditangani fallback lokal.
        return { result: "unavailable", reason: "store_error" };
      }

      const count = Number(items[0]);
      const ttl = Number(items[2]);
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

/* ---------- Counter lokal per-instance (fallback) ---------- */

interface LocalEntry {
  count: number;
  /** Milidetik epoch saat jendela berakhir (EXPIRE NX: dipasang sekali). */
  expiresAt: number;
}

const localStore = new Map<string, LocalEntry>();

/** Buang entri kedaluwarsa; bila masih kelebihan, buang yang terlama. */
function sweepLocalStore(now: number): void {
  if (localStore.size <= LOCAL_STORE_MAX_KEYS) return;
  for (const [key, entry] of localStore) {
    if (entry.expiresAt <= now) localStore.delete(key);
  }
  if (localStore.size <= LOCAL_STORE_MAX_KEYS) return;
  const excess = localStore.size - LOCAL_STORE_MAX_KEYS;
  let removed = 0;
  for (const key of localStore.keys()) {
    if (removed >= excess) break;
    localStore.delete(key);
    removed++;
  }
}

export interface LocalRateLimiterOptions {
  /** Prefix key (namespace endpoint). */
  namespace?: string;
  /** Batas per subjek per jendela — default 5. */
  max?: number;
  /** Panjang jendela dalam detik — default 300 (5 menit). */
  windowSeconds?: number;
}

/** Counter rate limit in-memory per-instance — semantik INCR + EXPIRE NX + TTL. */
export function createLocalRateLimiter(opts: LocalRateLimiterOptions = {}) {
  const max = opts.max ?? RATE_LIMIT_MAX;
  const windowSeconds = opts.windowSeconds ?? RATE_LIMIT_WINDOW_SECONDS;
  const namespace = opts.namespace ?? "jmse:ratelimit:catalog-pdf";

  return {
    async check(subject: string): Promise<RateLimitDecision> {
      const key = `${namespace}:${subject}`;
      const now = Date.now();

      const existing = localStore.get(key);
      if (existing && existing.expiresAt <= now) {
        localStore.delete(key); // jendela berakhir -> kuota pulih
      }
      const live = localStore.get(key);
      const count = (live?.count ?? 0) + 1;
      // EXPIRE NX: jendela dipasang hanya pada permintaan pertama.
      const expiresAt = live?.expiresAt ?? now + windowSeconds * 1000;
      localStore.set(key, { count, expiresAt });
      sweepLocalStore(now);

      if (count > max) {
        return {
          result: "limited",
          retryAfterSeconds: Math.max(1, Math.ceil((expiresAt - Date.now()) / 1000)),
          mode: "local",
        };
      }
      return { result: "allowed", mode: "local" };
    },
  };
}

/* ---------- Pemeriksaan endpoint (fallback otomatis) ---------- */

/** Circuit breaker store bersama — 0 = boleh dicoba. */
let sharedStoreOpenAt = 0;
/** Tanda sudah pernah warning "belum dikonfigurasi" (hindari spam log). */
let warnedNotConfigured = false;

/**
 * Pemeriksaan rate limit endpoint katalog PDF dari Request aktual.
 * Membaca konfigurasi env saat pemanggilan (mudah diuji).
 *
 * SELALU mengembalikan keputusan definitif (allowed/limited) — tidak
 * pernah "unavailable":
 * - Upstash diset & sehat -> counter bersama (mode "shared").
 * - Upstash belum diset / store error / circuit breaker terbuka ->
 *   counter lokal per-instance (mode "local") dengan kuota sama.
 */
export async function checkCatalogPdfRateLimit(
  request: Request
): Promise<RateLimitDecision> {
  const subject = subjectKeyFromIp(trustedClientIp(request));
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token && Date.now() >= sharedStoreOpenAt) {
    const shared = await createRateLimiter({ url, token }).check(subject);
    if (shared.result === "allowed") {
      return { result: "allowed", mode: "shared" };
    }
    if (shared.result === "limited") {
      return {
        result: "limited",
        retryAfterSeconds: shared.retryAfterSeconds,
        mode: "shared",
      };
    }
    // Store error: buka circuit breaker, lanjut counter lokal.
    sharedStoreOpenAt = Date.now() + STORE_BREAKER_MS;
    console.warn(
      "[rate-limit] store bersama gagal — fallback counter lokal per-instance:",
      shared.reason
    );
  } else if (!url || !token) {
    if (!warnedNotConfigured) {
      warnedNotConfigured = true;
      console.warn(
        "[rate-limit] UPSTASH_REDIS_REST_URL/TOKEN belum diset — memakai counter lokal per-instance (kuota 5 unduhan/IP/5 menit tetap berlaku). Set env utk pembatasan konsisten lintas instance (lihat .env.example)."
      );
    }
  }

  return createLocalRateLimiter().check(subject);
}

/** KHUSUS PENGUJIAN TEST — kosongkan state lokal antar test. */
export function __resetLocalRateLimitStoreForTests(): void {
  localStore.clear();
  sharedStoreOpenAt = 0;
  warnedNotConfigured = false;
  __resetRedisClientCacheForTests();
}
