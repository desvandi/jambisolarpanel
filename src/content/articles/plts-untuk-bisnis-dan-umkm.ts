import type { Article } from "./types";

export const article: Article = {
  slug: "plts-untuk-bisnis-dan-umkm",
  title: "Panel Surya untuk Bisnis & UMKM: Menekan Biaya Operasional",
  description:
    "PLTS untuk bisnis & UMKM: keuntungan beban siang hari, paket 7,15-20,8 kWp dan harganya, simulasi penghematan, serta opsi sewa tanpa modal besar.",
  category: "Biaya & Harga",
  date: "2026-12-10",
  readingMinutes: 9,
  keyTakeaways: [
    "Bisnis yang beroperasi di jam siang — toko, warung, bengkel, kantor — adalah pengguna PLTS paling ideal: produksi surya langsung dipakai beban, pemanfaatan energi bisa 70-90%.",
    "Paket khusus bisnis & UMKM tersedia di kapasitas 8,14 kWp (Rp 103,4 juta) dan 11,84 kWp (Rp 139,5 juta); kelas industri tiga fase dari 13,32 hingga 23,68 kWp.",
    "Simulasi internal kami menempatkan balik modal paket bisnis sekitar 8-9 tahun pada profil dominan siang — lebih cepat daripada rumah tangga karena pemanfaatan energinya lebih tinggi.",
    "Biaya per kWp makin turun di kapasitas besar, sehingga menambah kapasitas saat ekspansi lebih ekonomis daripada memasang dua sistem kecil terpisah.",
    "Bila arus kas terbatas, skema Sewa PLTS menyediakan sistem dengan baterai dan maintenance mulai Rp 3,25 juta per bulan untuk kelas 5 kWp.",
  ],
  blocks: [
    {
      type: "p",
      text: "Bagi usaha, listrik adalah biaya operasional yang tiap bulan pasti keluar — dan satu-satunya yang naik terus seiring pertumbuhan bisnis. Panel surya mengubah sebagian biaya variabel itu menjadi infrastruktur milik sendiri: sekali investasi, produksi listrik mengalir setiap hari kerja selama 25 tahun atau lebih. Khusus untuk bisnis dan UMKM, ada satu keunggulan yang jarang disadari pemilik usaha: jam operasional Anda bertepatan dengan jam matahari — dan itu membuat PLTS untuk bisnis jauh lebih efisien daripada untuk rumah.",
    },
    { type: "h2", text: "Kenapa Bisnis Lebih Untung dengan PLTS" },
    {
      type: "p",
      text: "Listrik surya diproduksi antara sekitar pukul 8 pagi hingga 4 sore — persis di jam buka toko, jam kerja kantor, jam produksi workshop, dan jam ramai warung makan. Ketika beban menyala bersamaan dengan produksi, energi surya langsung terpakai tanpa banyak tersimpan atau terbuang. Dalam model simulasi kami, profil dominan siang mencapai tingkat pemanfaatan energi 70-90% — bandingkan dengan rumah tangga yang orangnya bekerja di luar seharian dan pemakaiannya dominan malam (pemanfaatan bisa turun ke 50%).",
    },
    {
      type: "p",
      text: "Konsekuensinya sederhana: rupiah penghematan per kWp milik bisnis lebih besar, dan balik modalnya lebih cepat. Simulasi internal kami menempatkan balik modal paket bisnis 7,15-20,8 kWp sekitar 8-9 tahun pada profil dominan siang — dengan asumsi skenario kenaikan tarif 6% per tahun yang kami pakai secara konservatif di seluruh kalkulasi situs ini. Angka ini adalah simulasi, bukan janji; kecocokan sebenarnya bergantung pada profil beban spesifik usaha Anda, dan bisa diperiksa lewat kalkulator atau survei gratis.",
    },
    { type: "h2", text: "Pilihan Paket untuk Bisnis & UMKM" },
    {
      type: "p",
      text: "Katalog kami memisahkan paket bisnis (satu fase) dari kelas industri (tiga fase) karena bebannya berbeda karakter — mulai dari beban komersial ringan hingga motor produksi. Semua harga berikut sudah termasuk PPN 11%, panel 740 Wp, inverter hybrid, mounting, proteksi, instalasi, dan survei:",
    },
    {
      type: "table",
      caption: "Paket PLTS kelas bisnis & industri — estimasi produksi memakai parameter desain 1 kWp ± 3 kWh/hari",
      headers: ["Paket", "Kapasitas", "Panel 740 Wp", "Inverter", "Harga", "Estimasi Produksi/Hari"],
      rows: [
        ["Bisnis 1-fase", "8,14 kWp", "11 panel", "Hybrid 8 kW", "Rp 103,4 juta", "± 24,4 kWh"],
        ["Bisnis 1-fase", "11,84 kWp", "16 panel", "Hybrid 10 kW", "Rp 139,5 juta", "± 35,5 kWh"],
        ["Industri 3-fase", "13,32 kWp", "18 panel", "Hybrid 10 kW 3-fase", "Rp 164,8 juta", "± 40,0 kWh"],
        ["Industri 3-fase", "23,68 kWp", "32 panel", "Hybrid 20 kW 3-fase", "Rp 296,5 juta", "± 71,0 kWh"],
      ],
    },
    {
      type: "p",
      text: "Kapasitas mana yang tepat ditentukan bukan oleh luas bangunan, melainkan pemakaian kWh harian usaha Anda. Minimarket atau warung dengan pendingin dan lampu jalan biasanya berada di kisaran 15-25 kWh per hari — cocok dengan Paket 7,15 kWp. Restoran, kantor dua lantai dengan banyak AC, atau bengkel dengan mesin las umumnya 25-40 kWh per hari — wilayah Paket 10,4 kWp. Usaha dengan motor tiga fase atau cold storage masuk kelas industri tiga fase. Cara memilihnya sendiri dibahas di artikel Cara Menentukan Kapasitas PLTS.",
    },
    { type: "h2", text: "Simulasi: Warung Kopi dengan Tagihan Listrik Rp 1,2 Juta" },
    {
      type: "p",
      text: "Ambil contoh kedai kopi buka jam 8 pagi sampai 10 malam di Jambi dengan tagihan PLN sekitar Rp 1,2 juta per bulan (± 800 kWh). Paket 8,14 kWp memproduksi ± 24,4 kWh per hari atau ± 732 kWh per bulan. Dengan profil siang penuh (espresso machine, grinder, kulkas, AC, lampu menyala saat matahari bekerja) dan pemanfaatan 90%, energi surya yang benar-benar menggantikan pembelian PLN sekitar 660 kWh per bulan — penghematan ± Rp 950 ribu per bulan di tarif acuan Rp 1.444,7/kWh. Dalam 10 tahun operasional dengan asumsi skenario kenaikan tarif, akumulasinya menutup harga paket Rp 103,4 juta, dan sisa 15 tahun masa garansi performa panel menjadi margin murni. Ini simulasi dengan parameter desain internal — kedai dengan mesin yang hanya hidup di malam hari tentu berbeda hasilnya, dan itulah gunanya survei beban sebelum menentukan paket.",
    },
    {
      type: "note",
      title: "Jangan hanya lihat tagihan rupiah",
      text: "Tarif listrik usaha berbeda-beda golongannya (B-1, B-2, non-subsidi) — sebaiknya hitung dari kWh pada meteran, bukan sekadar rupiah. Data kWh 3 bulan terakhir dari meteran adalah bahan survei paling akurat untuk desain kapasitas.",
    },
    { type: "h2", text: "Opsi Tambahan yang Sering Dibutuhkan Usaha" },
    {
      type: "ul",
      items: [
        "Kanopi carport: parkir pelanggan berubah jadi lahan panel — sekaligus kenyamanan parkir bernaung.",
        "Smart monitoring: produksi real-time dilihat dari HP — penting bila pemilik tidak selalu di lokasi atau punya cabang lebih dari satu.",
        "Solar CCTV: kamera keamanan dipasok PLTS terpisah sehingga tetap merekam saat listrik utama padam.",
        "Baterai tambahan: unit LiFePO4 4,8 kWh (Rp 15,1 juta/unit) bila ada beban malam signifikan atau risiko pemadaman berkepanjangan.",
      ],
    },
    { type: "h2", text: "Bila Modal Terbatas: Sewa atau Bertahap" },
    {
      type: "p",
      text: "Tidak semua usaha siap mengeluarkan Rp 100 juta lebih di depan — dan tidak harus. Program Sewa PLTS menyediakan kelas bisnis mulai 5 kWp dengan biaya bulanan Rp 3,25 juta (paket sudah termasuk baterai dan maintenance, jadi tidak ada lagi biaya servis tersembunyi), atau skema dual-mode: sewa dulu, konversi jadi milik sendiri ketika arus kas memungkinkan. Alternatif lain: mulai dari paket 7,15 kWp untuk menutup 60-70% beban, lalu tambah kapasitas saat usaha tumbuh — struktur mounting dan inverter hybrid kelas 10 kW sudah menyiapkan ruang ekspansi itu.",
    },
    {
      type: "cta",
      text: "Punya data kWh 3 bulan terakhir dari meteran usaha Anda? Kirim lewat konsultasi gratis — tim insinyur kami hitung simulasi penghematan khusus untuk profil beban Anda, tanpa biaya dan tanpa kewajiban memesan.",
      href: "/solar-commercial",
      label: "Konsultasi PLTS Bisnis Gratis",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal PLTS untuk Usaha",
      items: [
        {
          q: "Apakah usaha saya boleh tetap terhubung PLN setelah pasang panel surya?",
          a: "Ya — sistem hybrid memakai PLN sebagai suplemen di luar jam produksi surya dan saat cuaca buruk. Sebagian besar usaha mempertahankan koneksi PLN; yang berubah hanya volume kWh yang dibeli dari PLN menjadi jauh lebih kecil.",
        },
        {
          q: "Apakah produksi turun saat mendung mengganggu operasional usaha?",
          a: "Produksi menurun saat mendung atau hujan — patokan umum 10-25% saat mendung, lebih besar saat hujan lebat — tetapi sistem hybrid otomatis menutup selisihnya dari PLN atau baterai, jadi beban usaha tetap menyala normal. Faktor cuaca ini sudah masuk dalam perhitungan desain kami lewat parameter efisiensi sistem 80%.",
        },
        {
          q: "Berapa lama instalasi di tempat usaha dan apakah harus tutup?",
          a: "Pemasangan fisik kelas bisnis umumnya 1-2 minggu dan dilakukan bertahap di area kerja sehingga usaha tidak perlu tutup. Proses total dari survei hingga sistem beroperasi biasanya 2-4 minggu, tergantung pengadaan material.",
        },
        {
          q: "Bagaimana dengan tagihan pajak dan penghapusan aset usaha?",
          a: "Perlakuan pajak atas aset dan penyusutannya sebaiknya dikonsultasikan dengan akuntan Anda, karena bergantung bentuk usaha dan kebijakan perpajakan yang berlaku. Dari sisi teknis, kami menyediakan dokumen penawaran dan faktur resmi PT yang dapat dipakai untuk pembukuan.",
        },
        {
          q: "Apakah bisa mulai dari kapasitas kecil dulu lalu ditambah?",
          a: "Bisa. Sistem dirancang modular — panel ditambah per unit, dan inverter hybrid kelas 8-10 kW sudah meng-cover penambahan kapasitas dari awal. Pendekatan bertahap menyebar investasi mengikuti pertumbuhan omzet; survei awal kami biasanya sudah merencanakan ruang ekspansi ini.",
        },
        {
          q: "Apakah PLTS cocok untuk usaha yang baru buka dan belum stabil bebannya?",
          a: "Untuk usaha baru yang belum punya data beban, skema Sewa PLTS lebih cocok: kapasitas bisa disesuaikan ulang saat profil pemakaian sudah terbentuk, tanpa aset yang over-capacity di awal. Setelah pola beban stabil, skema dual-mode memungkinkan konversi menjadi milik sendiri.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "Cara Menentukan Kapasitas PLTS",
          href: "/artikel/cara-menentukan-kapasitas-plts",
          desc: "Metode audit beban untuk memilih kapasitas yang pas",
        },
        {
          label: "Sewa PLTS Jambi",
          href: "/artikel/sewa-plts-jambi",
          desc: "Skema bulanan tanpa investasi awal untuk usaha",
        },
        {
          label: "Net Metering PLN untuk PLTS Atap",
          href: "/artikel/net-metering-pln",
          desc: "Aturan ekspor-impor listrik terkini dan dampaknya ke bisnis",
        },
      ],
    },
  ],
  relatedSlugs: [
    "cara-menentukan-kapasitas-plts",
    "sewa-plts-jambi",
    "net-metering-pln",
  ],
};
