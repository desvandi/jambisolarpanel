import type { Article } from "./types";

export const article: Article = {
  slug: "sewa-plts-jambi",
  title: "Sewa PLTS Jambi: Listrik Surya Tanpa Investasi Awal Besar",
  description:
    "Panduan sewa PLTS Jambi: cara kerja skema sewa, paket 1-10 kWp dan biaya bulanannya, perbandingan beli vs sewa, serta siapa yang cocok menyewa.",
  category: "Biaya & Harga",
  date: "2026-12-10",
  // 2026-12-17: harga sewa seluruh paket mengikuti aturan resmi baru —
  // bulanan = harga beli tunai ÷ 36 (bulat ke atas ke Rp50rb).
  updated: "2026-12-17",
  readingMinutes: 9,
  keyTakeaways: [
    "Sewa PLTS memungkinkan Anda memakai panel surya dengan pembayaran bulanan mulai Rp 850 ribu (harga paket cash dibagi 36) — tanpa mengeluarkan biaya pembelian sistem Rp 30-140 juta di depan.",
    "Biaya instalasi awal sewa jauh lebih ringan: Rp 2-8 juta sesuai tier kapasitas, dan bisa dicicil 2 bulan.",
    "Semua paket sewa sudah termasuk baterai LiFePO4, inverter hybrid, instalasi, dan maintenance selama masa kontrak — biaya perawatan tidak keluar lagi.",
    "Sistem sewa memberi backup otomatis saat PLN padam sekaligus menurunkan tagihan listrik bulanan.",
    "Tersedia skema dual-mode: mulai dengan sewa, lalu konversi menjadi milik sendiri di kemudian hari sesuai ketentuan kontrak.",
  ],
  blocks: [
    {
      type: "p",
      text: "Ingin menikmati listrik surya tapi terganjal harga? Itu keluhan yang paling sering kami dengar di Jambi — dan sebenarnya ada jalan keluar yang tidak banyak orang tahu: sewa. Dengan skema Sewa PLTS (Solar as a Service), sistem panel surya lengkap dipasang di rumah atau tempat usaha Anda, tetapi Anda cukup membayar biaya bulanan — bukan membeli seluruh sistem di depan. Artikel ini membahas tuntas cara kerja skema sewa, daftar paket beserta harganya, dan kapan menyewa lebih masuk akal daripada membeli.",
    },
    { type: "h2", text: "Apa Itu Sewa PLTS dan Bagaimana Cara Kerjanya?" },
    {
      type: "p",
      text: "Sewa PLTS adalah model layanan: kami sebagai penyedia memasang dan memelihara sistem PLTS di lokasi Anda, Anda membayar biaya sewa bulanan selama masa kontrak — kontrak minimum 12 bulan. Selama masa sewa, seluruh peralatan tetap milik penyedia; perawatan dan dukungan teknis ditangani tim kami tanpa biaya tambahan. Setelah kontrak berakhir, tersedia opsi perpanjangan atau — bila Anda sudah yakin dengan manfaatnya — konversi menjadi sistem milik sendiri lewat skema dual-mode.",
    },
    {
      type: "p",
      text: "Sistem yang disewakan adalah PLTS hybrid: panel surya menghasilkan listrik di siang hari untuk memasok beban Anda, baterai menyimpan kelebihan energi untuk malam hari dan saat PLN padam, dan jaringan PLN tetap terhubung sebagai cadangan. Artinya dua manfaat berjalan sekaligus: tagihan PLN turun dan rumah tetap menyala saat terjadi pemadaman.",
    },
    { type: "h2", text: "Daftar Paket Sewa PLTS dan Biayanya" },
    {
      type: "p",
      text: "Paket sewa tersedia dari 1 hingga 10 kWp dalam empat kategori — rumah, bisnis, dan industri. Harga sewa bulanan dihitung dengan aturan resmi kami: harga paket beli langsung (cash) yang setara kapasitas dibagi 36, dibulatkan ke atas ke kelipatan Rp 50 ribu — artinya 36 bulan menyewa setara dengan harga membeli sistemnya. Harga berikut sudah termasuk PPN, panel surya monokristalin, baterai LiFePO4, inverter hybrid, instalasi profesional, dan maintenance berkala selama masa kontrak:",
    },
    {
      type: "table",
      caption: "Paket sewa PLTS — harga per bulan (simulasi produksi memakai parameter desain 1 kWp ± 3 kWh/hari)",
      headers: ["Paket", "Kapasitas", "Baterai", "Sewa/Bulan", "Perkiraan Produksi/Bulan"],
      rows: [
        ["Starter", "1 kWp", "5,12 kWh", "Rp 850.000", "± 90 kWh"],
        ["Home", "2 kWp", "10,24 kWh", "Rp 1.250.000", "± 180 kWh"],
        ["Family", "3 kWp", "15,36 kWh", "Rp 1.400.000", "± 270 kWh"],
        ["Premium", "4 kWp", "20,48 kWh", "Rp 2.200.000", "± 360 kWh"],
        ["Business", "5 kWp", "25,6 kWh", "Rp 2.200.000", "± 450 kWh"],
        ["Estate", "6 kWp", "30,72 kWh", "Rp 2.900.000", "± 540 kWh"],
        ["Villa", "7 kWp", "35,84 kWh", "Rp 2.900.000", "± 630 kWh"],
        ["Commercial", "8 kWp", "40,96 kWh", "Rp 3.900.000", "± 720 kWh"],
        ["Industrial", "9 kWp", "46,08 kWh", "Rp 3.900.000", "± 810 kWh"],
        ["Enterprise", "10 kWp", "51,2 kWh", "Rp 3.900.000", "± 900 kWh"],
      ],
    },
    {
      type: "note",
      title: "Biaya instalasi awal",
      text: "Di luar sewa bulanan ada biaya jasa instalasi awal yang mencakup survei, desain, pemasangan, commissioning, hingga pembongkaran saat kontrak berakhir: Rp 2 juta (paket 1-3 kWp), Rp 5 juta (4-7 kWp), dan Rp 8 juta (8-10 kWp). Biaya ini bisa dicicil 2 bulan bersama sewa bulanan. Tersedia juga pembayaran tahunan dengan potongan sekitar 5% dibanding total 12 bulanan.",
    },
    { type: "h2", text: "Beli vs Sewa: Manakah yang Lebih Cocok untuk Anda?" },
    {
      type: "p",
      text: "Keduanya punya kalkulasi yang berbeda. Membeli menuntut investasi besar di depan — paket rumah tangga di katalog kami Rp 31,3-76,6 juta, bisnis dan industri Rp 101,4-287,6 juta — tetapi setelah itu Anda tidak membayar sewa dan seluruh penghematan tagihan mengalir ke Anda selama umur pakai panel 25 tahun atau lebih. Menyewa memindahkan modal besar itu menjadi biaya bulanan yang tetap dan terprediksi, dengan perawatan ditanggung penyedia.",
    },
    {
      type: "table",
      caption: "Perbandingan ringkas beli vs sewa PLTS",
      headers: ["Aspek", "Beli PLTS", "Sewa PLTS"],
      rows: [
        ["Investasi awal", "Rp 30-140 juta sesuai kapasitas", "Rp 2-8 juta (cicil 2 bulan)"],
        ["Biaya bulanan", "Hanya tagihan PLN sisa (kecil)", "Tagihan PLN sisa + sewa bulanan"],
        ["Backup saat PLN padam", "Perlu beli baterai tambahan", "Sudah termasuk baterai"],
        ["Perawatan", "Biaya sendiri saat rusak", "Ditanggung penyedia selama kontrak"],
        ["Setelah 25 tahun", "Sistem jadi milik Anda sepenuhnya", "Sistem dapat dikonversi beli (dual-mode)"],
      ],
    },
    {
      type: "p",
      text: "Prinsip praktisnya: jika dana tersedia dan horizon pemakaian panjang (10 tahun atau lebih), membeli biasanya lebih murah secara total. Jika arus kas ingin dijaga, kebutuhan bisa berubah dalam beberapa tahun ke depan, atau Anda ingin membuktikan dulu manfaat PLTS di lokasi Anda sebelum berinvestasi penuh — menyewa adalah pintu masuk yang wajar.",
    },
    { type: "h2", text: "Siapa yang Paling Pas Menyewa?" },
    {
      type: "ul",
      items: [
        "Rumah tangga yang tidak ingin mengikat dana puluhan juta rupiah sekaligus, tetapi ingin tagihan listrik turun dan rumah aman dari pemadaman.",
        "Usaha dengan beban siang hari — toko, warung, bengkel, kafe — yang ingin biaya operasional tetap dan terprediksi tiap bulan.",
        "Kos-kosan dan properti sewa: pemilik dapat menaikkan nilai sewa kamar dengan jaminan listrik stabil tanpa investasi besar.",
        "Calon pembeli yang ingin menguji performa sistem di lokasinya terlebih dahulu (iradiasi, pola beban) sebelum membeli.",
        "Organisasi atau lembaga dengan anggaran tahunan, bukan anggaran belanja modal — misalnya yayasan, sekolah, atau rumah ibadah.",
      ],
    },
    { type: "h2", text: "Kalkulasi Contoh: Rumah dengan Tagihan PLN Rp 700 Ribu" },
    {
      type: "p",
      text: "Ambil contoh rumah keluarga dengan pemakaian sekitar 200 kWh per bulan (tagihan PLN ± Rp 700-900 ribu di tarif non-subsidi). Paket Home 2 kWp memproduksi ± 180 kWh per bulan berdasarkan parameter desain kami (1 kWp ± 3 kWh/hari). Dengan pola beban campuran dan dukungan baterai, sebagian besar produksi itu terpakai sendiri sehingga tagihan PLN tinggal menutup sisanya. Biaya keluar Anda menjadi sewa Rp 1,25 juta (harga paket cash 2,6 kWp Rp 43,6 juta ÷ 36) plus tagihan PLN sisa — stabil setiap bulan, sementara daya dan kenyamanan naik: backup saat padam sudah termasuk, tanpa biaya perawatan tersembunyi. Bandingkan dengan membeli paket 2,6 kWp Rp 43,9 juta: tanpa biaya bulanan, tetapi modal di depan. Kedua angka ini adalah simulasi dengan parameter desain internal — bukan janji penghematan pasti; hasil aktual bergantung pada profil beban dan iradiasi lokasi Anda, dan bisa diperiksa lewat kalkulator atau survei gratis.",
    },
    { type: "h2", text: "Proses Mulai Sewa" },
    {
      type: "ol",
      items: [
        "Konsultasi via WhatsApp: ceritakan tagihan listrik atau pemakaian kWh, lokasi, dan tujuan (hemat tagihan, backup, atau keduanya).",
        "Survei gratis: tim mengaudit beban, menilai atap atau titik pemasangan, lalu merekomendasikan paket yang pas — tidak harus yang terbesar.",
        "Penawaran dan kontrak: kapasitas, biaya instalasi tier, sewa bulanan, dan ketentuan dual-mode dituangkan resmi.",
        "Instalasi oleh teknisi kami, commissioning, dan sistem langsung beroperasi — perawatan berkala menjadi tanggung jawab kami selama masa kontrak.",
      ],
    },
    {
      type: "cta",
      text: "Ingin tahu paket sewa mana yang paling cocok dengan pemakaian listrik Anda? Lihat detail seluruh paket sewa — kapasitas, isi sistem, dan skema pembayarannya — di halaman Sewa PLTS.",
      href: "/sewa-plts",
      label: "Lihat Paket Sewa PLTS",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal Sewa PLTS",
      items: [
        {
          q: "Apakah sewa PLTS tetap menghemat tagihan listrik?",
          a: "Ya. Sistem hybrid memasok beban Anda dari produksi surya dan baterai sehingga pembelian listrik dari PLN berkurang. Besarannya bergantung profil beban — simulasi kami memakai tingkat pemanfaatan 50-90% sesuai profil siang, campuran, atau malam. Karena itu survei gratis kami selalu mengukur pola beban Anda dulu sebelum merekomendasikan paket.",
        },
        {
          q: "Kalau PLN padam, apakah rumah saya tetap menyala?",
          a: "Ya — setiap paket sewa sudah termasuk baterai LiFePO4. Saat PLN padam, inverter hybrid otomatis mengalihkan beban ke baterai dalam hitungan detik, jadi lampu, kulkas, dan peralatan penting tetap menyala tanpa genset atau UPS tambahan.",
        },
        {
          q: "Berapa kontrak minimum dan apa yang terjadi setelahnya?",
          a: "Kontrak minimum 12 bulan. Setelah itu Anda dapat memperpanjang, atau memanfaatkan skema dual-mode untuk mengonversi sistem menjadi milik sendiri — mekanisme dan perhitungan nilainya dijelaskan dalam kontrak dan bisa didiskusikan saat konsultasi.",
        },
        {
          q: "Apakah saya harus membayar perawatan atau penggantian komponen?",
          a: "Tidak. Selama masa kontrak, maintenance berkala dan dukungan teknis adalah tanggung jawab penyedia jasa — tidak ada tagihan servis terpisah. Inilah salah satu perbedaan biaya terbesar dibanding sistem milik sendiri yang perlu menyisihkan anggaran perawatan.",
        },
        {
          q: "Atap saya kecil — apakah masih bisa sewa?",
          a: "Paket 1-3 kWp hanya butuh 2-5 panel (masing-masing 650 Wp), yang umumnya muat di sebagian atap rumah. Jika atap benar-benar terbatas, tersedia opsi kanopi carport sebagai titik pemasangan alternatif. Survei gratis akan menilai kelayakannya sebelum kontrak.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "Biaya Pasang PLTS Rumah di Jambi",
          href: "/artikel/biaya-pasang-plts-rumah-jambi",
          desc: "Rincian biaya bila Anda memilih membeli alih-alih menyewa",
        },
        {
          label: "Panel Surya untuk Bisnis & UMKM",
          href: "/artikel/plts-untuk-bisnis-dan-umkm",
          desc: "Strategi menekan biaya operasional usaha dengan PLTS",
        },
        {
          label: "PLTS Hybrid vs Off-Grid",
          href: "/artikel/plts-hybrid-vs-off-grid",
          desc: "Mengapa sistem sewa memakai konfigurasi hybrid",
        },
      ],
    },
  ],
  relatedSlugs: [
    "biaya-pasang-plts-rumah-jambi",
    "plts-untuk-bisnis-dan-umkm",
    "plts-hybrid-vs-off-grid",
  ],
};
