import type { Article } from "./types";
import { article as hargaPanelSuryaFaktorBiaya } from "./harga-panel-surya-jambi-faktor-biaya";
import { article as caraKerjaPltsPanduanPemula } from "./cara-kerja-plts-panduan-pemula";
import { article as biayaPasangPltsRumah } from "./biaya-pasang-plts-rumah-jambi";
import { article as berapaKwpPanelSuryaUntukRumah } from "./berapa-kwp-panel-surya-untuk-rumah";
import { article as pltsHybridVsOffGrid } from "./plts-hybrid-vs-off-grid";
import { article as potensiEnergiSuryaJambi } from "./potensi-energi-surya-jambi";
import { article as pltsUntukBisnisDanUmkm } from "./plts-untuk-bisnis-dan-umkm";
import { article as sewaPltsJambi } from "./sewa-plts-jambi";
import { article as pltsUntukMasjid } from "./plts-untuk-masjid";
import { article as netMeteringPln } from "./net-metering-pln";
import { article as pltsEvCharging } from "./plts-ev-charging";
import { article as pltsUntukKebunSawit } from "./plts-untuk-kebun-sawit";
import { article as solarPumpUntukPerkebunan } from "./solar-pump-untuk-perkebunan";
import { article as pjutsUntukJalanDesa } from "./pjuts-untuk-jalan-desa-dan-perkebunan";
import { article as caraMenentukanKapasitasPlts } from "./cara-menentukan-kapasitas-plts";
import { article as caraMenghitungKebutuhanBaterai } from "./cara-menghitung-kebutuhan-baterai";
import { article as berapaProduksi1Kwp } from "./berapa-produksi-1-kwp-panel-surya";
import { article as caraMerawatPanelSurya } from "./cara-merawat-panel-surya";
import { article as penyebabProduksiPltsTurun } from "./penyebab-produksi-plts-turun";
import { article as instalasiPltsMuaraSabak } from "./instalasi-plts-2200-wp-camp-pemanen-sawit-muara-sabak";
import { article as instalasiPompaAirTeboUlu } from "./instalasi-pompa-air-tenaga-surya-tebo-ulu";
import { article as instalasiPltsHybridNomzKitchen } from "./instalasi-plts-hybrid-nomz-kitchen-kota-jambi";

export type { Article, ArticleBlock, ArticleCategory } from "./types";

/** Registry seluruh artikel Knowledge Center. Urutan = urutan tampil di /artikel.
 * 2026-12-10: 6 artikel baru ditambahkan (Task 35) — pemula di awal sebagai pintu
 * masuk, lalu kelompok biaya → regulasi → EV → kebun → panduan teknis lanjutan.
 * 2026-12-26: +1 artikel dokumentasi lapangan (foto asli proyek) — posisi teratas
 * (konten terbaru).
 * 2026-12-27: +1 artikel dokumentasi lapangan solar pump Tebo Ulu (Round 11)
 * — posisi teratas (konten terbaru).
 * 2026-12-27: +1 artikel dokumentasi lapangan PLTS hybrid NOMZ KITCHEN Kota
 * Jambi (Round 12) — posisi teratas (konten terbaru). */
export const articles: Article[] = [
  instalasiPltsHybridNomzKitchen,
  instalasiPompaAirTeboUlu,
  instalasiPltsMuaraSabak,
  caraKerjaPltsPanduanPemula,
  hargaPanelSuryaFaktorBiaya,
  biayaPasangPltsRumah,
  berapaKwpPanelSuryaUntukRumah,
  pltsHybridVsOffGrid,
  potensiEnergiSuryaJambi,
  pltsUntukBisnisDanUmkm,
  sewaPltsJambi,
  pltsUntukMasjid,
  netMeteringPln,
  pltsEvCharging,
  pltsUntukKebunSawit,
  solarPumpUntukPerkebunan,
  pjutsUntukJalanDesa,
  caraMenentukanKapasitasPlts,
  caraMenghitungKebutuhanBaterai,
  berapaProduksi1Kwp,
  caraMerawatPanelSurya,
  penyebabProduksiPltsTurun,
];

export function getArticleBySlug(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function getRelatedArticles(article: Article, max = 3): Article[] {
  const related = (article.relatedSlugs ?? [])
    .map((slug) => getArticleBySlug(slug))
    .filter((a): a is Article => Boolean(a));
  if (related.length >= max) return related.slice(0, max);
  const sameCategory = articles.filter(
    (a) => a.slug !== article.slug && a.category === article.category && !related.includes(a)
  );
  return [...related, ...sameCategory].slice(0, max);
}

export function formatDateId(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember",
  ];
  return `${d} ${months[m - 1]} ${y}`;
}
