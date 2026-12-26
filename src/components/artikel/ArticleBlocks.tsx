import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Info, BookMarked } from "lucide-react";
import type { ArticleBlock } from "@/content/articles/types";
import { buildTocHeadings } from "@/lib/anchor";
import {
  autoLinkSegments,
  createAutoLinkState,
  termLabel,
  usedTerms,
  type AutoLinkSegment,
  type AutoLinkState,
} from "@/lib/glossary-autolink";

/**
 * Renderer blok konten artikel (server component, tanpa JS tambahan).
 * - Setiap h2 mendapat id anchor untuk Daftar Isi & deep-linking —
 *   id dihitung dengan logika yang sama dengan ToC halaman artikel.
 * - Badan teks (p/ul/ol/note) otomatis menautkan kemunculan pertama
 *   istilah kamus ke /istilah-plts#<id> (lihat lib/glossary-autolink).
 */

/** Render segmen auto-link menjadi React nodes. */
function Segments({
  segments,
  state,
}: {
  segments: AutoLinkSegment[];
  state: AutoLinkState;
}) {
  return (
    <>
      {segments.map((seg, i) =>
        seg.kind === "text" ? (
          <span key={`${i}-t`}>{seg.text}</span>
        ) : (
          <Link
            key={`${state.linkCount}-${i}-${seg.id}`}
            href={`/istilah-plts#${seg.id}`}
            title={`Lihat definisi: ${termLabel(seg.id) ?? seg.id}`}
            className="glossary-link"
          >
            {seg.text}
          </Link>
        )
      )}
    </>
  );
}

export function ArticleBlocks({ blocks }: { blocks: ArticleBlock[] }) {
  const headings = buildTocHeadings(
    blocks.filter((b): b is Extract<ArticleBlock, { type: "h2" }> => b.type === "h2")
      .map((b) => b.text)
  );
  let headingIndex = 0;

  // ---- Pre-pass: hitung segmen auto-link untuk semua teks badan,
  // dalam urutan dokumen (p → ul/ol items → note.text per blok).
  // Dua fase agar urutan konsisten antara pre-compute dan render.
  const autolinkState = createAutoLinkState();
  const segmentsByPiece: AutoLinkSegment[][] = [];
  for (const block of blocks) {
    const texts: string[] = [];
    if (block.type === "p" || block.type === "note") {
      texts.push(block.text);
    } else if (block.type === "ul" || block.type === "ol") {
      texts.push(...block.items);
    }
    for (const t of texts) {
      segmentsByPiece.push(autoLinkSegments(t, autolinkState));
    }
  }
  let pieceIndex = 0;
  const nextSegments = (): AutoLinkSegment[] =>
    segmentsByPiece[pieceIndex++] ?? [{ kind: "text", text: "" }];

  const linkedTerms = usedTerms(autolinkState);

  return (
    <div className="space-y-6">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "h2": {
            const heading = headings[headingIndex++];
            return (
              <h2
                key={i}
                id={heading?.id}
                className="text-2xl sm:text-3xl font-extrabold text-navy dark:text-white pt-4 scroll-mt-24"
              >
                {block.text}
              </h2>
            );
          }
          case "h3":
            return (
              <h3
                key={i}
                className="text-xl font-bold text-navy dark:text-white pt-2"
              >
                {block.text}
              </h3>
            );
          case "p":
            return (
              <p key={i} className="text-base text-foreground/90 leading-relaxed">
                <Segments segments={nextSegments()} state={autolinkState} />
              </p>
            );
          case "ul":
            return (
              <ul key={i} className="space-y-2.5">
                {block.items.map((item, j) => (
                  <li key={j} className="flex gap-3 text-foreground/90 leading-relaxed">
                    <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-solar flex-shrink-0" />
                    <span>
                      <Segments segments={nextSegments()} state={autolinkState} />
                    </span>
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="space-y-2.5 list-decimal pl-5 marker:text-solar marker:font-bold">
                {block.items.map((item, j) => (
                  <li key={j} className="text-foreground/90 leading-relaxed pl-1">
                    <Segments segments={nextSegments()} state={autolinkState} />
                  </li>
                ))}
              </ol>
            );
          case "table":
            return (
              <figure key={i} className="space-y-2">
                <div className="overflow-x-auto rounded-xl border border-border">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-navy text-white text-left">
                        {block.headers.map((h, j) => (
                          <th key={j} className="px-4 py-3 font-semibold whitespace-nowrap">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, j) => (
                        <tr key={j} className="border-t border-border odd:bg-muted/40">
                          {row.map((cell, k) => (
                            <td key={k} className="px-4 py-3 text-foreground/90 align-top">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {block.caption ? (
                  <figcaption className="text-xs text-muted-foreground text-center">
                    {block.caption}
                  </figcaption>
                ) : null}
              </figure>
            );
          case "image": {
            // Foto portrait dibatasi lebarnya (max 400px) & dipusatkan agar tak
            // memanjang tak terbaca di kolom konten; foto lanskap tampil penuh.
            const portrait = block.height > block.width;
            return (
              <figure
                key={i}
                className={`space-y-2 ${portrait ? "max-w-[400px] mx-auto" : ""}`}
              >
                <div className="overflow-hidden rounded-xl border border-border">
                  <Image
                    src={block.src}
                    alt={block.alt}
                    width={block.width}
                    height={block.height}
                    sizes={portrait ? "(min-width: 768px) 400px, 100vw" : "(min-width: 768px) 768px, 100vw"}
                    quality={85}
                    className="w-full h-auto"
                  />
                </div>
                {block.caption ? (
                  <figcaption className="text-xs text-muted-foreground text-center">
                    {block.caption}
                  </figcaption>
                ) : null}
              </figure>
            );
          }
          case "gallery": {
            return (
              <div key={i} className="grid grid-cols-2 gap-3 sm:gap-4">
                {block.images.map((img, j) => (
                  <figure key={j} className="space-y-1.5">
                    <div className="overflow-hidden rounded-xl border border-border">
                      <Image
                        src={img.src}
                        alt={img.alt}
                        width={img.width}
                        height={img.height}
                        sizes="(min-width: 768px) 384px, 50vw"
                        quality={85}
                        className="w-full h-auto"
                      />
                    </div>
                    {img.caption ? (
                      <figcaption className="text-xs text-muted-foreground text-center">
                        {img.caption}
                      </figcaption>
                    ) : null}
                  </figure>
                ))}
              </div>
            );
          }
          case "note":
            return (
              <div
                key={i}
                className="flex gap-3 p-4 rounded-xl bg-solar/5 border border-solar/20"
              >
                <Info className="w-5 h-5 text-solar flex-shrink-0 mt-0.5" />
                <div>
                  {block.title ? (
                    <p className="font-bold text-navy dark:text-white mb-1">{block.title}</p>
                  ) : null}
                  <p className="text-sm text-foreground/90 leading-relaxed">
                    <Segments segments={nextSegments()} state={autolinkState} />
                  </p>
                </div>
              </div>
            );
          case "cta":
            return (
              <div
                key={i}
                className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-solar/10 to-gold/10 border border-solar/20"
              >
                <p className="text-foreground/90 leading-relaxed mb-4">{block.text}</p>
                <Link
                  href={block.href}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-solar-dark hover:bg-[#146532] text-white font-semibold text-sm rounded-full transition-colors"
                >
                  {block.label}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          case "faq":
            return (
              <section key={i} className="p-5 sm:p-6 rounded-2xl bg-card border border-border">
                <p className="font-bold text-navy dark:text-white mb-4">
                  {block.intro || "Pertanyaan yang Sering Diajukan"}
                </p>
                <div className="space-y-3">
                  {block.items.map((item, j) => (
                    <details
                      key={j}
                      className="group rounded-xl border border-border bg-muted/30 open:bg-solar/5 open:border-solar/25"
                    >
                      <summary className="flex items-start justify-between gap-3 cursor-pointer list-none px-4 py-3.5 text-sm font-semibold text-navy dark:text-white [&::-webkit-details-marker]:hidden">
                        <span>{item.q}</span>
                        <span className="mt-0.5 flex-shrink-0 text-solar-text transition-transform group-open:rotate-45 font-bold text-lg leading-none">
                          +
                        </span>
                      </summary>
                      <p className="px-4 pb-4 text-sm text-foreground/90 leading-relaxed">
                        {item.a}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            );
          case "links":
            return (
              <div key={i} className="p-5 rounded-2xl bg-card border border-border">
                <p className="font-bold text-navy dark:text-white mb-3">{block.intro}</p>
                <ul className="space-y-2">
                  {block.items.map((item, j) => (
                    <li key={j}>
                      <Link
                        href={item.href}
                        className="group inline-flex items-baseline gap-2 text-sm"
                      >
                        <ArrowRight className="w-3.5 h-3.5 text-solar flex-shrink-0 relative top-0.5 group-hover:translate-x-1 transition-transform" />
                        <span>
                          <span className="font-semibold text-solar-text group-hover:underline underline-offset-2">
                            {item.label}
                          </span>
                          {item.desc ? (
                            <span className="text-muted-foreground"> — {item.desc}</span>
                          ) : null}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          default:
            return null;
        }
      })}

      {/* Chip istilah yang ditautkan dalam artikel ini — hub-and-spoke */}
      {linkedTerms.length > 0 ? (
        <div className="pt-6 border-t border-border">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            <BookMarked className="w-3.5 h-3.5 text-solar" />
            Istilah dalam artikel ini
          </p>
          <div className="flex flex-wrap gap-2">
            {linkedTerms.map((t) => (
              <Link
                key={t.id}
                href={`/istilah-plts#${t.id}`}
                className="term-chip"
                title={`Lihat definisi: ${t.term}`}
              >
                {t.term}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
