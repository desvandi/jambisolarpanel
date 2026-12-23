import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // /api/ tidak ada halaman HTML untuk search — cukup Disallow.
        disallow: ["/api/"],
        // (Des 2026: halaman internal /kalibrasi-harga dihapus dari
        // aplikasi — tidak ada lagi route non-API yang perlu aturan khusus.)
      },
    ],
    sitemap: "https://jambisolarpanel.vercel.app/sitemap.xml",
  };
}
