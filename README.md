# Jambi Solar Panel — jambisolarpanel.vercel.app

Situs resmi PT. Jaya Mandiri Smart Energy (Jambi Solar Panel): jasa survei, desain, pengadaan, instalasi, dan maintenance sistem PLTS (panel surya) untuk rumah, bisnis, perkebunan, dan infrastruktur — melayani Jambi, Sumatera, dan Jawa Barat.

Situs dibangun sebagai landing page SEO-first: server-rendered, konten terpusat di modul TypeScript, harga terkalibrasi via Google Sheets, tanpa database publik.

## Stack

| Lapisan | Teknologi |
|---|---|
| Framework | Next.js 16 (App Router, `output: standalone`) + React 19 |
| Bahasa | TypeScript (strict) |
| Styling | Tailwind CSS 4 + design tokens di `src/app/globals.css` |
| Komponen | shadcn/ui (subset di `src/components/ui`) + komponen custom per-fitur |
| Harga | Google Sheets via Apps Script (GET publik, POST admin) |
| Deploy | Vercel (deploy otomatis dari `main`) |

## Menjalankan lokal

Prasyarat: Node.js 20+ (atau Bun 1.1+).

```bash
bun install        # atau: npm install
bun run dev        # atau: npm run dev → http://localhost:3000
```

Environment variables bersifat opsional untuk development (ada fallback). Salin `.env.example` ke `.env` dan isi sesuai kebutuhan:

| Variable | Kegunaan | Wajib di production? |
|---|---|---|
| `NEXT_PUBLIC_GA_ID` | Google Analytics 4 Measurement ID | Tidak |
| `NEXT_PUBLIC_FB_PIXEL_ID` | Facebook Pixel ID | Tidak |
| `ADMIN_PASSWORD` | Basic Auth halaman `/kalibrasi-harga` + otorisasi POST `/api/pricing` | **Ya** |
| `GOOGLE_SCRIPT_URL` | URL Web App Apps Script (lihat `google-apps-script/Code.gs`) | Untuk harga dinamis |
| `GOOGLE_SCRIPT_API_KEY` | Key yang dicocokkan oleh Apps Script — **sejak Code.gs v2.4 disimpan di Script Properties Apps Script** (`setupApiKey`), bukan di source code; nilai di sini harus identik | Untuk harga dinamis |

## Skrip

| Perintah | Fungsi |
|---|---|
| `bun run dev` | Development server (port 3000) |
| `bun run build` | Build produksi (standalone + salin static/public) |
| `bun run start` | Jalankan server standalone hasil build |
| `bun run lint` | ESLint |

## Struktur penting

```
src/
  app/                 # Route App Router (1 folder per halaman publik)
    api/pricing/       # Proxy Google Sheets (GET publik, POST admin-only)
    kalibrasi-harga/   # Admin harga (Basic Auth + noindex)
  components/
    ui/                # shadcn/ui — hanya komponen yang dipakai
    landing/           # Section homepage & layout halaman layanan
    artikel/ faq/ glossary/ kalkulator/ harga/ proyek/
  lib/                 # Logika bisnis: pricing, methodology, rentalPackages, seo, faq, glossary
  content/             # Konten terstruktur (artikel, studi kasus)
  proxy.ts             # Middleware: rate limit /api/*, Basic Auth + sesi admin /kalibrasi-harga
google-apps-script/    # Code.gs — backend Google Sheets harga
scripts/               # Skrip verifikasi internal (mis. verify-roi.ts)
```

### Arsitektur harga

1. **Fallback statis** — `src/lib/pricing.ts` memuat harga default (snapshot revisi harga owner Des 2026); semua halaman publik dirender dari sini bila Sheets tidak terjangkau.
2. **Kalibrasi dinamis** — halaman `/kalibrasi-harga` (dilindungi Basic Auth) mengirim harga ke `POST /api/pricing`, yang menulis ke Google Sheets via Apps Script (`google-apps-script/Code.gs`). Endpoint POST hanya menerima request yang terautentikasi admin (cookie sesi httpOnly yang diset `src/proxy.ts` saat login Basic Auth, atau header Basic Auth). Sejak v2.4: payload divalidasi dua lapis (Next.js + Apps Script), penulisan dijamin lock (anti race condition), dan setiap perubahan tercatat di tab `_AuditLog` (waktu, aktor, nilai lama → baru).
3. **Sinkronisasi** — `GET /api/pricing` (publik, cache CDN 60 detik) membaca harga terbaru dari Sheets; error dari Apps Script diterjemahkan menjadi status HTTP gagal (tidak pernah di-cache, tidak pernah "sukses palsu"); jika gagal, situs tetap tampil dengan harga statis.
4. **Satu sumber validitas nilai** — semantik angka (termasuk nilai 0 yang sah) didefinisikan sekali di `src/lib/pricing-fields.ts` dan dipakai katalog PDF (fail-closed), Server Component, dan client kalibrasi.

Migrasi Apps Script v2.3.x → v2.4 (termasuk rotasi API key): lihat `docs/deployment/2026-12-20-pricing-revisi.md`.

### Disiplin konten (red lines)

- Semua angka kalkulasi (tarif, PSH, profil beban, kenaikan tarif) **wajib** import dari `src/lib/methodology.ts` / `pricing.ts` — tidak ada hardcode.
- Estimasi wajib berlabel estimasi/simulasi. Jangan fabrikasi data (rating, jumlah klien, sertifikat).
- Canonical/OG/sitemap/JSON-LD hanya `https://jambisolarpanel.vercel.app`.
- `lastmod` sitemap hanya untuk perubahan konten bermakna.

Dokumen kerja internal: `worklog.md` (riwyata task & status), `PANDUAN-SEO-OWNER.md` (panduan SEO untuk owner).

## Menambah komponen shadcn/ui

Repo hanya menyimpan komponen yang benar-benar dipakai. Untuk menambah yang baru:

```bash
bunx --bun shadcn@latest add <nama-komponen>
```

Lalu sesuaikan dependensi Radix terkait bila diminta.

## CI

GitHub Actions (`.github/workflows/ci.yml`) menjalankan lint, type-check, dan build produksi untuk setiap push ke `main` dan setiap Pull Request.

## Deploy

Vercel — terhubung ke repo ini; push ke `main` otomatis deploy ke produksi. Pastikan environment variables di atas sudah di-set di project Vercel.
