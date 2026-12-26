#!/usr/bin/env node
/**
 * scripts/sync-muara-sabak-images.mjs — materialisasi foto artikel PLTS Muara Sabak.
 *
 * KONTEKS (Round 10, Task 31):
 * Push ke repo ini hanya bisa lewat jalur TEKS (GitHub Contents API via
 * integrasi tanpa izin workflows & tanpa jalur biner — bukti uji lengkap di
 * worklog Round 10). Foto biner karena itu TIDAK di-commit ke git; sebagai
 * gantinya skrip ini mematerialisasikannya ke public/images/plts-muara-sabak/
 * SEBELUM `next build` (dijalin di depan perintah build di package.json —
 * dieksekusi otomatis oleh CI `bun run build` dan Vercel `npm run build`).
 *
 * SUMBER per file (urutan percobaan):
 * 1. File lokal yang sudah ada — idempoten (dev & cache).
 * 2. Vercel Blob publik (permanen): BLOB_BASE.
 * 3. URL produksi situs (permanen setelah deploy pertama): PROD_BASE.
 * 4. Bootstrap tmpfiles.org (hanya rollout awal, kedaluwarsa ±60 menit):
 *    tmpfiles menyajikan HALAMAN unduhan — tautan unduhan asli diekstrak
 *    dari HTML-nya, lalu file diunduh dari tautan tersebut (semua dari
 *    mesin yang sama, kebal IP-lock).
 *
 * INTEGRITAS: manifest sha256 tertanam. SATU byte salah → exit 1
 * (build gagal keras — TIDAK pernah deploy gambar rusak).
 *
 * MIGRASI ke foto biner asli di git (jalur keluar, lihat worklog R10):
 * 1. Jalankan skrip ini → public/images/plts-muara-sabak/ terisi.
 * 2. `git add -f public/images/plts-muara-sabak/` lalu commit
 *    (hash file sudah terverifikasi sama dengan manifest).
 * 3. Hapus skrip ini, hapus `node scripts/sync-muara-sabak-images.mjs &&`
 *    dari perintah build, hapus entri .gitignore untuk folder tersebut.
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DIR = path.join(process.cwd(), "public", "images", "plts-muara-sabak");

/** Blob publik Vercel — permanen (store: jspm-muara-sabak-images, kosong saat
 *  rollout awal; sumber ini aktif begitu blob terisi di masa depan). */
const BLOB_BASE =
  "https://jspm-muara-sabak-images.public.blob.vercel-storage.com/plts-muara-sabak";

/** URL produksi situs — permanen setelah deploy pertama yang berisi foto. */
const PROD_BASE = "https://jambisolarpanel.vercel.app/images/plts-muara-sabak";

/** Bootstrap rollout awal (tmpfiles.org, ±60 menit sejak unggah). */
const BOOTSTRAP = {
  "pemasangan-panel-surya-camp-pemanen.jpg":
    "https://tmpfiles.org/wjA2Nq7Ukxej/pemasangan-panel-surya-camp-pemanen.jpg",
  "panel-surya-2200-wp-atap-camp.jpg":
    "https://tmpfiles.org/wcA1Nb7SkIls/panel-surya-2200-wp-atap-camp.jpg",
  "panel-surya-sisi-camp.jpg":
    "https://tmpfiles.org/wxA5Nz7Ck6Kl/panel-surya-sisi-camp.jpg",
  "layar-inverter-hybrid-plts.jpg":
    "https://tmpfiles.org/wvAgNe7Qk2MM/layar-inverter-hybrid-plts.jpg",
  "kotak-kontrol-timer-plts.jpg":
    "https://tmpfiles.org/wiA3NV7hkbVS/kotak-kontrol-timer-plts.jpg",
  "og-instalasi-plts-muara-sabak.jpg":
    "https://tmpfiles.org/wgAdNx7jkMH1/og-instalasi-plts-muara-sabak.jpg",
};

/** Manifest sha256 — satu byte salah = build gagal. */
const MANIFEST = [
  { file: "pemasangan-panel-surya-camp-pemanen.jpg", sha256: "08b5b90e9cf2a4b06b598f2c45f016cc85f059fb53aff2331f3c7ebf0eae10e6" },
  { file: "panel-surya-2200-wp-atap-camp.jpg", sha256: "7afb0dcfeb28a9f69ff5b029cb564f6196f9ccca0009a7f54446536c3237c48f" },
  { file: "panel-surya-sisi-camp.jpg", sha256: "9c8301c4efcda2b1b26e4abd11e2ec548899a892735e2c5b47c0222ba3fdd0a8" },
  { file: "layar-inverter-hybrid-plts.jpg", sha256: "41b6d19412773d63b12f26196baf46ec66b32c01f36daad3d9c2cb2c9057f50c" },
  { file: "kotak-kontrol-timer-plts.jpg", sha256: "340da51348b37f814ac873b537c2a641642537faef9aed23af2e4df72dee0a78" },
  { file: "og-instalasi-plts-muara-sabak.jpg", sha256: "1ebd2893df41a799427a19435084f95e7d29570eb05beee3f0aa002ce502f87d" },
];

const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

async function fetchBinary(url) {
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

/** tmpfiles.org menyajikan HALAMAN unduhan, bukan byte langsung —
 *  ekstrak tautan unduhan asli dari HTML (semua dari mesin yang sama). */
async function fetchTmpfiles(pageUrl) {
  const res = await fetch(pageUrl, { redirect: "follow" });
  if (!res.ok) throw new Error(`landing HTTP ${res.status}`);
  const html = await res.text();
  const m = html.match(/class="download" href="([^"]+)"/);
  if (!m) throw new Error("tautan unduhan tidak ditemukan di landing tmpfiles");
  return fetchBinary(new URL(m[1], pageUrl).toString());
}

async function tryFetchBinary(url) {
  try {
    return await fetchBinary(url);
  } catch {
    return null;
  }
}

async function main() {
  await mkdir(DIR, { recursive: true });
  let fromLocal = 0,
    fromRemote = 0;

  for (const { file, sha256: want } of MANIFEST) {
    const target = path.join(DIR, file);

    // 1. Lokal — idempoten (dev & cache).
    try {
      const local = await readFile(target);
      if (sha256(local) === want) {
        fromLocal++;
        continue;
      }
      console.warn(`[sync] ${file}: hash lokal tidak cocok — unduh ulang.`);
    } catch {
      /* belum ada */
    }

    // 2. Blob permanen → 3. Produksi → 4. Bootstrap tmpfiles.
    let buf = await tryFetchBinary(`${BLOB_BASE}/${file}`);
    let src = "blob";
    if (!buf) {
      buf = await tryFetchBinary(`${PROD_BASE}/${file}`);
      src = "produksi";
    }
    if (!buf && BOOTSTRAP[file] && !BOOTSTRAP[file].includes("PLACEHOLDER")) {
      try {
        buf = await fetchTmpfiles(BOOTSTRAP[file]);
        src = "bootstrap";
      } catch (e) {
        throw new Error(`${file}: semua sumber gagal (bootstrap: ${e.message})`);
      }
    }
    if (!buf) {
      throw new Error(`${file}: tidak ada sumber tersisa`);
    }

    const got = sha256(buf);
    if (got !== want) {
      throw new Error(
        `${file}: hash ${src} TIDAK cocok (dapat ${got}, ingin ${want}) — berhenti, bukan deploy gambar rusak.`
      );
    }
    await writeFile(target, buf);
    fromRemote++;
    console.log(`[sync] ${file}: dari ${src}.`);
  }

  console.log(
    `[sync] ${fromLocal + fromRemote}/${MANIFEST.length} foto siap (${fromLocal} lokal, ${fromRemote} diunduh).`
  );
}

main().catch((e) => {
  console.error(`[sync] GAGAL: ${e.message}`);
  process.exit(1);
});
