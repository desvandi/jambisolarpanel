/* ============================================================
   CATALOG RENDER — render CatalogDocument ke HTML string (PDF)
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   Memakai react-dom/server (renderToStaticMarkup) atas komponen
   CatalogDocument yang SAMA dengan preview /katalog — satu desain,
   satu sumber data (brief §3C: hindari dua desain terpisah).

   Turbopack melarang react-dom/server di graph route handler;
   karenanya modul ini diimpor DINAMIS dari route (await import)
   agar hanya dimuat saat runtime Node (bukan saat bundling edge).
   ============================================================ */

import type { CatalogData } from "@/lib/server/catalog-data";

/** Bungkus hasil render + CSS katalog menjadi dokumen HTML penuh. */
export async function renderCatalogHtml(data: CatalogData, css: string): Promise<string> {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { CatalogDocument } = await import("@/components/catalog/CatalogDocument");

  const body = renderToStaticMarkup(
    CatalogDocument({ data })
  );

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Katalog ${data.company.brand} — ${data.company.legalName}</title>
<style>
${css}
</style>
</head>
<body>
${body}
</body>
</html>`;
}
