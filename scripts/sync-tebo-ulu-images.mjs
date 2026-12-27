#!/usr/bin/env node
/**
 * scripts/sync-tebo-ulu-images.mjs — materialisasi foto artikel Solar Pump Tebo Ulu.
 *
 * KONTEKS (Round 11): mengikuti pola terverifikasi
 * scripts/sync-muara-sabak-images.mjs (Round 10, audit pasca-merge 10 PASS /
 * 0 FAIL). Push ke repo ini hanya bisa lewat jalur TEKS (GitHub Contents API
 * — tanpa jalur biner; bukti uji di branch test/binary-push Round 10).
 * Foto biner karena itu TIDAK di-commit ke git; skrip ini mematerialisasikan
 * mereka ke public/images/solar-pump-tebo-ulu/ SEBELUM `next build`
 * (dijalin di depan perintah build di package.json — dieksekusi otomatis
 * oleh CI `bun run build` dan Vercel `npm run build`).
 *
 * SUMBER per file (urutan percobaan):
 * 1. File lokal yang sudah ada — idempoten (dev & cache).
 * 2. Vercel Blob publik (permanen): BLOB_BASE — store yang sama dengan
 *    foto Muara Sabak (jspm-muara-sabak-images, hostname aktual
 *    o67lxzkcaw3wdlhk...), path prefix /solar-pump-tebo-ulu (pengisian
 *    hardening oleh owner — opsional, PROD_BASE sudah permanen).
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

const DIR = path.join(process.cwd(), "public", "images", "solar-pump-tebo-ulu");

/** Blob publik Vercel — permanen (store yang sama dengan Muara Sabak;
 *  pengisian opsional oleh owner sebagai hardening — hostname terverifikasi
 *  Round 10, PR #29, merge cc83d0c). */
const BLOB_BASE =
  "https://o67lxzkcaw3wdlhk.public.blob.vercel-storage.com/solar-pump-tebo-ulu";

/** URL produksi situs — permanen setelah deploy pertama yang berisi foto. */
const PROD_BASE = "https://jambisolarpanel.vercel.app/images/solar-pump-tebo-ulu";

/** Bootstrap rollout awal (tmpfiles.org, ±60 menit sejak unggah). */
const BOOTSTRAP = {
  "solar-pump-tebo-ulu-hero.webp":
    "https://tmpfiles.org/wSAuxbdnhogK/solar-pump-tebo-ulu-hero.webp",
  "pengukuran-kedalaman-galian-tebo.webp":
    "https://tmpfiles.org/w8AJx6dEhlny/pengukuran-kedalaman-galian-tebo.webp",
  "rangka-panel-galvanis-tebo.webp":
    "https://tmpfiles.org/w7AdxOdfhOH5/rangka-panel-galvanis-tebo.webp",
  "bak-penampungan-beton-tebo.webp":
    "https://tmpfiles.org/wVAUxQdShSo3/bak-penampungan-beton-tebo.webp",
  "perakitan-pompa-somy-tebo.webp":
    "https://tmpfiles.org/w1AsxLdrhB5m/perakitan-pompa-somy-tebo.webp",
  "tim-perakitan-pompa-tebo.webp":
    "https://tmpfiles.org/wsAMxtd5hHy9/tim-perakitan-pompa-tebo.webp",
  "instalasi-solar-submersible-somy.webp":
    "https://tmpfiles.org/wZANxvdfhyt0/instalasi-solar-submersible-somy.webp",
  "uji-pompa-sumur-tebo.webp":
    "https://tmpfiles.org/wmAIxWdwhHjL/uji-pompa-sumur-tebo.webp",
  "proteksi-elektrikal-solar-pump-tebo.webp":
    "https://tmpfiles.org/wDAkxdd2hzve/proteksi-elektrikal-solar-pump-tebo.webp",
  "og-instalasi-pompa-air-tebo-ulu.jpg":
    "https://tmpfiles.org/wxAqxid6heYq/og-instalasi-pompa-air-tebo-ulu.jpg",
};

/** Manifest sha256 — satu byte salah = build gagal. */
const MANIFEST = [
  { file: "solar-pump-tebo-ulu-hero.webp", sha256: "1365462082d11da413bb09fd63294ea0fc13efc2956098e1515e4066df6f4a32" },
  { file: "pengukuran-kedalaman-galian-tebo.webp", sha256: "05a84bbe5d1d5dd44a7644f1c7a2c90cc8262373bd657abb6c88ab4401399f06" },
  { file: "rangka-panel-galvanis-tebo.webp", sha256: "72046435d54fd427d9de418977433c2f9d1f2c189442b69dd93463ebd2420861" },
  { file: "bak-penampungan-beton-tebo.webp", sha256: "f9edb8ee8fdea04c17cd160e6d506bf9420175a60e06f5a75699564cdc9c6e1c" },
  { file: "perakitan-pompa-somy-tebo.webp", sha256: "e7c0282633285c2c291eb0f33962cefd96eecb8b2ce97b2a108baafab5fd91da" },
  { file: "tim-perakitan-pompa-tebo.webp", sha256: "fbecb566f716ca05cdad85fee824c37a5b02cbfdec61888a7d78dd054be53345" },
  { file: "instalasi-solar-submersible-somy.webp", sha256: "a0af10fe698aaa70b69892e8f90afc7e43ff80bb7b6858962ccc37398fb0efc0" },
  { file: "uji-pompa-sumur-tebo.webp", sha256: "f0b84e3cdd5b081bf25b3311b1f7dbf34f05b43ab7c6de63eb87f1c088979598" },
  { file: "proteksi-elektrikal-solar-pump-tebo.webp", sha256: "06ca9141ea0ff1c157b8c49239bd7c87cb5823949e8a50c40bc4e1ae727f2d9b" },
  { file: "og-instalasi-pompa-air-tebo-ulu.jpg", sha256: "313dec58bbf20564b121b3e9ab3d3c364bd0126b4b01bdbe3471e52f8df9a9fb" },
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
      console.warn(`[sync-tebo] ${file}: hash lokal tidak cocok — unduh ulang.`);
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
    console.log(`[sync-tebo] ${file}: dari ${src}.`);
  }

  console.log(
    `[sync-tebo] ${fromLocal + fromRemote}/${MANIFEST.length} foto siap (${fromLocal} lokal, ${fromRemote} diunduh).`
  );
}

main().catch((e) => {
  console.error(`[sync-tebo] GAGAL: ${e.message}`);
  process.exit(1);
});
