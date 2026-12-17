#!/usr/bin/env python3
"""Siapkan aset brosur Natal 2026 & Tahun Baru 2027 (JMSE).

1. Crop foto dokumentasi proyek dari repo ke rasio panel (jamin >=300 DPI).
2. Generate QR (WhatsApp + katalog) sebagai SVG vektor warna navy.
3. Verifikasi QR dapat didekode (opencv) — bukti pengujian.
"""

import base64
import io
import json
import os
import urllib.parse

import qrcode
import qrcode.image.svg
from PIL import Image

REPO_PUBLIC = "/home/z/my-project/work/repo/public"
OUT_DIR = "/home/z/my-project/work/brosur/assets"
os.makedirs(OUT_DIR, exist_ok=True)

report = {"foto": [], "qr": []}

# ---------------------------------------------------------------
# 1. FOTO — crop ke rasio tampilan panel, simpan JPEG q=88
#    (display mm -> min px @300dpi dihitung dan diverifikasi)
# ---------------------------------------------------------------
FOTO = [
    # (src, out, crop_y0_pct, crop_y1_pct, target_w_px, target_h_px, display_mm_w, display_mm_h, label)
    # crop_y0/y1 membuang watermark GPS (bawah) + kompas/logo (atas) dari foto dokumentasi
    ("portfolio-industrial.jpg", "cover-industrial.jpg", 0.24, 0.82, 742, 928, 62, 77.5, "P1 cover"),
    ("studi-kasus-sawit.jpg", "p2-proyek.jpg", 0, 1, 925, 617, 70, 46.7, "P2 proyek (sawit)"),
    ("studi-kasus-villa.jpg", "p4-residential.jpg", 0.31, 0.785, 760, 950, 64, 80, "P4 vila (rumah tangga)"),
    ("studi-kasus-gudang.jpg", "p5-bisnis.jpg", 0, 1, 1024, 768, 84, 63, "P5 bisnis (gudang)"),
    ("portfolio-plantation.jpg", "p6-pump.jpg", 0.18, 0.72, 1215, 810, 80, 53.3, "P6 pompa air"),
]


def crop_center(im, tw, th, y0_pct=0.0, y1_pct=1.0):
    """Batasi rentang vertikal (buang watermark GPS/kompas), lalu crop tengah ke rasio tw:th."""
    w, h = im.size
    y0, y1 = int(h * y0_pct), int(h * y1_pct)
    im = im.crop((0, y0, w, y1))
    w, h = im.size
    target_ratio = tw / th
    ratio = w / h
    if ratio > target_ratio:  # terlalu lebar -> potong kiri-kanan
        new_w = int(h * target_ratio)
        x0 = (w - new_w) // 2
        im = im.crop((x0, 0, x0 + new_w, h))
    else:  # terlalu tinggi -> potong atas-bawah
        new_h = int(w / target_ratio)
        yy0 = (h - new_h) // 2
        im = im.crop((0, yy0, w, yy0 + new_h))
    return im


for src, out, y0p, y1p, tw, th, disp_w, disp_h, label in FOTO:
    im = Image.open(os.path.join(REPO_PUBLIC, src)).convert("RGB")
    cropped = crop_center(im, tw, th, y0p, y1p)
    # downscale bila jauh lebih besar dari target (hemat ukuran), tak boleh upscale
    if cropped.size[0] > tw:
        cropped = cropped.resize((tw, th), Image.LANCZOS)
    path = os.path.join(OUT_DIR, out)
    cropped.save(path, "JPEG", quality=88, optimize=True)
    dpi_w = cropped.size[0] / (disp_w / 25.4)
    dpi_h = cropped.size[1] / (disp_h / 25.4)
    ok = dpi_w >= 300 and dpi_h >= 300
    report["foto"].append(
        {"label": label, "file": out, "px": f"{cropped.size[0]}x{cropped.size[1]}",
         "display_mm": f"{disp_w}x{disp_h}", "dpi_w": round(dpi_w), "dpi_h": round(dpi_h), "min300": ok}
    )
    assert ok, f"{out}: DPI di bawah 300 ({dpi_w:.0f}x{dpi_h:.0f})"

# ---------------------------------------------------------------
# 2. QR — SVG vektor (modul navy di atas putih, quiet zone 4 modul)
# ---------------------------------------------------------------
WA_TEXT = (
    "Halo PT. Jaya Mandiri Smart Energy, saya menghubungi dari brosur "
    "Natal & Tahun Baru 2027 dan ingin berkonsultasi mengenai kebutuhan PLTS."
)
WA_URL = "https://wa.me/6281328190707?text=" + urllib.parse.quote(WA_TEXT, safe="")
KATALOG_URL = "https://jambisolarpanel.vercel.app/katalog"


def make_qr_svg(data, fname, fill="#0A1E2D", back="#FFFFFF"):
    qr = qrcode.QRCode(
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=4,  # quiet zone >= 4 modul
    )
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(
        image_factory=qrcode.image.svg.SvgPathImage,
        back_color=back,
        fill_color=fill,
    )
    path = os.path.join(OUT_DIR, fname)
    with open(path, "wb") as f:
        f.write(img.to_string())
    return path


for data, fname, label in [
    (WA_URL, "qr-wa.svg", "QR WhatsApp"),
    (KATALOG_URL, "qr-katalog.svg", "QR Katalog"),
]:
    make_qr_svg(data, fname)
    # --- verifikasi decode dari PNG raster ---
    qr = qrcode.QRCode(
        error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=10, border=4
    )
    qr.add_data(data)
    qr.make(fit=True)
    png = qr.make_image(back_color="#FFFFFF", fill_color="#0A1E2D")
    buf = io.BytesIO()
    png.save(buf)
    import cv2
    import numpy as np

    arr = np.frombuffer(buf.getvalue(), dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    det = cv2.QRCodeDetector()
    decoded, _, _ = det.detectAndDecode(img)
    ok = decoded == data
    report["qr"].append(
        {"label": label, "file": fname, "url": data, "decoded_ok": ok,
         "decoded": decoded if not ok else "(cocok)"}
    )
    assert ok, f"{fname}: decode gagal -> {decoded!r}"

# simpan URL agar build HTML memakai payload identik
with open(os.path.join(OUT_DIR, "qr-targets.json"), "w") as f:
    json.dump({"wa": WA_URL, "katalog": KATALOG_URL}, f, indent=2)

print(json.dumps(report, indent=2, ensure_ascii=False))
print("\nURL WhatsApp :", WA_URL)
print("URL Katalog  :", KATALOG_URL)
