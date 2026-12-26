import type { Article } from "./types";

export const article: Article = {
  slug: "plts-hybrid-vs-off-grid",
  title: "PLTS Hybrid vs Off-Grid: Perbedaan, Kelebihan, dan Mana yang Cocok",
  description:
    "Beda PLTS hybrid vs off-grid: cara kerja, perbandingan biaya, aturan baru Permen ESDM 2/2024, dan panduan memilih konfigurasi yang tepat untuk rumah atau kebun.",
  category: "Panduan Teknis",
  date: "2026-09-23",
  // 2026-09-25: sweep konsistensi kapasitas studi kasus (audit ulang total) —
  // villa 5 kWp → 5,2 kWp, sawit 10 kWp → 10,4 kWp pada narasi portofolio
  // dan label tautan studi kasus (selaras caseStudies.ts).
  // 2026-12-10: pendalaman konten — tambah bagian regulasi Permen ESDM 2/2024,
  // tabel studi mini kasus (villa vs kebun sawit), harga unit baterai Rp 18,7
  // juta, blok FAQ, dan tautan baru (net metering, sewa PLTS).
  updated: "2026-12-17",
  readingMinutes: 9,
  keyTakeaways: [
    "PLTS hybrid tetap terhubung ke PLN sebagai jaring pengaman; baterainya opsional dan sistem tetap menyala ketika listrik PLN padam — asalkan baterai terpasang.",
    "PLTS off-grid berdiri sendiri tanpa jaringan PLN; baterai wajib dan kapasitasnya harus menutup kebutuhan malam serta hari mendung berturut-turut.",
    "Baterai LiFePO4 4,8 kWh per unit (Rp 15,1 juta) adalah komponen yang paling membedakan biaya kedua sistem.",
    "Permen ESDM No. 2/2024 (berlaku 31 Januari 2024) menghapus kredit ekspor ke jaringan untuk pelanggan PLTS atap baru — desain hybrid kini berorientasi self-consumption dan baterai makin penting.",
    "Rumah di area dengan PLN stabil umumnya lebih ekonomis memakai hybrid; lokasi tanpa akses listrik — kebun, pompa, pos jaga — lebih cocok off-grid.",
  ],
  blocks: [
    {
      type: "p",
      text: "Saat merencanakan pemasangan PLTS, keputusan paling mendasar bukanlah merek panel atau kapasitas — melainkan konfigurasi sistem: hybrid atau off-grid. Pilihan ini menentukan komponen yang dipasang, besar biaya, dan bagaimana rumah atau usaha Anda menghadapi malam hari serta pemadaman. Kesalahan memilih konfigurasi jauh lebih mahal diperbaiki daripada salah memilih kapasitas — apalagi sejak awal 2024 aturan main PLTS atap di Indonesia ikut berubah. Artikel ini membedah perbedaan keduanya secara teknis, dampak regulasi terbaru, dan panduan memilih yang paling sesuai konteks lokasi Anda.",
    },
    { type: "h2", text: "Cara Kerja PLTS Hybrid" },
    {
      type: "p",
      text: "Sistem hybrid memasang panel surya dan inverter hybrid yang tetap terhubung dengan jaringan PLN. Alur energinya berjalan dalam tiga skenario:",
    },
    {
      type: "ol",
      items: [
        "Siang hari: panel memasok beban rumah secara langsung; kelebihan produksi mengisi baterai jika dipasang.",
        "Sore hingga malam: beban dialihkan ke baterai atau PLN, sesuai prioritas yang diatur di inverter.",
        "Saat PLN padam: inverter hybrid otomatis mengambil alih dari baterai, sehingga beban penting tetap menyala tanpa jeda.",
      ],
    },
    {
      type: "p",
      text: "Inverter hybrid satu fase tersedia di kelas 3,6, 6, 8, hingga 10 kW untuk kebutuhan rumah. Instalasi tiga fase — untuk usaha, workshop, atau gedung — memakai kelas 10, 15, atau 20 kW.",
    },
    { type: "h2", text: "Cara Kerja PLTS Off-Grid" },
    {
      type: "p",
      text: "Sistem off-grid tidak terhubung ke jaringan PLN sama sekali. Panel, baterai, dan inverter bekerja mandiri:",
    },
    {
      type: "ol",
      items: [
        "Siang hari: panel memasok beban sekaligus mengisi baterai.",
        "Malam hari: seluruh kebutuhan diambil dari baterai.",
        "Cuaca buruk berkepanjangan: sistem mengandalkan cadangan baterai, penjadwalan beban, atau genset cadangan.",
      ],
    },
    {
      type: "p",
      text: "Karena tidak ada jaringan pengaman, off-grid menuntut perhitungan yang jauh lebih ketat: panel harus menutup kebutuhan harian ditambah rugi-rugi pengisian, dan baterai harus cukup untuk melewati malam serta rangkaian hari mendung.",
    },
    { type: "h2", text: "Perbandingan Langsung: PLTS Hybrid vs Off-Grid" },
    {
      type: "table",
      caption: "Perbandingan PLTS hybrid dan off-grid",
      headers: ["Aspek", "PLTS Hybrid", "PLTS Off-Grid"],
      rows: [
        ["Sumber listrik", "Surya + PLN + baterai (opsional)", "Surya + baterai saja"],
        ["Baterai", "Opsional; bisa ditambah belakangan", "Wajib; kapasitas besar"],
        ["Saat PLN padam", "Beban penting tetap menyala dari baterai", "Tidak berdampak — memang tidak terhubung PLN"],
        ["Hari mendung panjang", "Otomatis tertutup oleh pasokan PLN", "Butuh genset atau penjadwalan beban"],
        ["Biaya di muka", "Lebih ringan karena baterai bisa ditunda", "Lebih besar karena panel dan baterai lebih banyak"],
        ["Tagihan bulanan", "Berlanjut, namun jauh berkurang", "Tidak ada sama sekali"],
        ["Paling cocok untuk", "Rumah dan usaha yang terjangkau PLN", "Kebun, pompa air, pos jaga, area tanpa jaringan"],
      ],
    },
    { type: "h2", text: "Kelebihan dan Keterbatasan Masing-masing" },
    { type: "h3", text: "PLTS Hybrid" },
    {
      type: "ul",
      items: [
        "Biaya awal fleksibel: baterai bisa ditunda atau ditambah bertahap per unit 4,8 kWh (Rp 15,1 juta per unit).",
        "Tidak pernah kehabisan listrik — PLN menjadi jaring pengaman saat produksi surya rendah.",
        "Efektif menekan tagihan karena beban siang hari disuplai langsung oleh surya.",
        "Keterbatasannya: membutuhkan akses jaringan PLN di lokasi, sehingga tidak berlaku untuk area terpencil.",
      ],
    },
    { type: "h3", text: "PLTS Off-Grid" },
    {
      type: "ul",
      items: [
        "Mandiri penuh: tanpa tagihan listrik dan tanpa dampak kenaikan tarif.",
        "Satu-satunya pilihan di lokasi yang belum terjangkau jaringan, atau bila biaya penyambungan listrik baru melampaui biaya sistem surya.",
        "Sangat efektif untuk beban terjadwal seperti pompa irigasi yang hanya beroperasi siang hari.",
        "Keterbatasannya: menuntut disiplin energi — beban harus disesuaikan dengan kapasitas yang tersedia, terutama saat mendung berhari-hari.",
      ],
    },
    { type: "h2", text: "Aturan Baru 2024: Pengaruhnya pada Pilihan Konfigurasi" },
    {
      type: "p",
      text: "Sejak 31 Januari 2024, aturan main PLTS atap di Indonesia berubah melalui Permen ESDM No. 2/2024. Skema ekspor-impor listrik yang dulu membuat kelebihan produksi surya diperhitungkan dalam tagihan dihapus untuk pelanggan PLTS atap baru — artinya energi berlebih yang dikirim ke jaringan tidak lagi memberi kredit tagihan. Pelanggan lama mendapat masa transisi grand-fathering selama 10 tahun, dan pengembangan PLTS atap kini berjalan dalam sistem kuota pengembangan.",
    },
    {
      type: "p",
      text: "Apa artinya bagi pilihan konfigurasi? Pada sistem hybrid baru, orientasi desain bergeser ke self-consumption: produksi surya dipakai sendiri di siang hari atau disimpan ke baterai — bukan diekspor ke jaringan. Praktisnya, baterai makin penting pada sistem hybrid, dan pola beban siang hari (toko, workshop, kantor) makin bernilai. Rincian regulasinya — termasuk mekanisme kuota dan masa transisi pelanggan lama — kami bahas di artikel Net Metering PLN.",
    },
    { type: "h2", text: "Studi Mini Kasus: Villa Jambi vs Kebun Sawit Riau" },
    {
      type: "p",
      text: "Dua proyek terdokumentasi di portofolio kami menggambarkan perbedaan kedua konfigurasi dengan sangat jelas — keduanya benar, karena keduanya menjawab konteks lokasi yang berbeda:",
    },
    {
      type: "table",
      caption: "Studi mini kasus — dua konfigurasi, dua konteks (angka produksi: estimasi desain, simulasi)",
      headers: ["Aspek", "Villa di Jambi (Hybrid)", "Kebun Sawit di Riau (Off-Grid)"],
      rows: [
        ["Kapasitas", "5,92 kWp (8 panel 740 Wp)", "11,84 kWp (16 panel 740 Wp)"],
        ["Akses jaringan PLN", "Tersambung", "Tidak terjangkau jaringan"],
        ["Estimasi produksi", "± 15,6 kWh/hari", "± 31,2 kWh/hari"],
        ["Baterai", "Terpasang — listrik malam dan backup padam", "Wajib — satu-satunya sumber di malam hari"],
        ["Kondisi sebelumnya", "Tagihan PLN ± Rp 4 juta/bulan", "Biaya genset ± Rp 12 juta/bulan"],
        ["Alasan konfigurasi", "Kenyamanan tamu + menekan tagihan", "Listrik mandiri menggantikan genset"],
      ],
    },
    {
      type: "p",
      text: "Villa memilih hybrid karena lokasinya tersambung PLN dan pengelola mengutamakan kenyamanan tamu — tagihannya dilaporkan turun dari Rp 4 juta menjadi sekitar Rp 500 ribu per bulan. Sebaliknya, kebun sawit memilih off-grid karena areal kerjanya jauh dari jangkauan jaringan — sebelumnya Rp 12 juta per bulan habis untuk BBM genset. Cerita lengkap keduanya tersedia di tautan studi kasus pada bagian akhir artikel.",
    },
    { type: "h2", text: "Mana yang Cocok untuk Anda?" },
    {
      type: "p",
      text: "Secara praktis, jawaban ditentukan oleh satu pertanyaan: apakah lokasi Anda terjangkau jaringan PLN dengan andal?",
    },
    {
      type: "ul",
      items: [
        "Pilih hybrid jika rumah atau usaha Anda berada di area dengan pasokan PLN stabil dan tujuan utamanya memangkas tagihan — sambil mendapat bonus ketahanan saat pemadaman.",
        "Pilih off-grid jika lokasi berada jauh dari jaringan: kebun sawit atau perkebunan, pompa air di ladang, pos keamanan, atau pondok kerja di kawasan terpencil.",
        "Belum yakin? Konfigurasi bisa dirancang per kasus — misalnya hybrid dengan kapasitas baterai besar untuk area yang terjangkau PLN namun sering padam.",
      ],
    },
    {
      type: "cta",
      text: "Rumah Anda terjangkau PLN dan ingin mulai menghemat tagihan? Kenali solusi PLTS untuk rumah tangga — dari kapasitas paket hingga opsi baterai yang bisa ditambah belakangan.",
      href: "/solar-home",
      label: "Solusi PLTS Rumah Tangga",
    },
    { type: "h2", text: "Peran Baterai: Komponen Pembeda Kedua Sistem" },
    {
      type: "p",
      text: "Pada sistem hybrid, baterai berfungsi memberi kenyamanan: menikmati listrik surya di malam hari dan tetap menyala ketika PLN padam. Pada sistem off-grid, baterai adalah jantung sistem — tanpa baterai, tidak ada listrik begitu matahari terbenam. Kebutuhan baterai off-grid dihitung dengan rumus: kebutuhan kWh malam × hari otonomi ÷ kedalaman pelepasan (DoD). Baterai LiFePO4 48V 100Ah menyimpan 4,8 kWh per unit dengan DoD 80–90%, sehingga kapasitas terpakainya sekitar 3,8–4,3 kWh per unit. Contoh: kebutuhan malam 5 kWh dengan satu hari otonomi membutuhkan 5 ÷ 0,8 ≈ 6,25 kWh — berarti memasang 2 unit (9,6 kWh terpasang) agar aman.",
    },
    {
      type: "p",
      text: "Harganya menjelaskan mengapa baterai menjadi faktor pembeda biaya terbesar: Rp 15,1 juta per unit 4,8 kWh. Sistem hybrid menahan fleksibilitas karena unit baterai bisa ditambah kapan pun; sistem off-grid harus membelinya sekaligus sejak awal — beserta panel lebih banyak untuk terus mengisi baterai di hari mendung.",
    },
    { type: "h2", text: "Kesimpulan" },
    {
      type: "p",
      text: "Hybrid dan off-grid bukan soal mana yang lebih baik, melainkan mana yang sesuai konteks lokasi dan pola konsumsi Anda. Hybrid unggul dalam fleksibilitas biaya dan kenyamanan — kian relevan sejak kelebihan produksi tidak lagi dikredit untuk pelanggan baru; off-grid unggul dalam kemandirian untuk area tanpa jaringan. Tentukan kondisi lapangan dan kebutuhan energi Anda lebih dulu — konfigurasi dan kapasitas tinggal menyesuaikan.",
    },
    {
      type: "cta",
      text: "Untuk kebun, perkebunan, atau usaha di lokasi terpencil, sistem off-grid dirancang khusus mengikuti profil beban dan kondisi lapangan Anda.",
      href: "/solar-commercial",
      label: "Solusi PLTS Komersial dan Industri",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal PLTS Hybrid vs Off-Grid",
      items: [
        {
          q: "Kalau PLN padam, apakah rumah dengan PLTS hybrid tetap menyala?",
          a: "Ya, bila baterai terpasang — inverter hybrid mengalihkan beban penting ke baterai secara otomatis dalam hitungan detik. Bila sistem hybrid dipasang tanpa baterai, produksi ikut terputus saat PLN padam demi keselamatan jaringan; karenanya pemilik rumah yang sering mengalami padam biasanya memilih menambah unit baterai 4,8 kWh.",
        },
        {
          q: "Apakah off-grid selalu lebih mahal dibanding hybrid?",
          a: "Untuk kebutuhan yang sama, umumnya ya — baterai wajib dan kapasitasnya besar (Rp 15,1 juta per unit 4,8 kWh), plus panel lebih banyak. Namun di lokasi tanpa jaringan PLN, pembanding yang adil bukan hybrid melainkan biaya penyambungan listrik baru atau biaya genset tahunan — dan di situ off-grid sering kali justru pilihan termasuk masuk akal.",
        },
        {
          q: "Apakah aturan net metering memengaruhi pilihan konfigurasi?",
          a: "Ya. Sejak 31 Januari 2024, Permen ESDM No. 2/2024 menghapus kredit ekspor-impor untuk pelanggan PLTS atap baru, sehingga kelebihan produksi sebaiknya dipakai sendiri atau disimpan ke baterai — rinciannya di artikel Net Metering PLN.",
        },
        {
          q: "Bisakah mulai hybrid tanpa baterai, lalu menjadi off-grid penuh?",
          a: "Menambah baterai mudah — sistem hybrid dirancang moduler dan unit 4,8 kWh bisa ditambah kapan pun. Namun menjadi off-grid penuh bukan sekadar menambah baterai: kebutuhan panel dan baterai harus diaudit ulang karena tanpa jaringan PLN, sistem harus menutup seluruh kebutuhan termasuk rangkaian hari mendung.",
        },
        {
          q: "Konfigurasi apa yang cocok untuk kebun atau pompa irigasi?",
          a: "Off-grid — terutama bila lokasi jauh dari jaringan. Beban terjadwal seperti pompa yang hanya beroperasi siang hari sangat cocok karena produksi surya dipakai langsung tanpa perlu baterai besar. Contoh nyatanya dibedah di studi kasus kebun sawit Riau 10,4 kWp off-grid.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "Studi Kasus: Villa Jambi 5,2 kWp Hybrid",
          href: "/studi-kasus/villa-jambi-5-kwp-hybrid",
          desc: "Contoh penerapan sistem hybrid untuk properti yang terjangkau PLN",
        },
        {
          label: "Studi Kasus: Kebun Sawit Riau 10,4 kWp Off-Grid",
          href: "/studi-kasus/kebun-sawit-riau-10-kwp-off-grid",
          desc: "Sistem mandiri untuk kebutuhan kebun tanpa jaringan PLN",
        },
        {
          label: "Net Metering PLN: Aturan Baru 2024",
          href: "/artikel/net-metering-pln",
          desc: "Rincian Permen ESDM No. 2/2024 dan dampaknya bagi pelanggan baru",
        },
        {
          label: "Sewa PLTS Jambi: Listrik Surya Tanpa Investasi Awal Besar",
          href: "/artikel/sewa-plts-jambi",
          desc: "Sistem sewa memakai konfigurasi hybrid lengkap dengan baterai",
        },
        {
          label: "Berapa kWp Panel Surya untuk Rumah?",
          href: "/artikel/berapa-kwp-panel-surya-untuk-rumah",
          desc: "Langkah menghitung kapasitas sebelum memilih konfigurasi",
        },
      ],
    },
  ],
  relatedSlugs: [
    "instalasi-panel-surya-atap-rumah-dokumentasi",
    "berapa-kwp-panel-surya-untuk-rumah",
    "harga-panel-surya-jambi-faktor-biaya",
    "cara-menghitung-kebutuhan-baterai",
    "net-metering-pln",
    "sewa-plts-jambi",
  ],
};
