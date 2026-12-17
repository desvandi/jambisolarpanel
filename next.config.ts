import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* Sertakan binary @sparticuz/chromium (chromium.br, al2023.tar.br,
     fonts.tar.br, swiftshader.tar.br) ke dalam trace lambda route PDF.
     Tanpa ini webpack hanya me-trace file .js paket — binary tidak ikut
     ter-package ke fungsi serverless Vercel -> /api/catalog/pdf 500
     render_failed (binary tidak ditemukan di dalam lambda). */
  outputFileTracingIncludes: {
    "/api/catalog/pdf": [
      "./node_modules/@sparticuz/chromium/bin/chromium.br",
      "./node_modules/@sparticuz/chromium/bin/al2023.tar.br",
      "./node_modules/@sparticuz/chromium/bin/fonts.tar.br",
      "./node_modules/@sparticuz/chromium/bin/swiftshader.tar.br",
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
