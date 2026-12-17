import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* Sertakan binary @sparticuz/chromium (chromium.br, al2023.tar.br,
     fonts.tar.br, swiftshader.tar.br) ke dalam trace lambda route PDF.
     Tanpa ini webpack hanya me-trace file .js paket — binary tidak ikut
     ter-package ke fungsi serverless Vercel -> /api/catalog/pdf 500
     render_failed (binary tidak ditemukan di dalam lambda).
     Foto katalog ikut di-trace agar bisa dibaca fs + disematkan sebagai
     data-URI desain katalog (referensi 2026); font subset disematkan
     lewat modul JS (catalog-fonts.ts) sehingga tidak perlu trace. */
  outputFileTracingIncludes: {
    "/api/catalog/pdf": [
      "./node_modules/@sparticuz/chromium/bin/chromium.br",
      "./node_modules/@sparticuz/chromium/bin/al2023.tar.br",
      "./node_modules/@sparticuz/chromium/bin/fonts.tar.br",
      "./node_modules/@sparticuz/chromium/bin/swiftshader.tar.br",
      "./public/hero-solar.jpg",
      "./public/logo-jmse.png",
      "./public/team-owner.jpg",
      "./public/studi-kasus-villa.jpg",
      "./public/studi-kasus-sawit.jpg",
      "./public/studi-kasus-gudang.jpg",
      "./public/portfolio-residential.jpg",
      "./public/product-system.jpg",
    ],
  },
  /* Image optimization — kualitas yang digunakan komponen Image */
  images: {
    qualities: [75, 85],
    formats: ["image/avif", "image/webp"],
  },
  /* Security headers */
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  /* React StrictMode enabled for detecting side effects */
  reactStrictMode: true,
};

export default nextConfig;
