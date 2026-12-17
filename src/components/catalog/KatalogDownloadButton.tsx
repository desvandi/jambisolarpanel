"use client";

/* ============================================================
   KATALOG DOWNLOAD BUTTON — tombol "Unduh Katalog PDF"
   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app

   Alur (brief §6B): tekan -> loading -> GET /api/catalog/pdf ->
   blob -> unduh; sukses hanya dilaporkan SETELAH file diterima.
   Kegagalan (termasuk sumber data tidak terverifikasi) -> pesan
   yang bisa dipahami pengguna, bukan notifikasi palsu.
   ============================================================ */

import { useState } from "react";
import { Download, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";

type State = "idle" | "loading" | "error";

/** Tanggal Asia/Jakarta utk nama file Katalog-Jambi-Solar-Panel-YYYY-MM-DD.pdf. */
function jakartaDateStamp(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function KatalogDownloadButton() {
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState<string>("");
  const [done, setDone] = useState(false);

  async function handleDownload() {
    if (state === "loading") return;
    setState("loading");
    setMessage("Menyiapkan katalog dengan harga terbaru…");
    setDone(false);
    try {
      const res = await fetch("/api/catalog/pdf", {
        cache: "no-store",
        signal: AbortSignal.timeout(60000),
      });

      if (!res.ok) {
        // Pesan error dari server (aman utk publik) atau fallback.
        let msg =
          "Maaf, katalog belum dapat dibuat karena data harga terbaru tidak dapat diverifikasi. Silakan coba kembali beberapa saat lagi.";
        try {
          const j = (await res.json()) as { message?: string };
          if (j && typeof j.message === "string" && j.message) msg = j.message;
        } catch {
          /* respons bukan JSON — pakai pesan default */
        }
        throw new Error(msg);
      }

      const blob = await res.blob();
      if (!blob || blob.size === 0) {
        throw new Error(
          "Katalog yang diterima kosong — silakan coba kembali beberapa saat lagi."
        );
      }

      // File benar2 sudah diterima -> baru nyatakan sukses.
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `Katalog-Jambi-Solar-Panel-${jakartaDateStamp()}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setState("idle");
      setDone(true);
      setMessage("Katalog PDF berhasil diunduh.");
      setTimeout(() => setDone(false), 6000);
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : "Terjadi kesalahan tak terduga. Silakan coba kembali.";
      setState("error");
      setMessage(msg);
    }
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handleDownload}
        disabled={state === "loading"}
        aria-live="polite"
        className={`no-print group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl px-7 py-3.5 text-base font-bold shadow-lg transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-solar focus-visible:ring-offset-2 ${
          state === "loading"
            ? "cursor-wait bg-solar/80 text-navy"
            : "bg-solar text-navy hover:bg-solar/90 hover:shadow-xl active:scale-[0.98]"
        }`}
      >
        {state === "loading" ? (
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
        ) : done ? (
          <CheckCircle2 className="h-5 w-5" aria-hidden />
        ) : (
          <Download className="h-5 w-5 transition-transform group-hover:translate-y-0.5" aria-hidden />
        )}
        {state === "loading" ? "Menyiapkan PDF…" : "Unduh Katalog PDF"}
      </button>

      <div aria-live="polite" className="min-h-[1.75rem] mt-3">
        {state === "error" ? (
          <p className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 dark:border-red-900/40 dark:bg-red-950/30 px-3.5 py-2.5 text-sm text-red-700 dark:text-red-300">
            <AlertCircle className="mt-0.5 h-4 w-4 flex-none" aria-hidden />
            <span>{message}</span>
          </p>
        ) : message ? (
          <p className={`text-sm ${done ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"}`}>
            {done ? "✓ " : ""}
            {message}
          </p>
        ) : null}
      </div>
    </div>
  );
}
