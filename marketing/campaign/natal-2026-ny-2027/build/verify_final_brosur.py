#!/usr/bin/env python3
"""Bukti pengujian QR + marka cetak dari PDF final (render 300dpi, decode native)."""

import glob
import json
import subprocess

import cv2
import numpy as np
from PIL import Image

PDF = "/home/z/my-project/work/brosur/brosur-nataru-2027-cmyk.pdf"
PROOF = "/home/z/my-project/work/brosur/bukti-qr.json"

subprocess.run(["rm", "-f", "/tmp/f-*.png"], check=True)
subprocess.run(["pdftoppm", "-r", "300", "-png", PDF, "/tmp/f"], check=True)
pages = [np.array(Image.open(f).convert("RGB"))
         for f in sorted(glob.glob("/tmp/f-*.png"))]

WA = "https://wa.me/6281328190707?text=Halo%20PT.%20Jaya%20Mandiri%20Smart%20Energy%2C%20saya%20menghubungi%20dari%20brosur%20Natal%20%26%20Tahun%20Baru%202027%20dan%20ingin%20berkonsultasi%20mengenai%20kebutuhan%20PLTS."
KAT = "https://jambisolarpanel.vercel.app/katalog"
det = cv2.QRCodeDetector()
proof = {"dirender": "300 DPI (pdftoppm) dari brosur-nataru-2027-cmyk.pdf", "qr": [], "marka": []}
fail = []

def scan_p3(page):
    """Deteksi band chip putih di panel P3 lalu decode per-chip."""
    mm = page.shape[1] / 304.0
    region = page[:, int(100 * mm):int(200 * mm)]
    bright = (region > 235).all(axis=2)
    rows = bright.sum(axis=1)
    bands, inband = [], False
    for y in range(region.shape[0]):
        if rows[y] > 120:
            if not inband:
                y0, inband = y, True
        else:
            if inband and (y - y0) / mm > 10:
                bands.append((y0, y))
            if inband:
                inband = False
    found = []
    for (y0, y1) in bands:
        crop = region[max(0, y0 - 6):y1 + 6]
        for scale in (1.0, 1.5, 2.0):
            c = cv2.resize(crop, None, fx=scale, fy=scale,
                          interpolation=cv2.INTER_CUBIC)
            try:
                d, _, _ = det.detectAndDecode(cv2.cvtColor(c, cv2.COLOR_RGB2BGR))
            except cv2.error:
                d = ""
            if d:
                found.append(d)
                break
    return found


def scan_p6(page):
    """Decode chip QR pada blok CTA P6 (x 200.25-304mm, y 140-217mm)."""
    mm = page.shape[1] / 304.0
    crop = page[int(140 * mm):int(210 * mm), int(200 * mm):int(304 * mm)]
    found = []
    for scale in (1.0, 1.5):
        c = cv2.resize(crop, None, fx=scale, fy=scale,
                      interpolation=cv2.INTER_CUBIC)
        try:
            d, _, _ = det.detectAndDecode(cv2.cvtColor(c, cv2.COLOR_RGB2BGR))
        except cv2.error:
            d = ""
        if d:
            found.append(d)
            break
    return found

EXPECT = {
    "WA — sampul belakang (P3)": WA,
    "Katalog — sampul belakang (P3)": KAT,
    "WA — blok CTA (P6)": WA,
}
p1_found = scan_p3(pages[0])
p2_found = scan_p6(pages[1])
def has(lst, url):
    return url in lst
for label, expect in EXPECT.items():
    pool = p1_found if "P3" in label else p2_found
    ok = has(pool, expect)
    proof["qr"].append({"lokasi": label, "cocok_dengan_target": bool(ok)})
    print(f"[QR] {'OK ' if ok else 'GAGAL'} {label} (ditemukan: {len(pool)} QR unik)")
    if not ok:
        fail.append(label)

# marka: deteksi garis gelap pada 8 crop corner + 4 fold tick (hal 1 @300dpi)
p1 = pages[0]
mmm = p1.shape[1] / 304.0
MARKS = [
    ("crop TL-h", 0.5, 3.1, 3.3, 3.7), ("crop TL-v", 3.3, 3.7, 0.5, 3.1),
    ("crop TR-h", 300.9, 303.5, 3.3, 3.7), ("crop TR-v", 300.3, 300.7, 0.5, 3.1),
    ("crop BL-h", 0.5, 3.1, 213.3, 213.7), ("crop BL-v", 3.3, 3.7, 214.4, 217.0),
    ("crop BR-h", 300.9, 303.5, 213.3, 213.7), ("crop BR-v", 300.3, 300.7, 214.4, 217.0),
    ("fold1-top", 99.8, 100.2, 0.6, 2.8), ("fold1-bawah", 99.8, 100.2, 214.2, 216.4),
    ("fold2-top", 200.05, 200.45, 0.6, 2.8), ("fold2-bawah", 200.05, 200.45, 214.2, 216.4),
]
for name, x0, x1, y0, y1 in MARKS:
    reg = p1[int(y0 * mmm):int(y1 * mmm), int(x0 * mmm):int(x1 * mmm)]
    ok = reg.size > 0 and reg.min() < 100
    proof["marka"].append({"nama": name, "terdeteksi": bool(ok)})
    print(f"[marka] {'OK ' if ok else 'TIDAK'} {name} (min={reg.min() if reg.size else -1})")
    if not ok:
        fail.append(name)

with open(PROOF, "w") as f:
    json.dump(proof, f, indent=2, ensure_ascii=False)

print("\n=== HASIL:", ("GAGAL — " + "; ".join(fail)) if fail else "SEMUA LOLOS — bukti disimpan ===")
