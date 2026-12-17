import { NextRequest } from "next/server";

/* ============================================================
   /api/catalog/pdf — On-Demand Catalog PDF Generator
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   Alur (brief §3D): GET -> ambil data pusat TERBARU (pricing-source,
   no-store, TANPA silent fallback) -> validasi (catalog-data throws)
   -> render template CatalogDocument (sama dengan preview /katalog)
   -> Chromium printToPDF A4 -> respons binary.

   - Node.js runtime (Chromium); resource dibebaskan di blok finally.
   - Tidak menerima input HTML/URL dari pengunjung (aman dari SSRF).
   - Cache-Control: no-store; X-Content-Type-Options: nosniff.
   - Rate limit best-effort in-memory per instance (bukan jaminan
     global di serverless — didokumentasikan di laporan).
   ============================================================ */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import { fetchFreshPricing, PricingSourceError } from "@/lib/server/pricing-source";
import { buildCatalogData } from "@/lib/server/catalog-data";
import { renderCatalogHtml } from "@/lib/server/catalog-render";
import { catalogCss } from "@/components/catalog/catalog-styles";/** Header respons PDF (brief §7). */
const PDF_HEADERS = {
  "Content-Type": "application/pdf",
  "Cache-Control": "no-store",
  "X-Content-Type-Options": "nosniff",
} as const;

/** Pesan publik aman utk kegagalan verifikasi data (brief §4B). */
const MSG_DATA_UNVERIFIED =
  "Maaf, katalog belum dapat dibuat karena data harga terbaru tidak dapat diverifikasi. Silakan coba kembali beberapa saat lagi.";

/** Rate limit best-effort: 5 unduhan / IP / 5 menit per instance. */
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const rateBucket = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (rateBucket.get(ip) ?? []).filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
  hits.push(now);
  rateBucket.set(ip, hits);
  // Bersihkan bucket usang agar memori tidak bocor.
  if (rateBucket.size > 500) {
    for (const [k, v] of rateBucket) {
      if (v.every((t) => now - t >= RATE_LIMIT_WINDOW_MS)) rateBucket.delete(k);
    }
  }
  return hits.length > RATE_LIMIT_MAX;
}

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
  // dengan 405 otomatis). Rate limit best-effort:
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (rateLimited(ip)) {
    return Response.json(
      {
        error: "rate_limited",
        message:
          "Terlalu banyak permintaan unduh katalog. Mohon tunggu beberapa menit sebelum mencoba lagi.",
      },
      { status: 429, headers: { "Cache-Control": "no-store" } }
    );
  }

  // 1-2) Ambil data pusat terbaru + validasi penuh. GAGAL = TOLAK.
  let html: string;
  let sourceCheckedLabel: string;
  try {
    const snapshot = await fetchFreshPricing();
    const data = buildCatalogData(snapshot); // throws bila tidak valid
    sourceCheckedLabel = data.sourceCheckedLabel;
    html = await renderCatalogHtml(data, catalogCss);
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
      // v158: args + executablePath (graphicsMode opsional; defaultViewport
      // sudah tidak tersedia — viewport diatur per-page).
      args: [...chromium.args, "--no-sandbox", "--disable-setuid-sandbox"],
      executablePath,
      headless: true,
    });

    const page = await browser.newPage();
    try {
      // setContent dengan waitUntil load — HTML inline tanpa resource
      // eksternal (font sistem & emoji Chromium), sehingga tidak ada
      // permintaan jaringan arbitrer dari input pengunjung. Tidak perlu
      // networkidle0: dokumen ini tidak memuat <script>/<img> apa pun.
      await page.setContent(html, {
        waitUntil: "load",
        timeout: 30000,
      });
      await page.emulateMediaType("print");

      const pdfBuffer = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: { top: "14mm", right: "14mm", bottom: "14mm", left: "14mm" },
        displayHeaderFooter: true,
        headerTemplate: "<div></div>",
        footerTemplate: `
          <div style="width:100%; font-size:7px; color:#5b6675; padding:0 14mm;
                      display:flex; justify-content:space-between; font-family:Arial,sans-serif;">
            <span>${sourceCheckedLabel}</span>
            <span>Halaman <span class="pageNumber"></span> / <span class="totalPages"></span></span>
          </div>`,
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
    // gagal start (binary/lambda), render = halaman/PDF-step, unknown = lain.
    const msg = err instanceof Error ? err.message : String(err);
    const reason = /Failed to launch|browserType\.launch|Process|executable/i.test(msg)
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
