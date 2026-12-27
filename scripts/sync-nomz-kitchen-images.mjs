#!/usr/bin/env node
/**
 * scripts/sync-nomz-kitchen-images.mjs — materialisasi foto artikel PLTS Hybrid
 * NOMZ KITCHEN (Round 12).
 *
 * KONTEKS (Round 12): mengikuti pola terverifikasi
 * scripts/sync-tebo-ulu-images.mjs (Round 11, PR #31 merge fb96e1b, verifikasi
 * produksi 10/10 SHA-256 MATCH) dan scripts/sync-muara-sabak-images.mjs
 * (Round 10, audit pasca-merge 10 PASS / 0 FAIL). Push ke repo ini hanya bisa
 * lewat jalur TEKS (GitHub Contents API — tanpa jalur biner; bukti uji di
 * branch test/binary-push Round 10). Foto biner karena itu TIDAK di-commit ke
 * git; skrip ini mematerialisasikan mereka ke
 * public/images/plts-hybrid-nomz-kitchen/ SEBELUM `next build` (dijalin di
 * depan perintah build di package.json — dieksekusi otomatis oleh CI
 * `bun run build` dan Vercel `npm run build`).
 *
 * SUMBER per file (urutan percobaan):
 * 1. File lokal yang sudah ada — idempoten (dev & cache).
 * 2. Vercel Blob publik (permanen): BLOB_BASE — store yang sama dengan
 *    foto Muara Sabak & Tebo Ulu (hostname o67lxzkcaw3wdlhk...), path prefix
 *    /plts-hybrid-nomz-kitchen (pengisian hardening oleh owner — opsional,
 *    PROD_BASE sudah permanen).
 * 3. URL produksi situs (permanen setelah deploy pertama): PROD_BASE.
 * 4. Bootstrap tmpfiles.org (hanya rollout awal, kedaluwarsa ±60 menit):
 *    tmpfiles menyajikan HALAMAN unduhan — tautan unduhan asli diekstrak
 *    dari HTML-nya, lalu file diunduh dari tautan tersebut.
 *
 * INTEGRITAS: manifest sha256 tertanam. SATU byte salah → exit 1
 * (build gagal keras — TIDAK pernah deploy gambar rusak).
 */
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const DIR = path.join(process.cwd(), "public", "images", "plts-hybrid-nomz-kitchen");

/** Blob publik Vercel — permanen (store sama dengan Muara Sabak R10 & Tebo Ulu R11;
 *  pengisian opsional oleh owner sebagai hardening). */
const BLOB_BASE =
  "https://o67lxzkcaw3wdlhk.public.blob.vercel-storage.com/plts-hybrid-nomz-kitchen";

/** URL produksi situs — permanen setelah deploy pertama yang berisi foto. */
const PROD_BASE = "https://jambisolarpanel.vercel.app/images/plts-hybrid-nomz-kitchen";

/** Bootstrap rollout awal (tmpfiles.org, ±60 menit sejak unggah). */
const BOOTSTRAP = {
  "nomz-kitchen-lokasi-hero.webp": "https://tmpfiles.org/w9A1xXa9d8dk/nomz-kitchen-lokasi-hero.webp",
  "canopy-panel-surya-nomz.webp": "https://tmpfiles.org/wmAgx3aSd80K/canopy-panel-surya-nomz.webp",
  "inverter-hybrid-zamdon-nomz.webp": "https://tmpfiles.org/wlAex2afdA74/inverter-hybrid-zamdon-nomz.webp",
  "baterai-megmet-nomz.webp": "https://tmpfiles.org/wZASxTagdTyP/baterai-megmet-nomz.webp",
  "layar-inverter-plts-nomz.webp": "https://tmpfiles.org/wrAJx8aVdDXj/layar-inverter-plts-nomz.webp",
  "panel-distribusi-pln-nomz.webp": "https://tmpfiles.org/wuAKxcavdgv4/panel-distribusi-pln-nomz.webp",
  "persiapan-material-nomz.webp": "https://tmpfiles.org/wzAGx6aUdHY3/persiapan-material-nomz.webp",
  "monitoring-plts-nomz.webp": "https://tmpfiles.org/wfAPxYaed81K/monitoring-plts-nomz.webp",
  "og-instalasi-plts-hybrid-nomz-kitchen.jpg": "https://tmpfiles.org/weAhxKazdJFU/og-instalasi-plts-hybrid-nomz-kitchen.jpg",
};

/** Manifest sha256 — satu byte salah = build gagal. */
const MANIFEST = [
  { file: "nomz-kitchen-lokasi-hero.webp", sha256: "a4c803177d6db6f0f58220a4ecb69a77082bfed91a69c27aab1283910c2a2ec5" },
  { file: "canopy-panel-surya-nomz.webp", sha256: "5782f456030df3370a7bd6f6a41e1375448407ddcdfecdce89bd9c786f28e290" },
  { file: "inverter-hybrid-zamdon-nomz.webp", sha256: "656b916da4faecc518a02b65a62d78c3a1838067da15a253c73edb850d24b131" },
  { file: "baterai-megmet-nomz.webp", sha256: "00f5691aa8d7aa35db83ac16b8e377aa268a12325b6dcfacb582b3cefd869ee0" },
  { file: "layar-inverter-plts-nomz.webp", sha256: "39120d820cf8ec1651729fffa11caebde3ada1c2cd254eed81a45e3a35b4afbe" },
  { file: "panel-distribusi-pln-nomz.webp", sha256: "973d5976f2743e70550f5f1add8a0d13962d1f2eb07c3d1a0e913fba03f61b06" },
  { file: "persiapan-material-nomz.webp", sha256: "ecea24a8640a2dd4e25635a62e89851a09dbb38cafecda569e14af41824d89a7" },
  { file: "monitoring-plts-nomz.webp", sha256: "4a40d27b62f6839a2f5fcf9e68c19f0cb7c98c9e35d83ca5968faf9cf9bf0931" },
  { file: "og-instalasi-plts-hybrid-nomz-kitchen.jpg", sha256: "ad988a675cc7a1f317d278916900abad423e78b50d1246be4632056b1f3c642a" },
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
      console.warn(`[sync-nomz] ${file}: hash lokal tidak cocok — unduh ulang.`);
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
    console.log(`[sync-nomz] ${file}: dari ${src}.`);
  }

  console.log(
    `[sync-nomz] ${fromLocal + fromRemote}/${MANIFEST.length} foto siap (${fromLocal} lokal, ${fromRemote} diunduh).`
  );
}

main().catch((e) => {
  console.error(`[sync-nomz] GAGAL: ${e.message}`);
  process.exit(1);
});
