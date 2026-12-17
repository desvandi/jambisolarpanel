#!/usr/bin/env python3
"""Deliverable brosur: preview 300dpi, mockup terbuka & terlipat, bukti QR."""

import glob
import os
import subprocess

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BASE = "/home/z/my-project/work/brosur"
PDF = f"{BASE}/brosur-nataru-2027-cmyk.pdf"
OUT = f"{BASE}/deliverables"
os.makedirs(OUT, exist_ok=True)

MM = 304.0  # halaman mm

# ---------------------------------------------------------------- render 300dpi
subprocess.run(["rm", "-f", "/tmp/d-*.png"], check=True)
subprocess.run(["pdftoppm", "-r", "300", "-png", PDF, "/tmp/d"], check=True)
pages = [np.array(Image.open(f).convert("RGB")) for f in sorted(glob.glob("/tmp/d-*.png"))]
px_per_mm = pages[0].shape[1] / MM
TRIM_X, TRIM_Y, TRIM_W, TRIM_H = 3.5, 3.5, 297, 210  # mm


def trimmed(page):
    y0, x0 = int(TRIM_Y * px_per_mm), int(TRIM_X * px_per_mm)
    y1, x1 = int((TRIM_Y + TRIM_H) * px_per_mm), int((TRIM_X + TRIM_W) * px_per_mm)
    return Image.fromarray(page[y0:y1, x0:x1])


trim_out, trim_in = trimmed(pages[0]), trimmed(pages[1])
trim_out.save(f"{OUT}/preview-sisi-luar-300dpi.png")
trim_in.save(f"{OUT}/preview-sisi-dalam-300dpi.png")
print("preview tersimpan (trim 297x210mm @300dpi):", trim_out.size)


# ---------------------------------------------------------------- helper mockup
def rounded(img, rad):
    m = Image.new("L", img.size, 0)
    d = ImageDraw.Draw(m)
    d.rounded_rectangle([0, 0, img.size[0] - 1, img.size[1] - 1], rad, fill=255)
    out = img.copy()
    out.putalpha(m)
    return out


def shadowed_paste(canvas, img, xy, blur=14, alpha=110, off=(6, 10)):
    x, y = xy
    sh = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    m = Image.new("L", img.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, img.size[0], img.size[1]], 6, fill=alpha)
    if img.mode != "RGBA":
        img = img.convert("RGBA")
    sh.paste(Image.new("RGBA", img.size, (20, 28, 36, 255)), (x + off[0], y + off[1]), m)
    sh = sh.filter(ImageFilter.GaussianBlur(blur))
    canvas.alpha_composite(sh)
    canvas.alpha_composite(img, (x, y))


def label(canvas, xy, text, size=34, color=(26, 35, 46), bold=False):
    d = ImageDraw.Draw(canvas)
    try:
        font = ImageFont.truetype(
            "/usr/share/fonts/truetype/chinese/NotoSansSC-Regular.ttf", size)
        if bold:
            font = ImageFont.truetype(
                "/usr/share/fonts/truetype/chinese/NotoSansSC-Bold.ttf", size)
    except Exception:
        font = ImageFont.load_default()
    d.text(xy, text, font=font, fill=color)


DESK = (238, 239, 234)  # latar mockup netral hangat
NAVY = (10, 30, 45)

# ---------------------------------------------------------------- mockup TERBUKA
scale = 0.62  # trim 3508x2480 -> 2175x1538 per sisi
tw, th = int(3508 * scale), int(2480 * scale)
side_o = trim_out.resize((tw, th), Image.LANCZOS)
side_i = trim_in.resize((tw, th), Image.LANCZOS)

pad = 90
gap = 120
W = pad * 2 + tw
H = pad * 2 + th * 2 + gap + 66
mo = Image.new("RGBA", (W, H), DESK + (255,))
side_o_a, side_i_a = rounded(side_o.convert("RGBA"), 10), rounded(side_i.convert("RGBA"), 10)
shadowed_paste(mo, side_o_a, (pad, pad + 56))
shadowed_paste(mo, side_i_a, (pad, pad + 56 + th + gap))
label(mo, (pad + 4, pad + 8), "SISI LUAR  (panel: pengantar — kontak — cover depan)", 34, (26, 35, 46), True)
label(mo, (pad + 4, pad + 56 + th + gap - 48), "SISI DALAM  (panel: PLTS rumah tangga — bisnis & industri — pompa air + CTA)", 34, (26, 35, 46), True)
mo.convert("RGB").save(f"{OUT}/mockup-terbuka.jpg", quality=90)
print("mockup terbuka:", mo.size)

# ---------------------------------------------------------------- mockup TERLIPAT
# tiga status baca: tertutup (P1), setengah terbuka (P2|P6), belakang (P3)
def panel_img(trim_img, xmm0, xmm1):
    """crop panel (mm dari kiri trim) dari trim 297mm lebar."""
    px = trim_img.size[0] / 297.0
    return trim_img.crop((int(xmm0 * px), 0, int(xmm1 * px), trim_img.size[1]))


p1 = panel_img(trim_out, 196.75, 297)     # 100.25 lebar
p2 = panel_img(trim_out, 0, 96.5)          # 96.5
p6 = panel_img(trim_in, 196.75, 297)       # 100.25
p3 = panel_img(trim_out, 96.5, 196.75)     # 100.25

S = 1.15  # skala panel utk mockup
def sc(im):
    return im.resize((int(im.size[0] * S), int(im.size[1] * S)), Image.LANCZOS)

p1s, p2s, p6s, p3s = map(lambda im: sc(im), (p1, p2, p6, p3))
hgt = p1s.size[1]
pad2, gap2 = 110, 130
W2 = pad2 * 2 + p1s.size[0] + gap2 + p2s.size[0] + 4 + p6s.size[0] + gap2 + p3s.size[0]
H2 = pad2 * 2 + hgt + 96
mf = Image.new("RGBA", (W2, H2), DESK + (255,))
x = pad2
y = pad2 + 62
shadowed_paste(mf, rounded(p1s.convert("RGBA"), 8), (x, y))
label(mf, (x + 2, y - 50), "1 · TERTUTUP — cover depan", 32, (26, 35, 46), True)
x += p1s.size[0] + gap2
shadowed_paste(mf, rounded(p2s.convert("RGBA"), 8), (x, y))
x2 = x + p2s.size[0] + 4
shadowed_paste(mf, rounded(p6s.convert("RGBA"), 8), (x2, y + 26))
label(mf, (x + 2, y - 50), "2 · DIBUKA SEBAGIAN — intro layanan + ajakan", 32, (26, 35, 46), True)
x = x2 + p6s.size[0] + gap2
shadowed_paste(mf, rounded(p3s.convert("RGBA"), 8), (x, y))
label(mf, (x + 2, y - 50), "3 · BELAKANG — kontak & QR", 32, (26, 35, 46), True)
label(mf, (pad2, H2 - 58),
      "Lipatan C-fold · panel kiri (tersempit) dilipat masuk lebih dulu · duplex flip sisi panjang",
      28, (86, 98, 108))
mf.convert("RGB").save(f"{OUT}/mockup-terlipat.jpg", quality=90)
print("mockup terlipat:", mf.size)

# ---------------------------------------------------------------- bukti QR visual
det = cv2.QRCodeDetector()
regions = [
    ("hal 1 · P3 sampul belakang", pages[0], 100, 200, 45, 135, "WhatsApp"),
    ("hal 2 · P6 blok CTA", pages[1], 255, 300, 150, 200, "WhatsApp (CTA)"),
]
crops = []
for name, page, x0, x1, y0, y1, tag in regions:
    crop = page[int(y0 * px_per_mm):int(y1 * px_per_mm),
                int(x0 * px_per_mm):int(x1 * px_per_mm)]
    crops.append((name, tag, crop))

qs = 360
pw, ph = 40, 46
Wq = 40 + 2 * (qs + 30)
Hq = 40 + ph + qs + 30 + 120
mq = Image.new("RGBA", (Wq, Hq), DESK + (255,))
label(mq, (40, 26), "BUKTI PENGUJIAN QR — decode dari PDF final (render 300 DPI)", 32, (26, 35, 46), True)
x = 40
for name, tag, crop in crops:
    im = Image.fromarray(crop).resize((qs, qs), Image.LANCZOS)
    mq.alpha_composite(rounded(im.convert("RGBA"), 8), (x, 110))
    d, _, _ = det.detectAndDecode(cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR))
    label(mq, (x, 110 + qs + 18), f"{name} — {tag}", 24, (26, 35, 46), True)
    label(mq, (x, 110 + qs + 56), "DECODE OK:" if d else "DECODE GAGAL", 24,
          (22, 120, 60) if d else (170, 40, 40), True)
    url = d if d else "(tidak terbaca)"
    if len(url) > 46:
        label(mq, (x, 110 + qs + 88), url[:46] + "…", 20, (86, 98, 108))
        label(mq, (x, 110 + qs + 112), "(URL lengkap: bukti-qr.json)", 20, (86, 98, 108))
    else:
        label(mq, (x, 110 + qs + 88), url, 20, (86, 98, 108))
    x += qs + 30
mq.convert("RGB").save(f"{OUT}/bukti-pengujian-qr.jpg", quality=90)
print("bukti QR:", mq.size)
print("selesai")
