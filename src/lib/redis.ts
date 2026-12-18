/* ============================================================
   UPSTASH REDIS (server-only) — klien bersama resmi @upstash/redis
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   Database: "Jambisoparpanel" (id 9818d24f-6ba5-4950-b2c0-216b97431fc1)
   Konsumen saat ini: rate limit /api/catalog/pdf
   (src/lib/server/rate-limit.ts).

   Env (dibaca SAAT PEMANGGILAN, bukan saat import — agar mudah diuji
   dan tidak pernah crash saat env belum diset):
   - UPSTASH_REDIS_REST_URL    format https://<id>.upstash.io —
     BUKAN redis://... (insiden 18 Des 2026: env salah format bikin
     store bersama selalu error; lihat docs/postmortem/
     2026-12-18-unduh-katalog-error-berulang.md bagian Tindakan ③).
   - UPSTASH_REDIS_REST_TOKEN  token bagian "REST API" di konsol
     Upstash (bukan password koneksi TCP Redis).

   Prinsip "selalu membatasi, tidak pernah mati" (PR #21):
   - getRedis() mengembalikan null bila env belum diset — pemanggil
     wajib punya jalur fallback; modul ini TIDAK PERNAH throw hanya
     karena env kosong.
   - Klien di-cache per pasangan (url, token): objek ringan, dipakai
     ulang lintas permintaan (serverless = satu objek per instance).
   - Gagal-cepat: retry DIMATIKAN + timeout respons 4 detik PER
     permintaan (paritas implementasi fetch lama); error apa pun
     (5xx/jaringan/format rusak) ditangkap pemanggil lalu diturunkan
     ke counter lokal — circuit breaker 60 s ada di rate-limit.ts.

   JANGAN mengimpor modul ini dari komponen client.
   ============================================================ */

import { Redis } from "@upstash/redis";

/** Batas waktu tunggu respons per permintaan — gagal cepat lalu fallback. */
export const REDIS_RESPONSE_TIMEOUT_MS = 4_000;

const clientCache = new Map<string, Redis>();

/**
 * Klien Upstash Redis REST bersama; dibuat sekali per pasangan
 * (url, token) lalu dipakai ulang lintas permintaan. Mengembalikan
 * null bila env belum diset — pemanggil melanjutkan dengan fallback
 * lokal (jangan throw di jalur ini).
 *
 * Opts.url / Opts.token: nilai eksplisit (mis. saat pengujian);
 * default membaca process.env.UPSTASH_REDIS_REST_URL / _TOKEN.
 */
export function getRedis(
  opts?: {
    url?: string;
    token?: string;
  }
): Redis | null {
  const url = opts?.url ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = opts?.token ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const cacheKey = `${url}\n${token}`;
  let client = clientCache.get(cacheKey);
  if (!client) {
    client = new Redis({
      url,
      token,
      // Rate limit TIDAK boleh kena cache fetch Next.js.
      cache: "no-store",
      // Gagal-cepat: satu percobaan per permintaan (paritas
      // implementasi lama); kegagalan ditangani fallback lokal.
      retry: false,
      // Timeout BARU per permintaan (bukan sekali saat konstruktor),
      // sehingga klien hasil cache tetap sehat lintas permintaan.
      signal: () => AbortSignal.timeout(REDIS_RESPONSE_TIMEOUT_MS),
    });
    clientCache.set(cacheKey, client);
  }
  return client;
}

/** KHUSUS PENGUJIAN — kosongkan cache klien antar test. */
export function __resetRedisClientCacheForTests(): void {
  clientCache.clear();
}
