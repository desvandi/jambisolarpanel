#!/usr/bin/env python3
"""Build HTML brosur Natal 2026 & Tahun Baru 2027 — PT. Jaya Mandiri Smart Energy.

Menghasilkan work/brosur/outer.html (sisi luar) & inner.html (sisi dalam).
Semua aset (foto, logo, QR SVG) di-inline base64/SVG agar HTML portabel.

Geometri cetak:
- Kanvas (ukuran PDF): 304 × 217 mm  → px @96dpi = 1149 × 820.
- Trim A4 landscape: 297 × 210 mm, terpusat (bleed 3.5 mm semua sisi, ≥3 mm).
- Lipatan C-fold (dari kiri trim): panel sempit 96.5 mm, lalu 100.25 / 100.25.
- Garis lipat pada x(trim) = 96.5 & 196.75 mm → x(kanvas) = 100 & 200.25 mm.
- Susunan sisi LUAR: [P2 pengantar 96.5 | P3 sampul belakang 100.25 | P1 cover 100.25]
  (panel kiri = panel lipat yang dilipat masuk lebih dulu; cover kanan terakhir).
- Susunan sisi DALAM: [P4 96.5 | P5 100.25 | P6 100.25] — P6 juga terlihat
  pertama saat brosur dibuka setengah.
- Duplex: flip pada sisi panjang.
"""

import base64
import os

BASE = "/home/z/my-project/work/brosur"
ASSETS = os.path.join(BASE, "assets")
REPO_PUBLIC = "/home/z/my-project/work/repo/public"


def b64(path, mime):
    with open(path, "rb") as f:
        return f"data:{mime};base64," + base64.b64encode(f.read()).decode()


IMG = {k: b64(os.path.join(ASSETS, v), "image/jpeg") for k, v in {
    "cover": "cover-industrial.jpg",
    "proyek": "p2-proyek.jpg",
    "rumah": "p4-residential.jpg",
    "bisnis": "p5-bisnis.jpg",
    "pump": "p6-pump.jpg",
}.items()}
LOGO = b64(os.path.join(REPO_PUBLIC, "logo-jmse.png"), "image/png")


def svg_inline(path):
    with open(path) as f:
        s = f.read()
    return s[s.index("<svg"):]


QR_WA = svg_inline(os.path.join(ASSETS, "qr-wa.svg"))
QR_KAT = svg_inline(os.path.join(ASSETS, "qr-katalog.svg"))

# ---------------------------------------------------------------- CSS bersama
CSS = """
:root{
  --navy:#0A1E2D; --navy2:#13293D; --navy3:#0C2436;
  --ink:#000000; --body:#1F2A33; --muted:#54646F;
  --yellow:#F5B301; --paper:#F7F8F5; --paper2:#EDF0EA;
  --hair:rgba(10,30,45,.22);
}
@page{ margin:0; size:auto; }
html,body{ margin:0; padding:0; background:#F7F8F5; }
*{ box-sizing:border-box; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
.poster{
  position:relative; width:304mm; height:217mm;
  background:var(--paper);
  font-family:'Inter','Helvetica Neue',Arial,sans-serif;
  color:var(--body);
}
@media screen{
  html{ height:auto; display:flex; justify-content:center; background:#F7F8F5; }
  body{ transform-origin:top center; scale:min(1,calc(100vw / 1300)); margin:0 auto;
        box-shadow:0 0 40px rgba(0,0,0,.25); }
}

/* ---------- panel dasar ---------- */
.panel{ position:absolute; top:0; height:217mm; overflow:hidden; }
.p-light{ background:var(--paper); }
.p-navy{ background:linear-gradient(168deg,#0A1E2D 0%,#0C2436 58%,#13293D 100%); }
.pad{ position:absolute; }
.eyebrow{ display:flex; align-items:center; gap:2.6mm; }
.eyebrow .sq{ width:6.5mm; height:1.8mm; background:var(--yellow); }
.eyebrow .t{ font-size:8pt; font-weight:700; letter-spacing:2.6px; color:var(--navy);
  text-transform:uppercase; }
.eyebrow.on-navy .t{ color:#E8EDF1; }
h1,h2,h3,p{ margin:0; }
.display{ font-family:'Barlow Condensed','Arial Narrow',Arial,sans-serif;
  color:#FFFFFF; font-weight:800; letter-spacing:.4px; }
.h-panel{ font-family:'Barlow Condensed','Arial Narrow',Arial,sans-serif;
  color:var(--navy); font-weight:700; }
.body-text{ font-size:9.6pt; line-height:1.62; color:var(--body); text-align:left; }
.serif-ital{ font-family:'Source Serif 4',Georgia,'Times New Roman',serif;
  font-style:italic; }

/* bullet bernomor */
.steps{ }
.step{ display:flex; gap:3.2mm; margin-top:3.4mm; }
.step .n{ font-family:'Barlow Condensed',Arial,sans-serif; font-weight:800;
  font-size:13pt; color:var(--yellow); line-height:1; padding-top:.4mm;
  min-width:8mm; }
.step.on-navy .n{ color:var(--yellow); }
.step .tt{ font-size:9.2pt; font-weight:700; color:var(--navy); line-height:1.25; }
.step .dd{ font-size:8.8pt; line-height:1.5; color:var(--muted); margin-top:.6mm;
  text-align:left; }

/* foto */
.foto{ display:block; width:100%; height:auto; border-radius:2mm; }
.cap{ font-size:7.2pt; color:var(--muted); margin-top:1.6mm; letter-spacing:.4px; }

/* chip QR putih */
.qr-chip{ background:#FFFFFF; border-radius:2mm; padding:3.2mm;
  display:flex; flex-direction:column; align-items:center; }
.qr-chip svg{ width:100%; height:auto; display:block; }
.qr-chip .lbl{ font-size:7.4pt; font-weight:700; letter-spacing:1.6px;
  color:var(--navy); margin-top:2.2mm; text-transform:uppercase; }

/* panel isi: kolom flex terdistribusi penuh (anti ruang kosong bawah) */
.pad-flex{ position:absolute; display:flex; flex-direction:column; }
.pad-flex .sec{ flex:0 0 auto; }
.pad-flex .spacer{ flex:1 1 auto; min-height:3mm; }
.panel-foot{ display:flex; align-items:center; gap:2.8mm; }
.panel-foot .rule{ width:9mm; height:.35mm; background:var(--hair); }
.panel-foot .tag{ font-size:7.4pt; font-weight:700; letter-spacing:1.8px; color:var(--muted);
  text-transform:uppercase; }

/* tanda cetak (crop & fold) — selalu hitam murni */
.mark{ position:absolute; background:#000; }

.hairline{ height:.35mm; background:var(--hair); }
"""
# ------------------------------------------------------------------
# Geometri mm
# ------------------------------------------------------------------
FOLD1 = 100.0   # x kanvas (trim 96.5 + bleed 3.5)
FOLD2 = 200.25  # x kanvas (trim 196.75 + bleed 3.5)

MARKS = """
<!-- crop marks: trim 297x210 terpusat pada kanvas 304x217 (ketebalan 0.2mm
     agar pasti ter-render; Chromium membuang elemen sub-piksel) -->
<div class="mark" style="left:0.5mm;top:3.4mm;width:2.6mm;height:0.2mm"></div>
<div class="mark" style="left:0.5mm;top:213.4mm;width:2.6mm;height:0.2mm"></div>
<div class="mark" style="left:300.9mm;top:3.4mm;width:2.6mm;height:0.2mm"></div>
<div class="mark" style="left:300.9mm;top:213.4mm;width:2.6mm;height:0.2mm"></div>
<div class="mark" style="left:3.4mm;top:0.5mm;width:0.2mm;height:2.6mm"></div>
<div class="mark" style="left:300.4mm;top:0.5mm;width:0.2mm;height:2.6mm"></div>
<div class="mark" style="left:3.4mm;top:214.4mm;width:0.2mm;height:2.6mm"></div>
<div class="mark" style="left:300.4mm;top:214.4mm;width:0.2mm;height:2.6mm"></div>
<!-- fold marks (garis lipat 96.5 & 196.75mm dari trim) -->
<div class="mark" style="left:99.9mm;top:0.7mm;width:0.2mm;height:2mm"></div>
<div class="mark" style="left:99.9mm;top:214.3mm;width:0.2mm;height:2mm"></div>
<div class="mark" style="left:200.15mm;top:0.7mm;width:0.2mm;height:2mm"></div>
<div class="mark" style="left:200.15mm;top:214.3mm;width:0.2mm;height:2mm"></div>
"""

FONT_LINK = (
    '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
    '<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800'
    '&family=Inter:wght@400;500;600;700&family=Source+Serif+4:ital,opsz,wght@0,8..60,600;1,8..60,400;1,8..60,600&display=swap" rel="stylesheet">'
)

# =================================================================
# SISI LUAR — [P2 pengantar | P3 sampul belakang | P1 cover depan]
# =================================================================
P2 = f"""
<div class="panel p-light" style="left:3.5mm;width:96.5mm"></div>
<div class="pad-flex pad" style="left:8.5mm;top:11mm;width:85.5mm;height:195mm">
  <div class="sec">
    <div class="eyebrow"><span class="sq"></span><span class="t">Tentang Kami</span></div>
    <h2 class="h-panel" style="font-size:19.5pt;line-height:1.06;margin-top:4.2mm">
      Mitra Energi Surya<br>untuk Jambi &amp; Sumatera</h2>
    <div class="hairline" style="width:26mm;margin:4mm 0 4.2mm"></div>
    <p class="body-text"><strong>Jambi Solar Panel</strong> adalah merek layanan
    energi surya dari <strong>PT. Jaya Mandiri Smart Energy</strong> — penyedia
    solusi Pembangkit Listrik Tenaga Surya (PLTS) dari perancangan, pemasangan,
    hingga pemeliharaan untuk rumah tangga, bisnis, dan sektor agro.</p>
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <div class="steps">
      <div class="step"><div class="n">01</div><div>
        <div class="tt">Survei &amp; Perancangan</div>
        <div class="dd">Analisis kebutuhan dan desain sistem PLTS sesuai lokasi Anda.</div>
      </div></div>
      <div class="step"><div class="n">02</div><div>
        <div class="tt">Pemasangan Tim Teknis</div>
        <div class="dd">Instalasi oleh tim berpengalaman, rapi, dan terjadwal.</div>
      </div></div>
      <div class="step"><div class="n">03</div><div>
        <div class="tt">Purna Jual</div>
        <div class="dd">Pemantauan performa dan perawatan berkala.</div>
      </div></div>
    </div>
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <img class="foto" src="{IMG['proyek']}" alt="Instalasi PLTS di lokasi proyek"
         style="width:70mm">
    <div class="cap">Instalasi PLTS di lokasi proyek pelanggan.</div>
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <div style="font-size:7.6pt;font-weight:600;letter-spacing:1.5px;color:var(--navy)">
      SOLAR HOME &middot; COMMERCIAL &middot; AGRO &middot; EV &middot; IOT &middot; INFRASTRUCTURE</div>
    <div style="margin-top:4.5mm;font-size:11pt;font-weight:700;color:var(--navy)">
      Buka brosur ini &rarr;</div>
  </div>
</div>
"""

P3 = f"""
<div class="pad-flex pad" style="left:{FOLD1 + 6}mm;top:11mm;width:88.25mm;height:195mm">
  <div class="sec">
    <div class="eyebrow on-navy"><span class="sq"></span><span class="t">Hubungi Kami</span></div>
    <h2 class="display" style="font-size:21pt;font-weight:700;line-height:1.05;margin-top:4mm">
      Mari Mulai Transisi<br>Energi Anda</h2>
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <div style="display:flex;gap:4.2mm">
      <div class="qr-chip" style="width:33mm">
        {QR_WA}
        <div class="lbl">WhatsApp</div>
      </div>
      <div style="flex:1;min-width:0">
        <div style="font-size:9.6pt;font-weight:700;color:#fff">Konsultasi Gratis</div>
        <div style="font-size:9.2pt;color:#D7E0E6;margin-top:1mm;line-height:1.5">
          +62 813-2819-0707<br>jayamandirismartenergy@gmail.com</div>
        <div style="font-size:8.2pt;color:#9FB2BD;margin-top:2.4mm;line-height:1.5">
          Senin&ndash;Sabtu, respon cepat<br>melalui pesan WhatsApp.</div>
      </div>
    </div>

    <div style="display:flex;gap:4.2mm;margin-top:5.2mm;align-items:center">
      <div class="qr-chip" style="width:26mm">
        {QR_KAT}
        <div class="lbl">Katalog</div>
      </div>
      <div style="flex:1;min-width:0">
        <div style="font-size:9.4pt;font-weight:700;color:#fff">Katalog &amp; Harga Terbaru</div>
        <div style="font-size:8.4pt;color:#D7E0E6;margin-top:1mm;line-height:1.55">
          jambisolarpanel.vercel.app/katalog</div>
        <div style="font-size:7.8pt;color:#9FB2BD;margin-top:2mm;line-height:1.5">
          Harga &amp; spesifikasi terkini tersedia di katalog online.</div>
      </div>
    </div>
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <div class="hairline" style="background:rgba(255,255,255,.18);width:100%;margin:0 0 4.4mm"></div>
    <div style="display:flex;gap:5mm;align-items:flex-start">
      <div style="flex:1.25">
        <div style="font-size:7.6pt;font-weight:700;letter-spacing:1.8px;color:#E8EDF1">KANTOR</div>
        <div style="font-size:8.6pt;color:#C9D5DC;margin-top:1.2mm;line-height:1.55">
          Jl. H. Saing, RT.001/RW.001, Desa Tangkit Baru, Kec. Sungai Gelam,
          Kab. Muaro Jambi, Jambi 36373</div>
      </div>
      <div style="flex:1">
        <div style="font-size:7.6pt;font-weight:700;letter-spacing:1.8px;color:#E8EDF1">AREA LAYANAN</div>
        <div style="font-size:8.6pt;color:#C9D5DC;margin-top:1.2mm;line-height:1.55">
          Jambi &middot; Riau &middot; Palembang<br>Padang &middot; Lampung &middot; Bangka</div>
      </div>
    </div>
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <div style="display:flex;align-items:center;gap:3.6mm">
      <img src="{LOGO}" alt="Logo JMSE" style="height:11mm;width:auto">
      <div style="font-size:8.4pt;color:#C9D5DC;line-height:1.5">
        <strong style="color:#fff">PT. Jaya Mandiri Smart Energy</strong><br>
        Smart Energy Solution Provider</div>
    </div>
  </div>
</div>
"""

P1 = f"""
<!-- aksen kuning pojok -->
<div style="position:absolute;left:{FOLD2 + 84}mm;top:0;width:2.2mm;height:20mm;background:var(--yellow)"></div>
<div style="position:absolute;left:{FOLD2}mm;top:0;width:22mm;height:2.2mm;background:var(--yellow)"></div>

<div class="pad-flex pad" style="left:{FOLD2 + 6.5}mm;top:10mm;width:87.5mm;height:199mm">
  <div class="sec">
    <div style="display:flex;align-items:center;gap:3.6mm">
      <img src="{LOGO}" alt="Logo JMSE" style="height:12.5mm;width:auto">
      <div>
        <div style="font-size:10.5pt;font-weight:700;color:#fff;letter-spacing:1.2px">JAMBI SOLAR PANEL</div>
        <div style="font-size:7.6pt;color:#9FB2BD;margin-top:.6mm;letter-spacing:.6px">by PT. Jaya Mandiri Smart Energy</div>
      </div>
    </div>
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <div class="serif-ital" style="font-size:12.5pt;color:var(--yellow)">
      Selamat Natal 2026 &amp; Tahun Baru 2027</div>

    <h1 class="display" style="font-size:41.5pt;line-height:.98;margin-top:2.8mm">
      SAMBUT 2027<br>DENGAN ENERGI<br>LEBIH CERDAS</h1>

    <div style="width:16mm;height:1.6mm;background:var(--yellow);margin:4.6mm 0"></div>

    <p style="font-size:10.3pt;color:#D7E0E6;line-height:1.55;max-width:76mm">
      Rencanakan kebutuhan energi Anda bersama Jambi Solar Panel.</p>
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <img class="foto" src="{IMG['cover']}" alt="Instalasi panel surya atap industri"
         style="width:62mm">
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <div style="display:flex;align-items:center;gap:3.2mm">
      <div style="width:9mm;height:.35mm;background:var(--yellow)"></div>
      <div style="font-size:8.6pt;font-weight:700;letter-spacing:2.6px;color:var(--yellow)">
        SMART ENERGY, BETTER FUTURE.</div>
    </div>
  </div>
</div>
"""

OUTER = f"""<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Brosur Natal 2026 &amp; Tahun Baru 2027 — Sisi Luar</title>
{FONT_LINK}
<style>{CSS}</style>
</head>
<body>
<div class="poster">
  {P2}
  <!-- blok navy BERSATU untuk P3+P1 (gradien kontinu melewati lipatan) -->
  <div class="panel p-navy" style="left:{FOLD1}mm;width:204mm"></div>
  {P3}
  {P1}
  {MARKS}
</div>
</body>
</html>
"""

# =================================================================
# SISI DALAM — [P4 rumah tangga | P5 bisnis | P6 pompa + CTA]
# =================================================================
P4 = f"""
<div class="panel p-light" style="left:3.5mm;width:96.5mm"></div>
<div class="pad-flex pad" style="left:8.5mm;top:11mm;width:85.5mm;height:195mm">
  <div class="sec">
    <div class="eyebrow"><span class="sq"></span><span class="t">01 &middot; PLTS Rumah Tangga</span></div>
    <h2 class="h-panel" style="font-size:19pt;line-height:1.06;margin-top:4mm">
      Listrik Mandiri<br>untuk Rumah Anda</h2>
    <p class="body-text" style="margin-top:4.2mm">
    Sistem PLTS untuk rumah tinggal — dari rumah di perkotaan hingga
    lokasi yang jauh dari jaringan PLN. Kami merancang sistem sesuai
    kebutuhan dan profil pemakaian listrik rumah Anda.</p>
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <img class="foto" src="{IMG['rumah']}" alt="Instalasi PLTS rumah tangga"
         style="width:64mm">
    <div class="cap">Instalasi PLTS rumah tangga — proyek pelanggan.</div>
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <div class="steps">
      <div class="step"><div class="n">+</div><div>
        <div class="dd" style="font-size:8.8pt;color:var(--body)">Opsi sistem <strong>on-grid, hybrid, hingga off-grid</strong> dengan baterai.</div>
      </div></div>
      <div class="step"><div class="n">+</div><div>
        <div class="dd" style="font-size:8.8pt;color:var(--body)">Pemasangan rapi pada atap rumah Anda.</div>
      </div></div>
      <div class="step"><div class="n">+</div><div>
        <div class="dd" style="font-size:8.8pt;color:var(--body)">Pantau produksi energi lewat aplikasi.</div>
      </div></div>
    </div>
  </div>
  <div class="spacer"></div>
  <div class="sec panel-foot">
    <div class="rule"></div>
    <div class="tag">Jambi Solar Home</div>
  </div>
</div>
"""

P5 = f"""
<div class="panel p-light" style="left:{FOLD1}mm;width:100.25mm;
     background:var(--paper2)"></div>
<div class="pad-flex pad" style="left:{FOLD1 + 6}mm;top:11mm;width:88.25mm;height:195mm">
  <div class="sec">
    <div class="eyebrow"><span class="sq"></span><span class="t">02 &middot; PLTS Bisnis &amp; Industri</span></div>
    <h2 class="h-panel" style="font-size:19pt;line-height:1.06;margin-top:4mm">
      Energi Surya<br>untuk Skala Bisnis</h2>
    <p class="body-text" style="margin-top:4.2mm">
    Solusi PLTS untuk gedung perkantoran, gudang, pabrik, dan fasilitas
    komersial — dirancang agar terintegrasi dengan kebutuhan operasional
    bisnis Anda. Mulai dari survei hingga pengaktifan sistem, seluruh
    proses didampingi tim teknis kami.</p>
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <img class="foto" src="{IMG['bisnis']}" alt="PLTS atap gudang"
         style="width:86mm">
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <div class="steps" style="--gap:4.4mm">
      <div class="step" style="margin-top:4.4mm"><div class="n">+</div><div>
        <div class="dd" style="font-size:8.8pt;color:var(--body)">Sistem untuk gedung, gudang, dan area industri.</div>
      </div></div>
      <div class="step" style="margin-top:4.4mm"><div class="n">+</div><div>
        <div class="dd" style="font-size:8.8pt;color:var(--body)">Opsi <strong>PLTS carport</strong> untuk lahan parkir.</div>
      </div></div>
      <div class="step" style="margin-top:4.4mm"><div class="n">+</div><div>
        <div class="dd" style="font-size:8.8pt;color:var(--body)">Pemantauan performa via IoT.</div>
      </div></div>
      <div class="step" style="margin-top:4.4mm"><div class="n">+</div><div>
        <div class="dd" style="font-size:8.8pt;color:var(--body)">Pemasangan terjadwal agar operasional bisnis tidak terganggu.</div>
      </div></div>
    </div>
  </div>
  <div class="spacer"></div>
  <div class="sec panel-foot">
    <div class="rule"></div>
    <div class="tag">Jambi Solar Commercial</div>
  </div>
</div>
"""

P6 = f"""
<div class="panel p-light" style="left:{FOLD2}mm;width:103.75mm"></div>
<div class="pad-flex pad" style="left:{FOLD2 + 6.5}mm;top:11mm;width:87.5mm;height:129mm">
  <div class="sec">
    <div class="eyebrow"><span class="sq"></span><span class="t">03 &middot; Solar Water Pump</span></div>
    <h2 class="h-panel" style="font-size:19pt;line-height:1.06;margin-top:4mm">
      Pompa Air<br>Tenaga Surya</h2>
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <img class="foto" src="{IMG['pump']}" alt="Instalasi pompa air tenaga surya di area perkebunan"
         style="width:80mm">
  </div>
  <div class="spacer"></div>
  <div class="sec">
    <p class="body-text">
    Pompa air tenaga surya untuk irigasi, perkebunan, dan kebutuhan air
    di lokasi tanpa jaringan listrik.</p>

    <div style="margin-top:3.8mm;font-size:8.8pt;font-weight:600;color:var(--navy);letter-spacing:.3px">
      LAYANAN TEKNIS &mdash; Survei lokasi &middot; Instalasi &middot; Perawatan berkala</div>
    <div class="panel-foot" style="margin-top:3.6mm">
      <div class="rule"></div>
      <div class="tag">Jambi Solar Agro</div>
    </div>
  </div>
</div>

<!-- blok CTA navy menempel bleed kanan-bawah panel -->
<div style="position:absolute;left:{FOLD2}mm;bottom:0;width:103.75mm;height:72mm;
     background:linear-gradient(168deg,#0A1E2D 0%,#13293D 100%);
     border-top-left-radius:4mm;padding:6.5mm 8mm 0 8mm;display:flex;gap:5mm">
  <div style="flex:1;min-width:0">
    <div class="serif-ital" style="font-size:9.6pt;color:var(--yellow)">
      Selamat merayakan Natal 2026 &amp; Tahun Baru 2027</div>
    <div class="display" style="font-size:18.5pt;font-weight:800;line-height:1.02;margin-top:2mm">
      SIAP TRANSISI<br>DI TAHUN 2027?</div>
    <div style="font-size:8.6pt;color:#D7E0E6;margin-top:2.4mm;line-height:1.55">
      Konsultasikan kebutuhan energi Anda — tim kami siap membantu
      dari survei hingga pemasangan.</div>
    <div style="font-size:9pt;font-weight:700;color:#fff;margin-top:2.2mm">+62 813-2819-0707</div>
    <div style="font-size:7.6pt;color:#9FB2BD;margin-top:1.2mm">
      Katalog online: jambisolarpanel.vercel.app/katalog</div>
  </div>
  <div class="qr-chip" style="width:28mm;flex-shrink:0;margin-top:1mm">
    {QR_WA}
    <div class="lbl">Chat WhatsApp</div>
  </div>
</div>
"""

INNER = f"""<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<title>Brosur Natal 2026 &amp; Tahun Baru 2027 — Sisi Dalam</title>
{FONT_LINK}
<style>{CSS}</style>
</head>
<body>
<div class="poster">
  {P4}
  {P5}
  {P6}
  {MARKS}
</div>
</body>
</html>
"""

os.makedirs(BASE, exist_ok=True)
for name, html in [("outer.html", OUTER), ("inner.html", INNER)]:
    with open(os.path.join(BASE, name), "w") as f:
        f.write(html)
    print(f"{name}: {len(html)/1024:.0f} KB")
print("OK")
