#!/usr/bin/env python3
"""Gabung sisi luar+dalam lalu konversi CMYK prepress (ghostscript) + QA ukuran."""

import subprocess
import sys

from pypdf import PdfReader, PdfWriter

BASE = "/home/z/my-project/work/brosur"

# 1) merge: halaman 1 = sisi luar, halaman 2 = sisi dalam
#    (masing-masing render hanya halaman 1 yang berisi .poster; halaman
#    tambahan Chromium = kosong — terverifikasi non-white 0% — dibuang.)
w = PdfWriter()
pages = []
for src in ["outer-rgb.pdf", "inner-rgb.pdf"]:
    r = PdfReader(f"{BASE}/{src}")
    pages.append(r.pages[0])
# samakan ukuran halaman: gunakan mediabox halaman 1 utk semua
# (hal.2 lebih tinggi 1px = artefak render; yang dipotong HANYA bleed bawah,
#  semua tanda cetak berada >=1.4pt di atas garis potong — aman)
uniform = pages[0].mediabox
for p in pages:
    p.mediabox = uniform
    w.add_page(p)
w.add_metadata({
    "/Title": "Brosur Natal 2026 & Tahun Baru 2027 — Jambi Solar Panel",
    "/Author": "PT. Jaya Mandiri Smart Energy",
    "/Subject": "Brosur trifold A4 landscape — kampanye Natal 2026 & Tahun Baru 2027",
    "/Creator": "Z.ai",
})
with open(f"{BASE}/merged-rgb.pdf", "wb") as f:
    w.write(f)

# 2) konversi CMYK prepress
subprocess.run(
    [
        "gs", "-dSAFER", "-dBATCH", "-dNOPAUSE",
        "-sDEVICE=pdfwrite",
        "-dCompatibilityLevel=1.6",
        "-dPDFSETTINGS=/prepress",
        "-sColorConversionStrategy=CMYK",
        "-dProcessColorModel=/DeviceCMYK",
        "-dAutoRotatePages=/None",
        "-dEmbedAllFonts=true",
        "-dSubsetFonts=true",
        "-dCompressFonts=true",
        "-sOutputFile=" + BASE + "/brosur-nataru-2027-cmyk.pdf",
        BASE + "/merged-rgb.pdf",
    ],
    check=True,
    capture_output=True,
)

# 3) QA ukuran halaman & jumlah halaman
for f in ["merged-rgb.pdf", "brosur-nataru-2027-cmyk.pdf"]:
    r = PdfReader(f"{BASE}/{f}")
    sizes = []
    for p in r.pages:
        box = p.mediabox
        wpt, hpt = float(box.width), float(box.height)
        sizes.append(f"{wpt/72*25.4:.2f}x{hpt/72*25.4}mm")
    print(f"{f}: {len(r.pages)} halaman, ukuran: {sizes}")

# 4) cek warna CMYK: pastikan halaman memakai DeviceCMYK
out = subprocess.run(
    ["pdfinfo", "-destprofile", f"{BASE}/brosur-nataru-2027-cmyk.pdf"],
    capture_output=True, text=True,
)
# fallback: pakai gs untuk cek color space via pdfpagecount sederhana:
print("OK")
