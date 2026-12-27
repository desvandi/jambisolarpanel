import type { Article } from "./types";

/**
 * Artikel dokumentasi lapangan — PLTS Hybrid 2.960 Wp untuk usaha kuliner
 * NOMZ KITCHEN, Jl. Sri Rejeki, Kel. Sulanjana, Kec. Jambi Timur, Kota Jambi
 * (publikasi 27 Des 2026).
 *
 * ATURAN KEJUJURAN DATA (E-E-A-T):
 * - Semua foto adalah dokumentasi asli pekerjaan di lapangan (bukan ilustrasi
 *   stok) — foto lapangan berstempel kamera GPS TimePhoto 20–25 November 2026;
 *   tangkapan layar aplikasi monitoring diambil 27 Desember 2026 pukul 18:24.
 * - Data proyek (2.960 Wp; baterai 3 × 4,8 kWh; inverter Zamdon HFP63248
 *   6,3 kW; canopy mounting besi hollow galvanis 40 × 40 mm tebal 2 mm; kabel
 *   NYAF/NYA per jalur) bersumber dari laporan owner 27 Des 2026.
 * - Ejaan merek baterai mengikuti label perangkat yang terlihat pada foto
 *   dokumentasi: "MEGMEET" (laporan owner menulis "Megmet" — dinormalisasi
 *   agar konsisten dengan foto yang menyertai artikel ini).
 * - Data beban (kontinyu 800 Wh; peak harian 3.500 Wh maksimal 1 jam;
 *   terendah 400 Wh) adalah data perencanaan owner — ditulis apa adanya.
 * - Angka monitoring (6,26 kWh hari itu; 178,68 kWh bulan berjalan; total
 *   178,68 kWh; baterai 44%) adalah pembacaan aplikasi pada satu titik waktu
 *   — bukan proyeksi maupun klaim kinerja.
 * - Tidak ada klaim persentase penghematan listrik, jam operasi, biaya,
 *   ROI, maupun debit energi tertentu.
 * - Caption foto hanya menulis yang terlihat di foto.
 * - Foto TimePhoto_20261121_173025 (tampakan atap dari atas) dikecualikan
 *   dari artikel: motion blur parah — kualitas visual di bawah standar
 *   dokumentasi; file asli tetap tersimpan di arsip owner.
 */
export const article: Article = {
  slug: "instalasi-plts-hybrid-nomz-kitchen-kota-jambi",
  title: "Instalasi PLTS Hybrid 2.960 Wp di Kota Jambi",
  description:
    "Jambi Solar Panel memasang PLTS hybrid 2.960 Wp untuk usaha kuliner NOMZ KITCHEN di Kota Jambi: panel LONGi 740 Wp, baterai 14,4 kWh, inverter 6,3 kW.",
  category: "Energi Surya Jambi",
  date: "2026-12-27",
  readingMinutes: 7,
  ogImage: "/images/plts-hybrid-nomz-kitchen/og-instalasi-plts-hybrid-nomz-kitchen.jpg",
  keyTakeaways: [
    "Usaha kuliner NOMZ KITCHEN di Jl. Sri Rejeki, Kelurahan Sulanjana, Kecamatan Jambi Timur, Kota Jambi, kini didukung sistem PLTS hybrid — empat modul surya LONGi Bifacial 740 Wp terpasang seri dengan total kapasitas pembangkit 2.960 Wp.",
    "Penyimpanan energinya menggunakan tiga unit baterai Megmeet seri 48100 masing-masing 4,8 kWh — total kapasitas nominal 14,4 kWh — yang berkomunikasi dengan inverter melalui antarmuka RS485.",
    "Inverter hybrid Zamdon tipe HFP63248 berkapasitas 6,3 kW mengelola energi dari panel surya dan baterai dalam satu konfigurasi sistem.",
    "Modul dipasang dengan canopy mounting dari besi hollow galvanis 40 × 40 mm ketebalan 2 mm — struktur penyangga yang sekaligus memanfaatkan area bangunan.",
    "Sistem dirancang dari data beban perencanaan — kontinyu 800 Wh, puncak harian 3.500 Wh (maksimal 1 jam), terendah 400 Wh — dan seluruh tahapannya terdokumentasi foto asli di artikel ini.",
  ],
  blocks: [
    {
      type: "p",
      text: "Pemanfaatan energi surya semakin relevan untuk mendukung kebutuhan listrik berbagai sektor usaha, termasuk bisnis kuliner. Salah satu penerapannya adalah sistem Pembangkit Listrik Tenaga Surya (PLTS) hybrid yang digunakan untuk mendukung kebutuhan energi operasional NOMZ KITCHEN — usaha kuliner yang berlokasi di Jalan Sri Rejeki, Kelurahan Sulanjana, Kecamatan Jambi Timur, Kota Jambi. Sistem ini menggabungkan pembangkit listrik tenaga surya, penyimpanan energi baterai, dan inverter hybrid dalam satu konfigurasi untuk menyediakan alternatif sumber energi bagi kebutuhan operasional usaha. Artikel ini mendokumentasikan sistem yang terpasang dengan foto asli di lokasi — bukan ilustrasi stok.",
    },
    {
      type: "image",
      src: "/images/plts-hybrid-nomz-kitchen/nomz-kitchen-lokasi-hero.webp",
      alt: "Bangunan usaha NOMZ KITCHEN dengan panel surya pada struktur canopy di area atap",
      width: 900,
      height: 1200,
      caption:
        "Bangunan NOMZ KITCHEN di Jl. Sri Rejeki, Sulanjana, Kecamatan Jambi Timur, Kota Jambi — panel surya terpasang pada struktur canopy di area atap bangunan.",
    },
    { type: "h2", text: "Solusi Energi Surya untuk Kebutuhan Usaha Kuliner" },
    {
      type: "p",
      text: "Dalam kegiatan usaha kuliner, ketersediaan listrik menjadi bagian penting untuk menunjang berbagai aktivitas operasional. Peralatan dapur, perangkat pendukung usaha, dan kebutuhan listrik lainnya memerlukan sistem kelistrikan yang direncanakan sesuai karakteristik beban — bukan sekadar tersedia, tetapi tersedia pada jam-jam ketika usaha membutuhkannya.",
    },
    {
      type: "p",
      text: "Melalui penerapan PLTS hybrid, energi matahari dapat dimanfaatkan sebagai salah satu sumber pembangkitan listrik, sementara baterai berfungsi menyimpan energi untuk digunakan sesuai kebutuhan sistem. Untuk memenuhi kebutuhan tersebut, sistem di NOMZ KITCHEN menggunakan empat modul surya LONGi Bifacial berkapasitas masing-masing 740 Wp yang dikonfigurasikan secara seri. Kombinasi ini menghasilkan kapasitas pembangkit surya sebesar 2.960 Wp.",
    },
    { type: "h2", text: "Kombinasi Panel Surya, Baterai, dan Inverter Hybrid" },
    {
      type: "p",
      text: "Salah satu komponen utama sistem ini adalah inverter hybrid Zamdon tipe HFP63248 dengan kapasitas 6,3 kW. Inverter hybrid menjadi titik temu tiga sumber dan beban: energi dari panel surya, energi yang tersimpan di baterai, serta distribusi listrik ke peralatan usaha — dikelola dalam satu rangkaian sesuai konfigurasi sistem dan kondisi operasional.",
    },
    {
      type: "p",
      text: "Untuk penyimpanan energi, sistem menggunakan tiga unit baterai Megmeet seri 48100 dengan kapasitas masing-masing 4,8 kWh. Dengan demikian, kapasitas nominal penyimpanan energi secara keseluruhan mencapai 14,4 kWh. Sistem komunikasi baterai menggunakan antarmuka RS485 untuk mendukung komunikasi data antara baterai dan inverter, sesuai konfigurasi dan kompatibilitas perangkat. Kombinasi ketiga komponen tersebut menjadi bagian dari rancangan sistem energi yang mengintegrasikan pembangkitan tenaga surya dan penyimpanan energi listrik.",
    },
    {
      type: "image",
      src: "/images/plts-hybrid-nomz-kitchen/inverter-hybrid-zamdon-nomz.webp",
      alt: "Inverter hybrid Zamdon terpasang di dinding dengan kabinet baterai dan kotak distribusi",
      width: 900,
      height: 1200,
      caption:
        "Inverter hybrid Zamdon terpasang di dinding — kabinet baterai dan kotak distribusi berada satu area pada sisi kelistrikan bangunan.",
    },
    {
      type: "gallery",
      images: [
        {
          src: "/images/plts-hybrid-nomz-kitchen/baterai-megmet-nomz.webp",
          alt: "Unit baterai Megmeet seri 48100 tersusun di rak dengan kotak MCB distribusi di dinding",
          width: 900,
          height: 1200,
          caption:
            "Unit baterai Megmeet seri 48100 pada rak — sebagian rangkaian dari tiga unit yang terpasang di sistem.",
        },
        {
          src: "/images/plts-hybrid-nomz-kitchen/layar-inverter-plts-nomz.webp",
          alt: "Layar inverter hybrid menampilkan status sistem saat pengaturan parameter",
          width: 900,
          height: 1200,
          caption:
            "Layar inverter hybrid menampilkan status sistem — parameter dikonfigurasi saat commissioning di lokasi.",
        },
      ],
    },
    { type: "h2", text: "Canopy Mounting yang Terintegrasi dengan Area Bangunan" },
    {
      type: "p",
      text: "Untuk konstruksi penyangga panel surya, digunakan sistem canopy mounting berbahan besi hollow galvanis berukuran 40 × 40 mm dengan ketebalan 2 mm. Pemilihan konstruksi ini menjadi bagian dari perencanaan pemasangan panel surya agar modul dapat ditempatkan pada struktur penyangga yang sesuai dengan kebutuhan lokasi.",
    },
    {
      type: "image",
      src: "/images/plts-hybrid-nomz-kitchen/persiapan-material-nomz.webp",
      alt: "Persiapan material konstruksi canopy mounting di lokasi — besi hollow dan alat kerja",
      width: 675,
      height: 1200,
      caption:
        "Persiapan material konstruksi di lokasi — profil besi, alat pemotong, dan kemasan material penyangga sebelum perakitan canopy.",
    },
    {
      type: "p",
      text: "Selain mendukung pemasangan modul surya, penggunaan struktur canopy juga menjadi bagian dari pemanfaatan area bangunan untuk instalasi pembangkit energi terbarukan: ruang di bawah panel tetap dapat dipakai untuk aktivitas usaha, sementara atapnya menghasilkan listrik. Hasil akhirnya tampak seperti berikut — empat modul LONGi Bifacial berjajar pada rangka canopy di area bangunan.",
    },
    {
      type: "image",
      src: "/images/plts-hybrid-nomz-kitchen/canopy-panel-surya-nomz.webp",
      alt: "Empat panel surya LONGi Bifacial terpasang seri pada rangka canopy mounting di atap bangunan",
      width: 900,
      height: 1200,
      caption:
        "Empat modul surya LONGi Bifacial terpasang seri pada rangka canopy mounting — dilihat dari area atap bangunan.",
    },
    { type: "h2", text: "Sistem Kelistrikan dan Integrasi Komponen" },
    {
      type: "p",
      text: "Instalasi menggunakan beberapa jenis kabel yang disesuaikan dengan jalur kelistrikan masing-masing komponen. Kabel NYAF 4 mm² digunakan pada jalur panel surya, sedangkan kabel baterai menggunakan NYAF 25 mm². Untuk jalur input dan output AC digunakan kabel NYA 4 mm². Seluruh komponen tersebut menjadi bagian dari integrasi pembangkit, penyimpanan energi, dan distribusi listrik melalui inverter hybrid.",
    },
    {
      type: "p",
      text: "Perencanaan kabel dan instalasi kelistrikan perlu memperhatikan karakteristik arus, panjang jalur, metode pemasangan, serta spesifikasi perangkat yang digunakan — pada sistem ini pemilihan penampang kabel yang berbeda per jalur (4 mm² untuk PV dan AC, 25 mm² untuk baterai) mengikuti karakteristik arus masing-masing jalur.",
    },
    {
      type: "image",
      src: "/images/plts-hybrid-nomz-kitchen/panel-distribusi-pln-nomz.webp",
      alt: "Meteran, kotak proteksi, dan inverter hybrid tersusun pada dinding area kelistrikan",
      width: 675,
      height: 1200,
      caption:
        "Sisi kelistrikan bangunan: meteran, kotak proteksi, dan inverter hybrid tersusun pada satu dinding area kerja.",
    },
    { type: "h2", text: "Menyesuaikan Sistem dengan Karakteristik Beban" },
    {
      type: "p",
      text: "Setiap lokasi usaha mempunyai pola pemakaian listrik yang berbeda. Oleh karena itu, perencanaan sistem PLTS perlu mempertimbangkan kebutuhan energi dan karakteristik beban operasional. Pada proyek NOMZ KITCHEN, data kebutuhan beban yang disampaikan dalam perencanaan meliputi:",
    },
    {
      type: "ul",
      items: [
        "Beban operasional kontinyu: 800 Wh.",
        "Beban harian peak: 3.500 Wh, dengan durasi maksimal 1 jam.",
        "Beban terendah: 400 Wh.",
      ],
    },
    {
      type: "p",
      text: "Data tersebut menjadi dasar informasi dalam memahami karakteristik kebutuhan energi di lokasi. Melalui penerapan sistem hybrid, energi dari panel surya dan baterai dapat dikelola melalui inverter sesuai konfigurasi sistem dan kondisi operasional.",
    },
    { type: "h2", text: "Pantauan Operasional Sistem" },
    {
      type: "p",
      text: "Setelah sistem beroperasi, kinerjanya dapat dipantau melalui aplikasi monitoring. Pada tangkapan layar 27 Desember 2026 pukul 18:24, sistem dalam status Normal tanpa alarm aktif dengan baterai berada pada level 44%. Produksi PV hari itu tercatat 6,26 kWh; bulan berjalan 178,68 kWh; dan total tercatat 178,68 kWh. Angka-angka ini adalah pembacaan aplikasi pada satu titik waktu — bukan proyeksi kinerja.",
    },
    {
      type: "image",
      src: "/images/plts-hybrid-nomz-kitchen/monitoring-plts-nomz.webp",
      alt: "Aplikasi monitoring PLTS NOMZ KITCHEN menampilkan status Normal, baterai 44%, dan statistik produksi PV",
      width: 527,
      height: 1200,
      caption:
        "Tangkapan layar aplikasi monitoring PLTS NOMZ KITCHEN, 27 Desember 2026 pukul 18:24 — status Normal, tanpa alarm, baterai 44%.",
    },
    { type: "h2", text: "Spesifikasi Teknis Lengkap" },
    {
      type: "p",
      text: "Berikut spesifikasi lengkap sistem PLTS hybrid yang terpasang di proyek ini — disusun sebagai acuan bagi Anda yang ingin mengetahui komponen apa saja yang membentuk sistem serupa untuk kebutuhan usaha.",
    },
    {
      type: "table",
      caption: "Pembangkit dan penyimpanan energi",
      headers: ["Komponen", "Spesifikasi"],
      rows: [
        ["Modul surya", "LONGi 740 Wp Bifacial"],
        ["Jumlah modul", "4 lembar"],
        ["Konfigurasi panel", "Seri"],
        ["Total kapasitas PV", "2.960 Wp"],
        ["Baterai", "Megmeet seri 48100"],
        ["Kapasitas baterai", "4,8 kWh/unit"],
        ["Jumlah baterai", "3 unit"],
        ["Total kapasitas baterai nominal", "14,4 kWh"],
        ["Komunikasi baterai", "RS485"],
      ],
    },
    {
      type: "table",
      caption: "Inverter, mounting, dan kelistrikan",
      headers: ["Komponen", "Spesifikasi"],
      rows: [
        ["Inverter", "Zamdon HFP63248"],
        ["Kapasitas inverter", "6,3 kW"],
        ["Mounting", "Canopy mounting"],
        ["Material mounting", "Besi hollow galvanis"],
        ["Ukuran hollow", "40 × 40 mm"],
        ["Ketebalan hollow", "2 mm"],
        ["Kabel PV", "NYAF 4 mm²"],
        ["Kabel baterai", "NYAF 25 mm²"],
        ["Kabel input dan output AC", "NYA 4 mm²"],
      ],
    },
    {
      type: "note",
      title: "Catatan dokumentasi",
      text: "Data proyek (kapasitas 2.960 Wp; baterai 3 × 4,8 kWh; inverter Zamdon HFP63248 6,3 kW; besi hollow galvanis 40 × 40 mm tebal 2 mm; jenis kabel per jalur) bersumber dari laporan pemilik proyek, 27 Desember 2026. Foto pada artikel ini adalah dokumentasi lapangan asli — berstempel kamera GPS 20–25 November 2026, ditambah tangkapan layar aplikasi monitoring 27 Desember 2026. Tiga hal perlu dibaca apa adanya: data beban (kontinyu 800 Wh, peak harian 3.500 Wh maksimal 1 jam, terendah 400 Wh) adalah data perencanaan pemilik proyek; angka monitoring (6,26 kWh hari itu, 178,68 kWh bulan berjalan dan total, baterai 44%) adalah pembacaan aplikasi pada 27 Desember 2026 pukul 18:24; dan artikel ini tidak mengklaim persentase penghematan listrik, jam operasi, maupun biaya tertentu karena angka-angka tersebut membutuhkan pengukuran tersendiri. Ejaan merek baterai mengikuti label perangkat yang terlihat pada foto (MEGMEET).",
    },
    { type: "h2", text: "Mendukung Pemanfaatan Energi Terbarukan untuk Bisnis" },
    {
      type: "p",
      text: "Penerapan PLTS hybrid di NOMZ KITCHEN merupakan salah satu contoh pemanfaatan teknologi energi surya pada sektor usaha. Teknologi ini tidak hanya dapat diterapkan untuk kebutuhan rumah tangga, tetapi juga berpotensi dimanfaatkan pada bangunan komersial, restoran, kafe, tempat usaha, dan berbagai fasilitas yang memiliki kebutuhan listrik.",
    },
    {
      type: "p",
      text: "Bagi pemilik usaha, langkah awalnya bukan membeli panel — melainkan memahami profil beban: peralatan apa saja yang berjalan, berapa lama, dan pada jam berapa puncaknya. Dari sanalah kapasitas pembangkit, penyimpanan, dan inverter ditentukan, seperti proses perencanaan yang dilakukan pada proyek ini.",
    },
    {
      type: "p",
      text: "Jambi Solar Panel terus berupaya menghadirkan solusi energi surya yang disesuaikan dengan kondisi lokasi, kebutuhan beban, dan karakteristik operasional setiap pelanggan.",
    },
    { type: "h2", text: "Identitas Proyek" },
    {
      type: "table",
      caption: "Identitas proyek PLTS hybrid NOMZ KITCHEN",
      headers: ["Parameter", "Data"],
      rows: [
        ["Nama lokasi", "NOMZ KITCHEN"],
        ["End user", "Wie Lie Mui"],
        ["Alamat", "Jl. Sri Rejeki, Sulanjana, Kecamatan Jambi Timur, Kota Jambi, Jambi 36123"],
        ["Sistem", "Pembangkit Listrik Tenaga Surya Hybrid (PLTS Hybrid)"],
        ["Kapasitas panel surya", "2.960 Wp"],
        ["Kapasitas penyimpanan baterai nominal", "14,4 kWh"],
        ["Kapasitas inverter", "6,3 kW"],
        ["Penyedia solusi", "Jambi Solar Panel — PT Jaya Mandiri Smart Energy"],
      ],
    },
    {
      type: "h2",
      text: "Jambi Solar Panel — Mitra PLTS untuk Usaha di Jambi",
    },
    {
      type: "p",
      text: "Jambi Solar Panel merupakan bagian dari PT Jaya Mandiri Smart Energy yang bergerak di bidang pengadaan, instalasi, dan pemeliharaan sistem Pembangkit Listrik Tenaga Surya. Kami melayani berbagai kebutuhan PLTS, mulai dari rumah tangga, bisnis, industri, hingga sistem pompa air tenaga surya untuk sektor pertanian dan perkebunan.",
    },
    {
      type: "p",
      text: "Setiap proyek direncanakan dengan mempertimbangkan kebutuhan energi, karakteristik beban, kondisi lokasi, serta spesifikasi perangkat yang digunakan — seperti proses perencanaan pada proyek NOMZ KITCHEN ini. Ingin menerapkan sistem tenaga surya untuk tempat usaha Anda? Hubungi Jambi Solar Panel untuk konsultasi dan perencanaan sistem PLTS sesuai kebutuhan. SMART ENERGY, BETTER FUTURE.",
    },
    {
      type: "cta",
      text: "Butuh sistem PLTS hybrid untuk restoran, kafe, atau tempat usaha Anda? Tim kami mensurvei lokasi, menghitung karakteristik beban, dan merancang sistemnya — seperti dokumentasi di artikel ini. Konsultasi gratis lewat kontak resmi Jambi Solar Panel (WhatsApp 0813-2819-0707).",
      href: "/solar-commercial",
      label: "Konsultasi PLTS untuk Usaha",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal PLTS Hybrid untuk Usaha",
      items: [
        {
          q: "Berapa kapasitas PLTS hybrid yang terpasang di NOMZ KITCHEN?",
          a: "Sistem yang terdokumentasi di artikel ini berkapasitas pembangkit 2.960 Wp (empat modul LONGi Bifacial 740 Wp terpasang seri), penyimpanan baterai nominal 14,4 kWh (tiga unit Megmeet 48100 masing-masing 4,8 kWh), dan inverter hybrid Zamdon HFP63248 6,3 kW. Kapasitas untuk lokasi lain ditentukan lewat survei beban — tidak semua usaha membutuhkan konfigurasi yang sama.",
        },
        {
          q: "Apakah PLTS hybrid cocok untuk usaha kuliner seperti restoran atau kafe?",
          a: "Bisa. Kuncinya ada pada karakteristik beban: peralatan dapur punya jam sibuk dan beban puncak yang khas, seperti data perencanaan pada proyek ini — beban kontinyu 800 Wh, puncak harian 3.500 Wh dengan durasi maksimal 1 jam, dan beban terendah 400 Wh. Sistem hybrid mengelola energi dari panel surya dan baterai melalui inverter sesuai kondisi operasional. Untuk lokasi Anda, mulailah dari survei beban — caranya dibahas di artikel cara menentukan kapasitas PLTS.",
        },
        {
          q: "Apa itu canopy mounting dan apa keunggulannya?",
          a: "Canopy mounting adalah penempatan panel surya pada struktur penyangga yang sekaligus berfungsi sebagai kanopi. Keunggulannya: ruang di bawah panel tetap dapat dipakai untuk aktivitas usaha, sementara strukturnya menjadi tempat berdirinya pembangkit. Pada proyek ini rangkanya dibuat dari besi hollow galvanis 40 × 40 mm dengan ketebalan 2 mm — seperti terlihat pada dokumentasi di artikel.",
        },
        {
          q: "Berapa biaya pemasangan PLTS hybrid seperti ini?",
          a: "Tidak ada angka tunggal — kapasitas panel, jumlah baterai, struktur mounting, dan kondisi lokasi menentukan biayanya. Artikel ini sengaja tidak mencantumkan estimasi biaya agar tidak menyesatkan. Untuk angka yang sesuai kebutuhan Anda, hubungi tim Jambi Solar Panel untuk survei lokasi dan perhitungan kebutuhan.",
        },
      ],
    },
    {
      type: "links",
      intro: "Layanan dan bacaan terkait:",
      items: [
        {
          label: "Layanan PLTS untuk Bisnis",
          href: "/solar-commercial",
          desc: "Sistem PLTS untuk kantor, ruko, dan tempat usaha",
        },
        {
          label: "PLTS untuk Bisnis dan UMKM",
          href: "/artikel/plts-untuk-bisnis-dan-umkm",
          desc: "Pertimbangan sistem PLTS untuk usaha kecil dan menengah",
        },
        {
          label: "Cara Menghitung Kebutuhan Baterai",
          href: "/artikel/cara-menghitung-kebutuhan-baterai",
          desc: "Menentukan kapasitas penyimpanan dari profil beban",
        },
        {
          label: "Dokumentasi: PLTS Camp Pemanen Sawit",
          href: "/artikel/instalasi-plts-2200-wp-camp-pemanen-sawit-muara-sabak",
          desc: "PLTS hybrid dengan baterai untuk lokasi kebun",
        },
      ],
    },
  ],
  relatedSlugs: [
    "plts-untuk-bisnis-dan-umkm",
    "cara-menghitung-kebutuhan-baterai",
    "instalasi-plts-2200-wp-camp-pemanen-sawit-muara-sabak",
    "instalasi-pompa-air-tenaga-surya-tebo-ulu",
  ],
};
