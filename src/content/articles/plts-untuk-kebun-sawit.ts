import type { Article } from "./types";

export const article: Article = {
  slug: "plts-untuk-kebun-sawit",
  title: "PLTS untuk Kebun Sawit: Listrik Mandiri di Area Tanpa Jangkauan PLN",
  description:
    "PLTS off-grid untuk kebun sawit: hitung kapasitas dari beban pompa dan CCTV, bandingkan biaya genset vs panel surya, dan contoh perhitungan lengkapnya.",
  category: "Kebun & Perkebunan",
  date: "2026-09-23",
  // 2026-09-24: klaim "energi gratis" pada tabel perbandingan dirapikan
  // (akurasi klaim audit R8 — energi surya tanpa biaya bahan bakar).
  // 2026-09-25: sweep konsistensi kapasitas studi kasus (audit ulang total) —
  // sawit 10 kWp → 10,4 kWp pada key takeaway, narasi, jumlah panel, dan
  // label tautan studi kasus (selaras caseStudies.ts).
  // 2026-12-10: pendalaman — H2 baru (contoh perhitungan satu blok kebun,
  // kesalahan umum migrasi genset→surya); tabel audit beban; FAQ 6 Q&A;
  // tautan baru cara-menentukan-kapasitas-plts & net-metering-pln.
  updated: "2026-12-17",
  readingMinutes: 10,
  keyTakeaways: [
    "Blok kebun jauh dari jaringan PLN umumnya bergantung genset BBM — studi kasus terdokumentasi: kebun sawit di Riau membayar Rp 12 juta/bulan sebelum beralih ke PLTS.",
    "PLTS off-grid memasok beban siang dari panel dan menutup beban malam lewat baterai LiFePO4 modular 4,8 kWh per unit.",
    "Kapasitas dihitung dari energi harian, bukan daya genset: kebutuhan kWh/hari dibagi 3 (parameter desain 1 kWp ± 3 kWh/hari di Jambi) menghasilkan kWp minimum.",
    "Simulasi: blok dengan pompa, CCTV, dan lampu pondok (± 5,7 kWh/hari) cukup paket 2,6 kWp plus 2 unit baterai.",
    "Strategi bertahap paling aman: mulai dari beban paling kritis — CCTV dan pompa air — lalu tambah kapasitas setelah performanya terbukti.",
  ],
  blocks: [
    {
      type: "p",
      text: "Setiap kali harga BBM bergerak, biaya operasional kebun sawit ikut terangkat — dan pos yang paling terasa adalah genset. Di blok kebun dari Muaro Jambi dan Batanghari hingga Sarolangun, Tebo, dan Bungo, generator menyala tiap hari untuk pompa air, CCTV, dan lampu pondok — tiap jam menyala adalah rupiah keluar kas kebun, terlepas dari berapa listrik yang terpakai. Artikel ini membahas mengapa PLTS off-grid kini jauh lebih rasional: sisi biaya, komponen teknis, contoh perhitungan kapasitas, sampai kesalahan paling umum saat bermigrasi dari genset ke surya.",
    },
    { type: "h2", text: "Mengapa Kebun Sawit Butuh Listrik Mandiri" },
    {
      type: "p",
      text: "Kebun sawit modern bukan sekadar lahan tanaman. Ada serangkaian fasilitas yang membutuhkan daya listrik setiap hari di lokasi yang jauh dari sumber listrik mana pun:",
    },
    {
      type: "ul",
      items: [
        "Pompa air untuk pengairan, kebutuhan pondok karyawan, dan campuran pupuk.",
        "CCTV dan sistem keamanan yang harus aktif 24 jam menjaga aset dan hasil panen.",
        "Penerangan pondok karyawan, kantor kebun, gudang pupuk, dan area TPH (tempat pengolahan hasil).",
        "Pengisian alat komunikasi, alat ukur lapangan, dan peralatan kerja lainnya.",
      ],
    },
    {
      type: "p",
      text: "Jaringan PLN memang tidak selalu menjangkau blok-blok tersebut. Menarik jaringan baru ke pedalaman mahal dan bisa memakan waktu sangat lama — sementara kebutuhan listriknya sudah ada hari ini. Listrik mandiri di titik ini bukan gaya hidup hemat-energi, melainkan kebutuhan operasional: keamanan aset dan kelancaran kerja kebun bergantung padanya.",
    },
    { type: "h2", text: "Biaya Tersembunyi Genset BBM" },
    {
      type: "p",
      text: "Genset terlihat murah di awal — tetapi biaya sesungguhnya muncul setiap hari setelahnya: BBM yang harus diangkut ke lokasi, oli dan filter untuk servis rutin, keausan mesin, ditambah kebisingan dan asap. Setiap jam genset menyala adalah rupiah keluar — dan beban kecil pun ditagih penuh oleh konsumsi bahan bakar.",
    },
    {
      type: "p",
      text: "Sebagai gambaran nyata dari proyek yang terdokumentasi di situs kami: sebuah kebun sawit di Riau menghabiskan sekitar Rp 12 juta per bulan untuk operasional genset — sebelum beralih ke sistem PLTS off-grid 10,4 kWp yang kini memasok pompa air, CCTV, dan pondok kebun secara mandiri tanpa tagihan bulanan.",
    },
    {
      type: "p",
      text: "Sebagai simulasi kasar skala investasinya: biaya genset Rp 12 juta per bulan berarti ± Rp 144 juta per tahun — dana keluar terus tanpa menyisakan aset. Pembanding: paket 11,84 kWp (16 panel) di katalog kami Rp 139,5 juta termasuk PPN dan instalasi, dengan unit baterai LiFePO4 4,8 kWh Rp 15,1 juta per unit bila cadangan malam perlu ditambah — sekali investasi versus biaya berjalan tanpa akhir (simulasi dari angka studi kasus terdokumentasi, bukan janji penghematan pasti).",
    },
    { type: "h2", text: "Genset vs PLTS Off-Grid: Perbandingan Langsung" },
    {
      type: "table",
      caption: "Perbandingan genset BBM dan PLTS off-grid untuk kebun",
      headers: ["Aspek", "Genset BBM", "PLTS Off-Grid"],
      rows: [
        ["Biaya operasional harian", "BBM dan oli setiap jam operasi", "Praktis nol — energi surya tanpa biaya bahan bakar"],
        ["Kebutuhan logistik", "Angkutan BBM rutin ke lokasi", "Tidak ada"],
        ["Perawatan rutin", "Servis mesin, ganti oli dan filter", "Pembersihan panel secara berkala"],
        ["Kebisingan dan emisi", "Bising dan berasap", "Senyap dan tanpa emisi operasional"],
        ["Pasokan 24 jam", "Mesin harus menyala terus (cepat aus)", "Baterai LiFePO4 mengambil alih di malam hari"],
        ["Beban kecil vs biaya", "Tetap bayar penuh walau beban ringan", "Produksi otomatis menyesuaikan beban"],
      ],
    },
    {
      type: "p",
      text: "Baris terakhirnya yang sering terlupakan: genset pada beban ringan tetap mengkonsumsi BBM nyaris penuh, sementara PLTS hanya menghasilkan sebesar yang diminta beban. Untuk beban kecil-tapi-terus-menerus seperti CCTV dan penerangan, perbedaan karakter ini sangat berpengaruh.",
    },
    { type: "h2", text: "Contoh Perhitungan Lengkap: Kapasitas untuk Satu Blok Kebun" },
    {
      type: "p",
      text: "Kapasitas dihitung dari energi harian, bukan daya genset. Langkah pertama: daftar seluruh beban dan jam operasinya — seperti audit pada tabel berikut (contoh simulasi satu blok kebun):",
    },
    {
      type: "table",
      caption: "Contoh audit beban satu blok kebun sawit (simulasi)",
      headers: ["Beban", "Daya", "Jam Operasi", "Energi/Hari"],
      rows: [
        ["Pompa air kebun", "750 W", "4 jam (siang)", "3.000 Wh"],
        ["CCTV keamanan", "4 × 15 W", "24 jam", "1.440 Wh"],
        ["Lampu pondok & kantor kebun", "12 × 10 W", "6 jam (malam)", "720 Wh"],
        ["Charger alat komunikasi & alat ukur", "± 60 W", "8 jam", "480 Wh"],
        ["Total kebutuhan harian", "—", "—", "± 5.700 Wh (± 5,7 kWh)"],
      ],
    },
    {
      type: "p",
      text: "Langkah kedua — konversi ke kapasitas panel: dengan parameter desain internal (PSH Jambi 3,75 × efisiensi 80% ≈ 3 kWh/hari per kWp), 5,7 ÷ 3 ≈ 1,9 kWp. Karena itu batas minimum, pilih paket satu tingkat di atasnya: 2,96 kWp (4 panel 740 Wp) Rp 43,6 juta termasuk PPN dan instalasi — produksi simulasi ± 8,9 kWh/hari, menutup 5,7 kWh plus margin mendung. Blok dengan TPH dan gudang naik ke 5,92 kWp (Rp 77,6 juta), 8,14 kWp (Rp 103,4 juta), 11,84 kWp (Rp 139,5 juta), hingga 23,68 kWp (Rp 296,5 juta) untuk ± 71 kWh/hari (simulasi).",
    },
    {
      type: "p",
      text: "Langkah ketiga — baterai dihitung dari beban malam saja: CCTV 1.440 + lampu pondok 720 + charger 480 ≈ 2,7 kWh; dibagi 4,8 kWh per unit = 0,6 — bulatkan ke atas plus satu cadangan: 2 unit (9,6 kWh). Pompa tidak masuk hitungan karena dijadwalkan saat jam terik — energinya diserap langsung dari panel; menekan beban malam berarti menekan anggaran baterai, komponen termahal kedua setelah panel.",
    },
    {
      type: "note",
      title: "Label simulasi",
      text: "Semua angka di atas adalah simulasi desain — PSH 3,75 jam dan 1 kWp ± 3 kWh/hari adalah parameter internal kami, bukan rata-rata terukur resmi. Hasil aktual bergantung iklim, orientasi pemasangan, dan pola beban; survei tetap dasar rekomendasi final.",
    },
    { type: "h2", text: "Komponen Sistem PLTS Off-Grid untuk Kebun" },
    {
      type: "p",
      text: "Sistem off-grid yang andal untuk kebun tersusun dari komponen inti berikut:",
    },
    {
      type: "ul",
      items: [
        "Panel surya monokristalin 740 Wp dalam string; 11,84 kWp setara 16 panel.",
        "Inverter hybrid — mengubah DC menjadi AC sekaligus mengatur alur daya panel, baterai, dan beban.",
        "Baterai LiFePO4 48V 100Ah — modular 4,8 kWh per unit sesuai kebutuhan malam.",
        "Proteksi lengkap: MCB DC, SPD penahan surja, dan grounding — krusial untuk area terbuka kebun.",
        "Monitoring arus dan tegangan langsung dari kantor kebun.",
      ],
    },
    {
      type: "p",
      text: "Struktur garansi katalog: panel 25 tahun (performa), inverter 5-10 tahun, baterai LiFePO4 5-10 tahun, instalasi 2 tahun. Bandingkan genset yang menyusut cepat dan menuntut overhaul berkala — perawatan PLTS dominan pembersihan panel dan pengecekan terminal.",
    },
    { type: "h2", text: "Menghitung Cadangan Baterai untuk Malam Hari" },
    {
      type: "p",
      text: "Panel bekerja di siang hari; baterai menanggung malam hari — karena itu kebutuhan baterai dihitung dari total beban malam, bukan kapasitas panel. Contoh praktis: jika CCTV, penerangan pondok, dan charger membutuhkan sekitar 5 kWh per malam, dua unit baterai LiFePO4 48V 100Ah (2 × 4,8 kWh = 9,6 kWh) memberi cadangan nyaman untuk malam biasa plus margin satu hari mendung. Beban siang seperti pompa air yang berjalan saat terik bisa ditekan lebih rendah lagi kebutuhan baterainya.",
    },
    {
      type: "p",
      text: "Prinsipnya: daftar beban malam dalam kWh, bagi 4,8 kWh per unit baterai, bulatkan ke atas, tambah satu unit cadangan. Perhitungan sederhana ini kami lakukan bersama pengelola kebun saat survei, sehingga anggaran tidak habis untuk kapasitas yang tak terpakai.",
    },
    { type: "h2", text: "Kesalahan Umum Saat Kebun Berpindah dari Genset ke Surya" },
    {
      type: "p",
      text: "Migrasi dari genset ke PLTS punya jebakan yang berulang antar-kebun. Lima yang paling mahal konsekuensinya:",
    },
    {
      type: "ul",
      items: [
        "Membeli kapasitas sebesar daya genset lama (misal 10 kVA) tanpa menghitung energi harian — daya genset bukan satuan energi per hari.",
        "Menjadwalkan semua beban di malam hari sehingga kebutuhan baterai membengkak — pindahkan pompa dan pencampuran pupuk ke jam terik agar diserap langsung produksi panel.",
        "Memasang panel di titik yang terbuka hari ini namun akan tertutup kanopi sawit yang terus tumbuh — cek lintasan bayangan sepanjang hari.",
        "Memangkas proteksi SPD dan grounding demi hemat kecil — area terbuka kebun adalah zona petir, dan biaya inverter rusak jauh melampaui biaya proteksi.",
        "Tidak menyisakan ruang pengembangan sejak awal — string dan inverter yang penuh sejak hari pertama membuat penambahan kapasitas tahun kedua jadi mahal.",
      ],
    },
    { type: "h2", text: "Langkah Membangun PLTS Kebun Sawit" },
    {
      type: "ol",
      items: [
        "Inventarisasi seluruh beban: daya setiap peralatan dan jam operasinya per hari.",
        "Survei lokasi: titik pemasangan panel yang bebas bayangan pohon, posisi pompa dan CCTV, serta jalur kabel.",
        "Hitung kapasitas: jumlah kWp panel dan jumlah unit baterai berdasarkan kebutuhan malam hari.",
        "Tentukan arsitektur: off-grid murni, atau hybrid dengan genset sebagai cadangan saat musim hujan ekstrem.",
        "Instalasi, commissioning, dan pengujian beban secara bertahap.",
        "Jadwalkan perawatan: pembersihan panel, pengecekan terminal, dan reviu data monitoring.",
      ],
    },
    {
      type: "note",
      title: "Strategi bertahap",
      text: "Banyak kebun memulai dari beban paling kritis (CCTV dan pompa air) dengan sistem kecil, lalu menambah kapasitas setelah performanya terbukti. Baterai LiFePO4 yang modular membuat penambahan ini mudah tanpa mengganti sistem.",
    },
    {
      type: "cta",
      text: "Mengelola kebun di area tanpa jangkauan PLN? Kami merancang sistem off-grid berdasarkan survei lokasi dan audit beban langsung di kebun Anda.",
      href: "/solar-commercial",
      label: "Konsultasi PLTS Kebun & Perkebunan",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal PLTS Kebun Sawit",
      items: [
        {
          q: "Berapa kWp PLTS yang dibutuhkan untuk satu blok kebun sawit?",
          a: "Tergantung beban, bukan luas. Simulasi artikel ini — pompa 750 W, CCTV 4 unit, lampu pondok (± 5,7 kWh/hari) — cukup paket 2,6 kWp plus 2 unit baterai; blok dengan TPH dan gudang biasanya 5,2-10,4 kWp, dan survei tetap penentu akhir.",
        },
        {
          q: "Apakah sistem tetap cukup saat musim hujan atau hari mendung berkepanjangan?",
          a: "Produksi memang turun saat mendung — itulah gunanya margin kapasitas dan unit baterai cadangan. Banyak kebun juga mempertahankan genset lama sebagai cadangan (arsitektur hybrid genset): PLTS sumber harian, genset hanya saat ekstrem — konsumsi BBM turun drastis.",
        },
        {
          q: "Berapa umur dan garansi komponennya?",
          a: "Panel dijamin performa 25 tahun, inverter 5-10 tahun, baterai LiFePO4 5-10 tahun, instalasi 2 tahun — sesuai katalog. Perawatan PLTS jauh lebih ringan dari genset: dominan pembersihan panel dan pengecekan terminal.",
        },
        {
          q: "Apakah sistem bisa diperbesar saat kebun berkembang?",
          a: "Ya — baterai modular per unit 4,8 kWh dan panel bisa ditambah per string, selama inverter dan struktur penyangga disiapkan sejak awal. Mulai dari beban paling kritis (CCTV dan pompa) adalah pola paling ramah anggaran.",
        },
        {
          q: "Apakah sistem off-grid kebun dikenai aturan ekspor-impor listrik PLN?",
          a: "Tidak — sistem off-grid tidak terhubung jaringan PLN sama sekali, jadi ketentuan ekspor-impor (net metering) tidak menyentuhnya. Aturan itu hanya untuk sistem tersambung jaringan; seluk-beluknya di artikel Net Metering PLN.",
        },
        {
          q: "Bagaimana dengan biaya baterai — apakah harus besar sejak awal?",
          a: "Tidak. Baterai dihitung dari beban malam saja; beban siang seperti pompa dijalankan saat terik tanpa menyentuh baterai. Tiap unit tambahan kapasitasnya 4,8 kWh (Rp 15,1 juta per unit di katalog) — menekan beban malam otomatis menekan anggaran baterai.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "Studi Kasus: Kebun Sawit Riau 10,4 kWp Off-Grid",
          href: "/studi-kasus/kebun-sawit-riau-10-kwp-off-grid",
          desc: "Dari tagihan genset Rp 12 juta per bulan menjadi listrik mandiri.",
        },
        {
          label: "PLTS Hybrid vs Off-Grid: Mana yang Tepat?",
          href: "/artikel/plts-hybrid-vs-off-grid",
          desc: "Perbedaan, kelebihan, dan kekurangan kedua arsitektur sistem.",
        },
        {
          label: "Solar Pump untuk Perkebunan",
          href: "/artikel/solar-pump-untuk-perkebunan",
          desc: "Pompa air tenaga surya tanpa biaya BBM untuk irigasi kebun.",
        },
        {
          label: "Cara Menentukan Kapasitas PLTS",
          href: "/artikel/cara-menentukan-kapasitas-plts",
          desc: "Metode audit beban listrik langkah demi langkah sebelum membeli panel.",
        },
        {
          label: "Net Metering PLN",
          href: "/artikel/net-metering-pln",
          desc: "Mengapa sistem off-grid kebun tidak terkena aturan ekspor-impor PLN.",
        },
      ],
    },
  ],
  relatedSlugs: [
    "solar-pump-untuk-perkebunan",
    "pjuts-untuk-jalan-desa-dan-perkebunan",
    "plts-hybrid-vs-off-grid",
    "cara-menentukan-kapasitas-plts",
    "net-metering-pln",
  ],
};
