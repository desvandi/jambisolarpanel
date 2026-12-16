import {
  Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";
import { FloatingButtons } from "@/components/landing/FloatingButtons";
import { ConsultationForm } from "@/components/landing/ConsultationForm";
import { RelatedServices } from "@/components/landing/RelatedServices";
import { ServiceTermChips } from "@/components/landing/ServiceTermChips";
import { SewaPltsHero } from "./sections/SewaPltsHero";
import { SewaPltsDualMode } from "./sections/SewaPltsDualMode";
import { SewaPltsBenefits } from "./sections/SewaPltsBenefits";
import { SewaPltsComparisonTable } from "./sections/SewaPltsComparisonTable";
import { SewaPltsPackages } from "./sections/SewaPltsPackages";
import { SewaPltsIncluded } from "./sections/SewaPltsIncluded";
import { SewaPltsComparison } from "./sections/SewaPltsComparison";
import { SewaPltsCostSimulator } from "./sections/SewaPltsCostSimulator";
import { SewaPltsCalculator } from "./sections/SewaPltsCalculator";
import { SewaPltsFaq } from "./sections/SewaPltsFaq";
import { SewaPltsFinalCta } from "./sections/SewaPltsFinalCta";

/**
 * Halaman utama Sewa PLTS — Solar as a Service.
 *
 * Struktur:
 *   1. Hero
 *   2. Dual Mode (backup + hemat) — sorotan dua manfaat utama
 *   3. Keunggulan
 *   4. Tabel Komparasi (ringkasan 10 paket)
 *   5. Daftar Paket (dengan filter kategori) — benefit-oriented + badge "Tanpa investasi"
 *   6. Sudah Termasuk (rasa aman) — NEW
 *   7. Perbandingan Beli vs Sewa (kualitatif)
 *   8. Simulasi Biaya Beli vs Sewa (interaktif)
 *   9. Kalkulator
 *   10. FAQ
 *   11. CTA WhatsApp (Final)
 *
 * SERVER COMPONENT (optimasi CWV 2026-09-24, pola R7): seluruh konten (paket,
 * harga, FAQ, CTA) diambil dari src/lib/rentalPackages.ts sehingga owner cukup
 * mengubah satu file untuk update harga. Animasi entrance via CSS
 * (.stagger-item / .fade-in-item — lihat globals.css). Client islands:
 * Navbar, ConsultationForm, FloatingButtons, SewaPltsComparisonTable
 * (klik baris), SewaPltsPackages (filter), SewaPltsCostSimulator &
 * SewaPltsCalculator (input) — semuanya kini tanpa framer-motion.
 */
export default function SewaPltsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <Navbar />

      <main id="main-content" className="flex-1">
        <SewaPltsHero />

        <div>
          <SewaPltsDualMode />
          <SewaPltsBenefits />
          <SewaPltsComparisonTable />
          <SewaPltsPackages />
          <SewaPltsIncluded />
          <SewaPltsComparison />
          <SewaPltsCostSimulator />
          <SewaPltsCalculator />
          <SewaPltsFaq />
          <SewaPltsFinalCta />
        </div>

        {/* Internal linking — layanan terkait */}
        <RelatedServices currentPath="/sewa-plts" />

        {/* Istilah penting → Kamus Istilah (internal linking) */}
        <ServiceTermChips ids={["sewa-plts", "plts", "kwp", "hybrid", "off-grid", "baterai-lifepo4", "maintenance-plts", "roi"]} />

        {/* Consultation CTA Section — mengikuti pola service page lainnya */}
        <section className="py-16 md:py-24 bg-muted/30">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <ConsultationForm />
          </div>
        </section>
      </main>

      <Footer />
      <FloatingButtons />
    </div>
  );
}
