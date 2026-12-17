"use client";

/* Tombol "Coba Lagi" — client island kecil (onClick tidak boleh
   dipakai di Server Component /katalog). */

import { useState } from "react";
import { RefreshCw } from "lucide-react";

export function KatalogRetryButton() {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        setBusy(true);
        window.location.reload();
      }}
      className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white/10 hover:bg-white/20 px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-60"
    >
      <RefreshCw className={`h-4 w-4 ${busy ? "animate-spin" : ""}`} aria-hidden />
      Coba Lagi
    </button>
  );
}
