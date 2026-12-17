import { NextRequest } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

/* ============================================================
   /api/catalog/pdf — On-Demand Catalog PDF Generator
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   Alur (brief §3D): GET -> ambil data pusat TERBARU (pricing-source,
   no-store, TANPA silent fallback) -> validasi (catalog-data throws)
   -> render template CatalogDocument (sama dengan preview /katalog,
   desain katalog referensi 2026: cover full-bleed, Inter/SourceSerif/
   Barlow subset, diagram & QR SVG, foto data-URI) -> Chromium
   printToPDF A4 @page margin 0 -> respons binary.

   - Node.js runtime (Chromium); resource dibebaskan di blok finally.
   - Aset desain (font subset base64 + foto public/) disematkan sebagai
     data-URI — dokumen tetap TANPA request jaringan arbitrer dari
     input pengunjung (aman dari SSRF).
   - Cache-Control: no-store; X-Content-Type-Options: nosniff.
   ============================================================ */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import { fetchFreshPricing, PricingSourceError } from "@/lib/server/pricing-source";
import { checkCatalogPdfRateLimit } from "@/lib/server/rate-limit";
import { buildCatalogData } from "@/lib/server/catalog-data";
import { renderCatalogHtml } from "@/lib/server/catalog-render";
import { catalogCss, catalogFontCss } from "@/components/catalog/catalog-styles";
import { catalogFontDataSources } from "@/components/catalog/catalog-fonts";
import type { CatalogImages } from "@/components/catalog/catalog-assets";

/** Header respons PDF (brief §7). */
const PDF_HEADERS = {
  "Content-Type": "application/pdf",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
} as const;

/** Pesan publik aman utk kegagalan verifikasi data (brief §4B). */
const MSG_DATA_UNVERIFIED =
  "Maaf, katalog belum dapat dibuat karena data harga terbaru tidak dapat diverifikasi. Silakan coba kembali beberapa saat lagi.";

/* ---------- Aset desain: font subset + foto (data-URI base64) ---------- */

const PUBLIC_DIR = path.join(process.cwd(), "public");

/** Foto katalog dari public/ (sudah ada di repo) — dibaca fs + data-URI.
 * Font TIDAK via fs: subset WOFF2 disematkan sebagai modul base64
 * (catalog-fonts.ts) agar repositori tetap full-text dan trace lambda
 * tetap ramping.
 * 2026-12: SEMUA foto (kecuali product = foto konfigurasi komponen)
 * adalah dokumentasi proyek riil upload owner; hero/cover memakai
 * foto dokumentasi atap industri (rasio 3:4 — nyaris tanpa crop A4). */
const IMAGE_FILES: Record<keyof CatalogImages, string> = {
  hero: "portfolio-industrial.jpg",
  logo: "logo-jmse.png",
  owner: "team-owner.jpg",
  villa: "studi-kasus-villa.jpg",
  sawit: "studi-kasus-sawit.jpg",
  residential: "portfolio-residential.jpg",
  plantation: "portfolio-plantation.jpg",
  product: "product-system.jpg",
};

function mimeOf(file: string): string {
  if (file.endsWith(".woff2")) return "font/woff2";
  if (file.endsWith(".png")) return "image/png";
  if (file.endsWith(".jpg") || file.endsWith(".jpeg")) return "image/jpeg";
  return "application/octet-stream";
}

let assetsCache: { images: CatalogImages } | null = null;

/** Baca foto katalog dari public/ menjadi data-URI (cache per instance).
 * Font subset sudah tersedia sebagai data-URI via catalog-fonts.ts. */
async function loadDesignAssets() {
  if (assetsCache) return assetsCache;

  const images = {} as CatalogImages;
  for (const [key, rel] of Object.entries(IMAGE_FILES) as Array<
    [keyof CatalogImages, string]
  >) {
    const buf = await readFile(path.join(PUBLIC_DIR, rel));
    images[key] = `data:${mimeOf(rel)};base64,${buf.toString("base64")}`;
  }

  assetsCache = { images };
  return assetsCache;
}

/* ---------- Rate limit (counter bersama antar-instance) ---------- */

/*
 * Rate limit 5 unduhan / IP / 5 menit via Upstash Redis REST — counter
 * SHARED antar instance serverless Vercel (in-memory Map lama tidak
 * konsisten: tiap instance punya memori sendiri). Detail kebijakan:
 * - IP diambil dari header platform Vercel (x-real-ip), lalu di-hash
 *   untuk key — IP mentah tidak disimpan.
 * - Batas terlampaui -> 429 + Retry-After (sisa TTL jendela).
 * - Store tidak dikonfigurasi / tidak dapat diakses -> 503 EKSPLISIT
 *   (fail-closed; TIDAK ada fallback in-memory diam-diam — pembatasan
 *   yang "tampak berlaku" tapi tidak, lebih berbahaya daripada error
 *   jelas). Lihat src/lib/server/rate-limit.ts.
 */

/** Pesan publik aman utk kegagalan rate limiter (fail-closed). */
const MSG_RATE_LIMIT_UNAVAILABLE =
  "Maaf, layanan unduh katalog sedang tidak tersedia. Silakan coba kembali beberapa saat lagi.";

/** Pesan publik utk terlampaui batas unduhan. */
const MSG_RATE_LIMITED =
  "Terlalu banyak permintaan unduh katalog. Mohon tunggu beberapa menit sebelum mencoba lagi.";

/** Tanggal Asia/Jakarta utk nama file Katalog-Jambi-Solar-Panel-YYYY-MM-DD.pdf. */
function jakartaDateStamp(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export async function GET(request: NextRequest) {
  // Validasi method dilakukan oleh ekspor GET saja (Next menolak method lain
  // dengan 405 otomatis). Rate limit counter bersama (Upstash):
  const rateLimit = await checkCatalogPdfRateLimit(request);
  if (rateLimit.result === "limited") {
    return Response.json(
      { error: "rate_limited", message: MSG_RATE_LIMITED },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(rateLimit.retryAfterSeconds),
        },
      }
    );
  }
  if (rateLimit.result === "unavailable") {
    // Fail-closed eksplisit — tanpa ini pembatasan bisa "hilang" diam-diam
    // saat store down / belum dikonfigurasi.
    console.error(
      "[api/catalog/pdf] rate limiter tidak tersedia:",
      rateLimit.reason
    );
    return Response.json(
      {
        error:
          rateLimit.reason === "not_configured"
            ? "rate_limiter_not_configured"
            : "rate_limiter_unavailable",
        message: MSG_RATE_LIMIT_UNAVAILABLE,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  // 1-2) Ambil data pusat terbaru + validasi penuh. GAGAL = TOLAK.
  let html: string;
  let sourceCheckedLabel: string;
  try {
    const assets = await loadDesignAssets();
    const snapshot = await fetchFreshPricing();
    const data = buildCatalogData(snapshot); // throws bila tidak valid
    sourceCheckedLabel = data.sourceCheckedLabel;
    const css = catalogFontCss(catalogFontDataSources) + catalogCss;
    html = await renderCatalogHtml(data, css, assets.images);
  } catch (err) {
    if (err instanceof PricingSourceError) {
      console.error("[api/catalog/pdf] sumber data gagal:", err.reason, err.message);
    } else {
      console.error("[api/catalog/pdf] build katalog gagal:", err);
    }
    // Pesan aman — tidak membocorkan env/stack.
    return Response.json(
      { error: "data_unverified", message: MSG_DATA_UNVERIFIED },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  // 3) Render PDF via Chromium (serverless build @sparticuz/chromium;
  //    lokal memakai executablePath chrome bila ada).
  let browser: Awaited<ReturnType<typeof puppeteer.launch>> | null = null;
  try {
    const localChrome =
      process.env.PUPPETEER_EXECUTABLE_PATH && process.env.PUPPETEER_EXECUTABLE_PATH.length > 0
        ? process.env.PUPPETEER_EXECUTABLE_PATH
        : undefined;

    // Headless-to-PDF tidak membutuhkan GPU — matikan graphics mode untuk
    // menghemat memori lambda (menghindari OOM 1 GB di Hobby plan).
    if (!localChrome) chromium.setGraphicsMode = false;

    const executablePath = localChrome ?? (await chromium.executablePath());

    browser = await puppeteer.launch({
      args: [...chromium.args, "--no-sandbox", "--disable-setuid-sandbox"],
      executablePath,
      headless: true,
    });

    const page = await browser.newPage();
    try {
      // setContent dengan waitUntil load — HTML inline dengan aset data-URI
      // (font subset + foto), tanpa request jaringan eksternal apa pun.
      await page.setContent(html, {
        waitUntil: "load",
        timeout: 30000,
      });
      // Pastikan seluruh font-face selesai dipakai sebelum layout dicetak
      // (data-URI = instan, namun tetap di-jamin eksplisit).
      await page.evaluate(() => document.fonts.ready);
      await page.emulateMediaType("print");

      // QC best-effort: setiap .cat-page tingginya tepat 297mm dengan footer
      // in-flow 18mm. Konten badan yang melebihi area konten (258mm) akan
      // menumpuk ke area footer tanpa menaikkan scrollHeight halaman — maka
      // yang diukur adalah overflow badan halaman (scrollHeight vs clientHeight
      // dari .cat-page-body). Log agar segera diketahui, konten tak pernah
      // dipotong diam-diam.
      const overflows: string[] = await page.evaluate(() => {
        const out: string[] = [];
        document.querySelectorAll(".cat-page").forEach((el, i) => {
          const body = el.querySelector(".cat-page-body") as HTMLElement | null;
          if (!body) return;
          const spill = body.scrollHeight - body.clientHeight;
          if (spill > 2) {
            const blocks: string[] = [];
            body.querySelectorAll(":scope > *").forEach((b) => {
              const bh = (b as HTMLElement).offsetHeight;
              blocks.push(`${(b as HTMLElement).className || b.tagName}:${Math.round(bh)}`);
            });
            out.push(`halaman-${i + 1}:+${Math.round(spill)}px [${blocks.join(" | ")}]`);
          }
        });
        return out;
      });
      if (overflows.length > 0) {
        console.warn(
          "[api/catalog/pdf] QC: halaman melebihi tinggi A4 (297mm):",
          overflows.join(", ")
        );
      }

      const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
        // @page margin 0 — furniture (running head, folio, cover full-bleed)
        // digambar di dalam template; margin kotak Chromium tidak dipakai.
        margin: { top: "0", right: "0", bottom: "0", left: "0" },
        displayHeaderFooter: false,
        timeout: 30000,
      });

      const filename = `Katalog-Jambi-Solar-Panel-${jakartaDateStamp()}.pdf`;

      // Uint8Array -> ArrayBuffer agar kompatibel dengan BodyInit fetch.
      const pdfBody = pdfBuffer.buffer.slice(
        pdfBuffer.byteOffset,
        pdfBuffer.byteOffset + pdfBuffer.byteLength
      ) as ArrayBuffer;

      return new Response(pdfBody, {
        status: 200,
        headers: {
          ...PDF_HEADERS,
          "Content-Disposition": `attachment; filename="${filename}"`,
        },
      });
    } finally {
      await page.close().catch(() => undefined);
    }
  } catch (err) {
    console.error("[api/catalog/pdf] render PDF gagal:", err);
    // Reason code utk diagnosis (bukan rahasia): browser_launch = Chromium
    // gagal start (binary/lambda), assets = font/foto desain hilang dari
    // bundle, render = halaman/PDF-step, unknown = lain.
    const msg = err instanceof Error ? err.message : String(err);
    const reason = /ENOENT|assets|no such file/i.test(msg)
      ? "assets_missing"
      : /Failed to launch|browserType\.launch|Process|executable/i.test(msg)
        ? "browser_launch"
        : /setContent|pdf|Page|Target|timeout/i.test(msg)
          ? "render"
          : "unknown";
    return Response.json(
      {
        error: "render_failed",
        reason,
        message:
          "Katalog gagal diproses menjadi PDF. Silakan coba kembali beberapa saat lagi.",
      },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  } finally {
    if (browser) {
      await browser.close().catch(() => undefined);
    }
  }
}
