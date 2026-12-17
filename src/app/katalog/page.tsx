import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, RefreshCw, ShieldCheck, FileText } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { FloatingButtons } from "@/components/landing/FloatingButtons";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { CatalogDocument } from "@/components/catalog/CatalogDocument";
import { KatalogDownloadButton } from "@/components/catalog/KatalogDownloadButton";
import { KatalogRetryButton } from "@/components/catalog/KatalogRetryButton";
import { fetchFreshPricing, PricingSourceError } from "@/lib/server/pricing-source";
import { buildCatalogData } from "@/lib/server/catalog-data";
import { catalogCss, catalogFontCss } from "@/components/catalog/catalog-styles";
import { catalogFontDataSources } from "@/components/catalog/catalog-fonts";
import type { CatalogImages } from "@/components/catalog/catalog-assets";

/** Sumber gambar preview — URL public/ (PDF memakai data-URI base64).
 * 2026-12: foto dokumentasi proyek riil (kecuali product = foto
 * konfigurasi komponen); hero/cover = foto dokumentasi atap industri. */
const previewImages: CatalogImages = {
  hero: "/portfolio-industrial.jpg",
  logo: "/logo-jmse.png",
  owner: "/team-owner.jpg",
  villa: "/studi-kasus-villa.jpg",
  sawit: "/studi-kasus-sawit.jpg",
  residential: "/portfolio-residential.jpg",
  plantation: "/portfolio-plantation.jpg",
  product: "/product-system.jpg",
};

/**
 * /katalog — katalog digital dinamis (brief: Dynamic Catalogue &
 * On-Demand PDF Generation).
 *
 * - Halaman DYNAMIC (no-store): setiap kunjungan mengambil data harga
 *   TERBARU langsung dari sumber pusat (pricing-source.ts — fetch
 *   Apps Script tanpa cache, TANPA stale fallback / default).
 * - Bila sumber gagal: halaman menampilkan PESAN ERROR JELAS +
 *   tombol coba lagi — TIDAK pernah menampilkan katalog harga lama
 *   secara diam-diam (brief §4B).
 * - Preview HTML dan PDF memakai template CatalogDocument yang sama.
 */

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  path: "/katalog",
  title: "Katalog Produk & Layanan — PT Jaya Mandiri Smart Energy | Jambi Solar Panel",
  description:
    "Katalog digital resmi Jambi Solar Panel: paket PLTS rumah tangga, bisnis, industri, solar pump, PJUTS, EV charging, dan Smart IoT — harga terbaru langsung dari sistem kami. Unduh versi PDF.",
  ogImageAlt:
    "Katalog produk dan layanan energi surya — Jambi Solar Panel, PT. Jaya Mandiri Smart Energy",
});

export default async function KatalogPage() {
  let data: Awaited<ReturnType<typeof buildCatalogData>> | null = null;
  let error: string | null = null;

  try {
    data = buildCatalogData(await fetchFreshPricing());
  } catch (err) {
    if (err instanceof PricingSourceError || err instanceof Error) {
      error = err.message;
    } else {
      error = "Sumber data harga tidak dapat diakses.";
    }
    console.error("[/katalog] gagal membangun data katalog:", error);
  }

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Katalog", path: "/katalog" },
        ])}
      />
      <Navbar />

      <main className="min-h-screen bg-background">
        {/* Panel aksi (di atas preview, hidden saat print) */}
        <section className="no-print bg-navy text-white">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14">
            <div className="flex items-center gap-2 text-sm text-white/60 mb-4">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 hover:text-solar transition-colors"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden />
                Kembali ke Beranda
              </Link>
            </div>
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-solar/15 border border-solar/30 text-solar text-xs font-semibold tracking-wide">
                  <FileText className="h-3.5 w-3.5" aria-hidden />
                  KATALOG DIGITAL — DATA TERBARU
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  Katalog Produk &amp; Layanan
                  <span className="block text-solar mt-1">Jambi Solar Panel</span>
                </h1>
                <p className="mt-3 text-white/70 leading-relaxed">
                  Seluruh harga pada katalog ini diambil langsung dari sistem
                  harga pusat kami saat halaman dibuka — bukan file statis.
                  Unduh versi PDF-nya kapan pun Anda butuh, dibuat otomatis
                  dengan data yang sudah diverifikasi.
                </p>
                {data ? (
                  <p className="mt-3 text-xs text-white/50 flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden />
                    {data.sourceCheckedLabel}
                  </p>
                ) : null}
              </div>

              <div className="flex-shrink-0">
                {data ? (
                  <KatalogDownloadButton />
                ) : (
                  <div className="rounded-xl border border-red-400/30 bg-red-950/40 px-5 py-4 max-w-sm">
                    <p className="text-sm text-red-200 font-semibold mb-1">
                      Katalog belum dapat ditampilkan
                    </p>
                    <p className="text-xs text-red-200/80 leading-relaxed">{error}</p>
                    <KatalogRetryButton />
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Preview katalog (template yang sama dengan PDF) */}
        {data ? (
          <section className="py-8 md:py-12">
            <div className="max-w-[210mm] mx-auto px-2 sm:px-4">
              <style
                dangerouslySetInnerHTML={{
                  __html: catalogFontCss(catalogFontDataSources) + catalogCss,
                }}
              />
              <CatalogDocument data={data} images={previewImages} />
            </div>
          </section>
        ) : (
          <section className="py-20">
            <div className="max-w-xl mx-auto px-4 text-center">
              <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mb-5">
                <RefreshCw className="h-7 w-7 text-amber-600" aria-hidden />
              </div>
              <h2 className="text-xl font-bold mb-3">
                Maaf, katalog belum dapat dibuat
              </h2>
              <p className="text-muted-foreground leading-relaxed mb-2">
                Data harga terbaru tidak dapat diverifikasi saat ini, dan kami
                tidak menampilkan katalog dengan harga lama atau perkiraan.
              </p>
              <p className="text-sm text-muted-foreground/70 mb-6">{error}</p>
              <p className="text-sm text-muted-foreground">
                Silakan coba kembali beberapa saat lagi, atau hubungi kami
                langsung via WhatsApp untuk penawaran terbaru.
              </p>
            </div>
          </section>
        )}
      </main>

      <FloatingButtons />
      <Footer />
    </>
  );
}
