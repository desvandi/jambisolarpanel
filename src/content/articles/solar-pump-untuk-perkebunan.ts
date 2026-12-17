import type { Article } from "./types";

export const article: Article = {
  slug: "solar-pump-untuk-perkebunan",
  title: "Solar Pump untuk Perkebunan: Pompa Air Tanpa Biaya BBM",
  description:
    "Solar pump untuk perkebunan: cara kerja pompa air tenaga surya, pilihan kapasitas 1-3 HP, contoh perhitungan debit-head, dan kesalahan umumnya.",
  category: "Kebun & Perkebunan",
  date: "2026-09-23",
  // 2026-09-25: sweep konsistensi kapasitas studi kasus (audit ulang total) —
  // label tautan sawit 10 kWp → 10,4 kWp (selaras caseStudies.ts).
  // 2026-12-10: pendalaman — H2 baru (contoh perhitungan debit, kesalahan
  // umum); tabel simulasi kapasitas air harian; FAQ 6 Q&A; tautan baru
  // (net-metering-pln, cara-kerja-plts-panduan-pemula).
  // 2026-12-17: sinkron jumlah panel dengan tab BOM Spreadsheet —
  // 1 HP = 2 × 740 Wp, 1,5 HP = 3, 2 HP = 4, 3 HP = 6; simulasi debit
  // dihitung ulang mengikuti kapasitas baru.
  updated: "2026-12-17",
  readingMinutes: 9,
  keyTakeaways: [
    "Solar pump mengubah sinar matahari langsung menjadi daya pompa — tanpa BBM, tanpa tagihan, dan tanpa kabel PLN.",
    "Pompa bekerja paling keras pada jam terik — tepat saat penguapan dan kebutuhan air kebun paling tinggi; tangki penampung menggantikan fungsi baterai.",
    "Kapasitas dipilih dari dua angka: kebutuhan air harian (m³) dan total head (meter) — simulasi paket 3 HP menghasilkan ± 37-61 m³ air per hari.",
    "Paket 1-3 HP memakai pompa submersible bodi stainless steel dengan controller MPPT dan proteksi dry-run — garansi pompa 2 tahun.",
    "Perawatan sedikit tapi rutin: bersihkan panel, cek terminal dan proteksi, waspadai kanopi pohon yang membesar.",
  ],
  blocks: [
    {
      type: "p",
      text: "Air adalah nyawa perkebunan. Pembibitan sawit dan karet butuh penyiraman konsisten, pondok karyawan butuh air bersih, dan kolam ikan di dalam kebun butuh pasokan rutin. Masalahnya, titik air di kebun hampir selalu jauh dari jaringan listrik — dan selama ini pilihan realistisnya pompa berbahan bakar solar: BBM harus diangkut ke pedalaman, servis tidak pernah berhenti, dan tiap jam menyala adalah biaya berjalan. Solar pump membalik logistik itu: pompa air yang seluruh energinya berasal dari panel surya — tanpa biaya BBM sepeser pun setelah terpasang. Artikel ini membahas cara kerjanya, pemilihan kapasitas 1-3 HP, contoh perhitungan debit yang bisa Anda tiru, sampai kesalahan termahal saat memilih pompa.",
    },
    { type: "h2", text: "Cara Kerja Solar Pump" },
    {
      type: "p",
      text: "Solar pump adalah sistem pompa air yang digerakkan langsung oleh panel surya. Rantainya sederhana dan andal:",
    },
    {
      type: "ol",
      items: [
        "Panel surya menghasilkan daya DC sejak matahari pagi mulai terbit.",
        "Controller MPPT mengekstraksi daya maksimum dari panel dan menyalurkannya ke pompa submersible.",
        "Pompa mengangkat air dari sumur bor ke tangki, kolam, atau jaringan irigasi.",
        "Saat matahari terbenam pompa berhenti otomatis — air yang sudah tersimpan di penampung melanjutkan pasokan.",
      ],
    },
    {
      type: "p",
      text: "Karena pompa bekerja di siang hari, sebagian besar sistem solar pump tidak membutuhkan baterai sama sekali. Ini menekan biaya investasi sekaligus mengurangi komponen yang perlu dirawat — strategi penampungan air menggantikan fungsi penyimpanan listrik.",
    },
    { type: "h2", text: "Aplikasi Solar Pump di Perkebunan" },
    {
      type: "ul",
      items: [
        "Irigasi kebun sawit dan karet, terutama pembibitan dan tanaman muda yang butuh air stabil.",
        "Pasokan air bersih untuk pondok karyawan dan area TPH.",
        "Pengisian kolam ikan dan embung penampung air di dalam kebun.",
        "Air untuk campuran pupuk dan pestisida di area semai.",
        "Kebutuhan air peternakan yang berada satu kawasan dengan kebun.",
      ],
    },
    { type: "h2", text: "Pompa BBM vs Solar Pump" },
    {
      type: "table",
      caption: "Perbandingan pompa berbahan bakar dan solar pump untuk kebun",
      headers: ["Aspek", "Pompa BBM", "Solar Pump"],
      rows: [
        ["Biaya bahan bakar", "Terus-menerus, naik saat harga BBM naik", "Nol — energi dari matahari"],
        ["Logistik", "Angkutan BBM rutin ke titik pompa", "Tidak ada"],
        ["Perawatan", "Servis mesin, busi, dan filter berkala", "Minim — tanpa mesin pembakaran"],
        ["Kebisingan dan asap", "Ada, mengganggu area kerja", "Tidak ada"],
        ["Jam operasi paling kuat", "Tergantung BBM yang tersedia", "Jam terik — tepat saat penguapan dan kebutuhan air tertinggi"],
        ["Simpanan energi", "Tangki BBM yang menyusut", "Tangki air dan embung yang terisi setiap siang"],
      ],
    },
    {
      type: "p",
      text: "Perhatikan baris terakhirnya: pompa BBM menyimpan energi sebagai tangki bahan bakar yang menyusut, solar pump menyimpannya sebagai air di tangki dan embung. Karena air lebih murah disimpan daripada listrik, sistem tanpa baterai bukan sekadar penghematan — melainkan pilihan desain yang cerdas untuk kebun.",
    },
    { type: "h2", text: "Memilih Kapasitas: dari 1 sampai 3 HP" },
    {
      type: "p",
      text: "Kapasitas pompa ditentukan oleh dua parameter: debit air yang dibutuhkan per jam dan total head — ketinggian angkat ditambah kerugian gesekan pada pipa. Panduan praktis berdasarkan paket solar pump yang kami sediakan:",
    },
    {
      type: "table",
      caption: "Panduan kapasitas solar pump untuk perkebunan",
      headers: ["Kapasitas Pompa", "Panel Surya", "Debit Air", "Maks. Head", "Skala Pemakaian"],
      rows: [
        ["1 HP", "2 × 740 Wp", "1–2 m³/jam", "30 meter", "Rumah kebun, taman, kolam, lahan di bawah 1 hektar"],
        ["1,5 HP", "3 × 740 Wp", "2–4 m³/jam", "45 meter", "Irigasi kebun 1–2 hektar dan peternakan menengah"],
        ["2 HP", "4 × 740 Wp", "4–6 m³/jam", "60 meter", "Kebun sawit dan karet 2–4 hektar"],
        ["3 HP", "6 × 740 Wp", "6–10 m³/jam", "80 meter", "Perkebunan 5–10 hektar dan kebutuhan industrial ringan"],
      ],
    },
    {
      type: "p",
      text: "Semua paket memakai pompa submersible bodi stainless steel dengan controller MPPT dan proteksi dry-run — pompa berhenti otomatis saat sumber air habis sehingga motor tidak terbakar. Maksimum head pada tabel adalah batas angkat total; memaksakan pompa melebihi batasnya berujung debit yang mengecil jauh — sumur lebih dalam dari itu sebaiknya didiskusikan saat survei.",
    },
    { type: "h2", text: "Contoh Perhitungan: Dari Kebutuhan Air ke Pilihan Pompa" },
    {
      type: "p",
      text: "Kapasitas tidak dipilih dari luas lahan, melainkan dari dua angka: kebutuhan air harian (m³/hari) dan total head — kedalaman statis sumur plus ketinggian tangki plus kerugian gesekan pipa. Dengan parameter desain internal kami (1 kWp ≈ 3 kWh/hari), energi tiap paket bisa dihitung, lalu debit hariannya diperkirakan.",
    },
    {
      type: "p",
      text: "Contoh simulasi pembibitan 2 hektar yang butuh ± 20 m³ per hari: paket 3 HP membawa 6 × 740 Wp = 4,44 kWp → energi ± 13,3 kWh/hari. Pompa 3 HP menarik ± 2,2 kW, jadi jam operasi setara daya penuh ± 6 jam (13,3 ÷ 2,2); dengan debit 6-10 m³/jam hasilnya ± 37-61 m³ per hari — menutup kebutuhan 20 m³ dengan sisa besar. Di praktiknya MPPT menjalankan pompa lebih panjang di pagi dan sore, sehingga total air biasanya lebih tinggi dari hitungan konservatif ini.",
    },
    {
      type: "table",
      caption: "Simulasi kapasitas air harian per paket — parameter desain 1 kWp ± 3 kWh/hari (estimasi, bukan hasil pengukuran)",
      headers: ["Paket", "Panel", "Energi/Hari (simulasi)", "Jam Pompa Setara", "Perkiraan Air/Hari"],
      rows: [
        ["1 HP", "2 × 740 Wp (1,48 kWp)", "± 4,4 kWh", "± 5,9 jam", "± 6-12 m³"],
        ["1,5 HP", "3 × 740 Wp (2,22 kWp)", "± 6,7 kWh", "± 5,9 jam", "± 12-24 m³"],
        ["2 HP", "4 × 740 Wp (2,96 kWp)", "± 8,9 kWh", "± 5,9 jam", "± 24-36 m³"],
        ["3 HP", "6 × 740 Wp (4,44 kWp)", "± 13,3 kWh", "± 6,1 jam", "± 37-61 m³"],
      ],
    },
    {
      type: "note",
      title: "Label simulasi",
      text: "Angka pada tabel adalah simulasi konservatif dari parameter desain internal kami — bukan hasil pengukuran resmi. Debit aktual dipengaruhi kedalaman sumur, kondisi penyinaran, dan pemeliharaan panel. Survei sumur tetap menjadi dasar rekomendasi final.",
    },
    { type: "h2", text: "Tips Pemasangan Solar Pump di Kebun" },
    {
      type: "ol",
      items: [
        "Survei sumber air: kedalaman muka air sumur dan ketersediaan debitnya sepanjang tahun.",
        "Hitung total head dinamis: kedalaman angkat, jarak horizontal, ditambah kerugian gesekan pipa.",
        "Pasang panel di area terbuka yang bebas bayangan — ingat bahwa pohon kebun terus tumbuh, jadi cek ulang bayangan setiap tahun.",
        "Sediakan tangki atau embung penampung sebagai cadangan pasokan malam hari.",
        "Aktifkan proteksi dry-run dan pasang penutup panel berjaring bila lokasi rawan kotoran daun.",
      ],
    },
    {
      type: "note",
      title: "Mengapa tanpa baterai?",
      text: "Sebagian besar sistem solar pump dirancang day-only: pompa bekerja saat matahari terik dan mengisi penampung. Air yang tersimpan berfungsi seperti baterai — jauh lebih murah dan bertahan puluhan tahun tanpa penurunan kapasitas.",
    },
    { type: "h2", text: "Perawatan Solar Pump: Sedikit tapi Rutin" },
    {
      type: "p",
      text: "Karena tidak ada mesin pembakaran, daftar perawatan solar pump jauh lebih pendek daripada pompa BBM. Yang perlu dilakukan secara berkala:",
    },
    {
      type: "ul",
      items: [
        "Bersihkan permukaan panel dari debu, daun, dan noda — panel kotor menurunkan daya pompa secara langsung.",
        "Periksa sambungan kabel MC4 dan terminal controller dari korosi dan gigitan hewan.",
        "Uji fungsi proteksi dry-run setiap beberapa bulan agar pompa berhenti sebagaimana mestinya saat air habis.",
        "Cek posisi panel terhadap pohon di sekitarnya — kanopi yang membesar bisa menutup matahari secara perlahan tanpa disadari.",
      ],
    },
    {
      type: "p",
      text: "Pompa paket kami bergaransi 2 tahun dan pembersihan panel bisa digabung ke kunjungan perawatan PLTS lain di kebun agar biayanya efisien. Ditambah panel bergaransi performa 25 tahun, struktur biaya jangka panjangnya jauh berbeda dari pompa BBM yang servisnya tidak pernah berhenti.",
    },
    { type: "h2", text: "Kesalahan Umum yang Paling Mahal Saat Memilih Solar Pump" },
    {
      type: "p",
      text: "Lima kesalahan ini paling sering membuat pemilik kebun menyesal — semuanya bisa dicegah lewat hitungan sederhana di muka:",
    },
    {
      type: "ul",
      items: [
        "Mengejar HP besar tanpa menghitung total head — pompa besar pada sumur yang melampaui batas head justru menghasilkan debit kecil: dayanya habis untuk mengangkat, bukan mengalirkan.",
        "Memasang panel di lokasi yang tampak terbuka padahal tertutup bayangan kanopi — produksi turun pelan dan sering tidak disadari sampai tanaman menunjukkan gejala kekurangan air.",
        "Tidak membangun tangki atau embung penampung — kebutuhan malam lalu dipaksakan ke pompa yang seharusnya beristirahat; padahal penampungan adalah pengganti baterai.",
        "Mengabaikan perubahan muka air musim kemarau — tanpa proteksi dry-run, sumur yang menyusut bisa membakar motor pompa dalam hitungan jam.",
        "Mencampur peralatan murah tanpa controller MPPT — daya panel tidak diekstraksi optimal di pagi dan sore, sehingga debit harian jauh di bawah potensi sistem.",
      ],
    },
    {
      type: "cta",
      text: "Butuh pompa air untuk kebun tanpa biaya BBM? Kami membantu menghitung debit, head, dan konfigurasi panel sesuai kondisi sumur Anda.",
      href: "/solar-pump",
      label: "Layanan Solar Pump untuk Kebun",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal Solar Pump Perkebunan",
      items: [
        {
          q: "Apakah solar pump tetap bekerja saat mendung atau hujan?",
          a: "Ya, tetapi debit menurun mengikuti penyinaran. Controller MPPT tetap mengekstraksi daya pada cahaya rendah sehingga pompa berjalan pelan, bukan berhenti total; kebutuhan malam ditutup oleh air yang sudah tersimpan di tangki atau embung — itu alasan penampungan menjadi bagian penting dari desain.",
        },
        {
          q: "Kenapa solar pump tidak memakai baterai seperti PLTS rumah?",
          a: "Karena kebutuhan air dapat dijadwalkan siang dan disimpan sebagai air — menyimpan air jauh lebih murah daripada menyimpan listrik. Baterai baru masuk hitungan bila ada kebutuhan memompa malam yang benar-benar tak bisa dipindahkan ke siang.",
        },
        {
          q: "Berapa garansi solar pump-nya?",
          a: "Pompa paket kami bergaransi 2 tahun, panelnya bergaransi performa 25 tahun. Karena tidak ada mesin pembakaran, komponen yang paling butuh perhatian justru permukaan panel — cukup dibersihkan berkala.",
        },
        {
          q: "Sumur saya dalam — kapasitas mana yang cocok?",
          a: "Batas angkat per paket: 1 HP sampai 30 meter, 1,5 HP sampai 45 meter, 2 HP sampai 60 meter, 3 HP sampai 80 meter. Bila total head Anda melampauinya, survei dulu sebelum membeli — memaksakan pompa besar di sumur terlalu dalam hanya menghasilkan debit mengecewakan.",
        },
        {
          q: "Apakah solar pump cocok untuk pengisian kolam ikan?",
          a: "Sangat cocok. Pengisian rutin di siang hari berjalan seiring pola produksi panel — kolam dan embung terisi justru saat penguapan paling tinggi, dan cadangan tersimpan untuk malam.",
        },
        {
          q: "Bagaimana cara memperkirakan balik modal dibanding pompa BBM?",
          a: "Solar pump berhenti mengeluarkan biaya BBM dan servis sejak hari pertama — penghematannya seluruh pos tersebut yang tak lagi keluar. Besarannya beda tiap kebun tergantung jam operasi dan logistik BBM; survei gratis kami menghitungnya sebagai simulasi, bukan janji angka pasti.",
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
          desc: "Sistem off-grid untuk pompa air, CCTV, dan pondok kebun.",
        },
        {
          label: "PLTS untuk Kebun Sawit",
          href: "/artikel/plts-untuk-kebun-sawit",
          desc: "Listrik mandiri lengkap untuk kebun tanpa jangkauan PLN.",
        },
        {
          label: "Cara Menentukan Kapasitas PLTS",
          href: "/artikel/cara-menentukan-kapasitas-plts",
          desc: "Langkah menghitung kebutuhan sistem langkah demi langkah.",
        },
        {
          label: "Cara Kerja PLTS: Panduan Pemula",
          href: "/artikel/cara-kerja-plts-panduan-pemula",
          desc: "Dasar panel-inverter-baterai untuk memahami sistem solar pump.",
        },
        {
          label: "Net Metering PLN",
          href: "/artikel/net-metering-pln",
          desc: "Karena tak terhubung PLN, solar pump bebas aturan ekspor-impor listrik.",
        },
      ],
    },
  ],
  relatedSlugs: [
    "plts-untuk-kebun-sawit",
    "cara-menentukan-kapasitas-plts",
    "cara-menghitung-kebutuhan-baterai",
    "net-metering-pln",
    "cara-kerja-plts-panduan-pemula",
  ],
};
