import type { Article } from "./types";

export const article: Article = {
  slug: "pjuts-untuk-jalan-desa-dan-perkebunan",
  title: "PJUTS untuk Jalan Desa dan Perkebunan: Penerangan Tanpa Kabel PLN",
  description:
    "PJUTS untuk jalan desa dan kebun Jambi: panduan kapasitas 30–150W, checklist titik rawan, hitungan jumlah titik per km, pembiayaan APBDes, dan perawatannya.",
  category: "Energi Surya Jambi",
  date: "2026-09-23",
  // 2026-12-10: pendalaman — H2 baru (checklist titik rawan, perawatan,
  // kesalahan umum); tabel pemetaan lokasi → kapasitas; simulasi anggaran
  // per km; FAQ 6 Q&A; tautan baru net-metering-pln & plts-untuk-masjid.
  updated: "2026-12-10",
  readingMinutes: 9,
  keyTakeaways: [
    "PJUTS (Penerangan Jalan Umum Tenaga Surya) menyala otomatis saat gelap — tanpa jaringan PLN, tanpa kabel, tanpa meteran, dan tanpa tagihan bulanan.",
    "Satu tiang all-in-one memadatkan panel surya, baterai LiFePO4, dan lampu LED — pemasangan cepat tanpa penggalian kabel.",
    "Kapasitas dipilih dari lokasi: 30-40 W untuk gang dan pekarangan, 60-100 W untuk jalan desa dan titik rawan, 150 W untuk area publik luas.",
    "Jarak antar titik 20-40 meter — jalan 1 km memerlukan sekitar 25-50 titik (± 33 titik pada jarak 30 meter), dipasang bertahap dari titik paling rawan.",
    "Biaya operasional setelah terpasang nyaris nol dan setiap unit bergaransi 3 tahun — cocok untuk anggaran desa (APBDes) maupun anggaran perusahaan kebun.",
  ],
  blocks: [
    {
      type: "p",
      text: "Maghrib turun, dan jalan desa itu kembali gelap total. Warga yang pulang dari ladang, anak sekolah yang berangkat subuh, dan truk angkut TBS yang melintasi jalan kebun menanggung risiko yang sama: penerangan tidak ada — sementara menarik kabel PLN ke lokasi terpencil tidak masuk akal biayanya, dan menunggu jaringan bisa berarti bertahun-tahun. PJUTS — Penerangan Jalan Umum Tenaga Surya — memotong kedua hambatan itu: penerangan yang berdiri sendiri, tanpa kabel, tanpa meteran, tanpa tagihan bulanan. Artikel ini memandu memilih kapasitas 30-150 W, menempatkan titik di lokasi paling berisiko, menyusun pembiayaan bertahap, dan menghindari kesalahan pemasangan paling umum.",
    },
    { type: "h2", text: "Apa Itu PJUTS dan Bagaimana Cara Kerjanya" },
    {
      type: "p",
      text: "PJUTS adalah lampu penerangan jalan yang seluruh kebutuhan energinya berasal dari matahari. Desain all-in-one modern menyatukan tiga komponen — panel surya, baterai LiFePO4, dan lampu LED — dalam satu unit di ujung tiang. Siang hari panel mengisi baterai; saat senja sensor cahaya menyalakan lampu secara otomatis; menjelang fajar lampu kembali padam sendiri. Tidak ada saklar yang perlu ditekan dan tidak ada petugas yang perlu berkeliling.",
    },
    {
      type: "ul",
      items: [
        "Sensor cahaya: nyala otomatis saat gelap, padam otomatis saat terang.",
        "Remote monitoring pada kapasitas tertentu — status lampu dapat dipantau dari ponsel.",
        "Standar tahan air IP65/IP66, siap untuk curah hujan tropis Jambi.",
        "Garansi 3 tahun untuk ketenangan pengelola desa maupun kebun.",
      ],
    },
    { type: "h2", text: "Keunggulan Dibanding Lampu Jalan Berlistrik PLN" },
    {
      type: "p",
      text: "Cara konvensional memasang lampu jalan menuntut kabel tanah, tiang jaringan, dan meteran — biayanya melonjak di lokasi terpencil karena panjang penggalian dan tarikan kabel. PJUTS memotong semua kebutuhan itu:",
    },
    {
      type: "table",
      caption: "Perbandingan lampu jalan berlistrik PLN dan PJUTS",
      headers: ["Aspek", "Lampu Jalan PLN", "PJUTS"],
      rows: [
        ["Kebutuhan kabel dan galian", "Ya — makin jauh dari sumber, makin mahal", "Tidak ada"],
        ["Tagihan listrik bulanan", "Ada, rutin setiap bulan", "Tidak ada"],
        ["Pemasangan di area tanpa PLN", "Sangat mahal atau tidak memungkinkan", "Sangat memungkinkan"],
        ["Penambahan titik baru", "Perlu hitung ulang seluruh instalasi", "Tinggal tambah unit baru"],
        ["Perawatan", "Periksa kabel, jaringan, dan meteran", "Bersihkan panel dan cek berkala"],
      ],
    },
    {
      type: "p",
      text: "Yang paling relevan untuk desa: karena tidak ada meteran, PJUTS tidak menambah beban rutin anggaran setelah serah terima — biaya tahunan tinggal perawatan kecil seperti membersihkan panel. Ditambah tiap unit berdiri sendiri — rusaknya satu titik tidak memadamkan seluruh ruas, tidak seperti lampu berjaringan kabel.",
    },
    { type: "h2", text: "Kapasitas 30W sampai 150W: Mana yang Tepat?" },
    {
      type: "p",
      text: "Kapasitas lampu dipilih dari lebar jalan dan tingkat kebutuhan penerangan. Ringkasan spesifikasi paket PJUTS yang kami sediakan:",
    },
    {
      type: "table",
      caption: "Spesifikasi paket PJUTS per tingkatan kapasitas",
      headers: ["Paket", "Lampu LED", "Panel Surya", "Baterai LiFePO4", "Tiang", "Aplikasi"],
      rows: [
        ["PJUTS 30W", "30W", "50Wp", "20Ah", "4 meter", "Gang kecil, pekarangan, area terbatas"],
        ["PJUTS 40W", "40W", "80Wp", "30Ah", "5 meter", "Jalan kampung, perkebunan kecil"],
        ["PJUTS 60W", "60W", "120Wp", "50Ah", "6 meter", "Jalan desa, akses perkebunan"],
        ["PJUTS 80W", "80W", "150Wp", "60Ah", "7 meter", "Jalan utama desa, jalan kebun sawit"],
        ["PJUTS 100W", "100W", "200Wp", "80Ah", "8 meter", "Jalan kawasan industri dan perkebunan besar"],
        ["PJUTS 150W", "150W", "300Wp", "100Ah", "9 meter", "Jalan raya, lapangan, area publik luas"],
      ],
    },
    {
      type: "p",
      text: "Perhatikan: kapasitas panel dan baterai tiap tingkat dipasangkan lebih besar dari daya lampunya — margin agar baterai tetap terisi penuh meski hari tidak selalu cerah. Harga mulai ± Rp 4,5 juta per titik untuk 30W — termasuk tiang, baterai, instalasi, dan garansi 3 tahun — hingga ± Rp 18 juta untuk 150W dengan motion sensor. Semua unit sudah mencakup pemasangan sehingga desa atau kebun tidak perlu tukang tambahan.",
    },
    { type: "h2", text: "Checklist Titik Lampu: Mulai dari Lokasi Paling Rawan" },
    {
      type: "p",
      text: "Anggaran desa dan kebun hampir selalu terbatas, jadi urutan pemasangan menentukan manfaat per rupiah. Prinsipnya: prioritaskan titik paling berisiko, baru lengkapi sisa ruasnya — pemetaan berikut bisa dipakai langsung saat menyusun rencana:",
    },
    {
      type: "table",
      caption: "Pemetaan lokasi ke kapasitas PJUTS yang cocok",
      headers: ["Lokasi", "Kapasitas yang Cocok", "Pertimbangan Utama"],
      rows: [
        ["Gang sempit dan pekarangan", "30-40 W", "Tiang 4-5 meter memadai"],
        ["Jalan kampung dan jalan desa", "60-80 W", "Jarak antar titik 20-40 meter"],
        ["Tikungan, jembatan, pertemuan jalan", "60-100 W", "Penerangan lebih kuat dari ruas biasa"],
        ["Jalan angkut TBS dan jalan inspeksi", "60-80 W", "Fokus tikungan dan turunan"],
        ["Jalan utama desa dan kawasan industri kebun", "100-150 W", "Lebar jalan dan volume lalu lintas tinggi"],
        ["Lapangan dan area publik luas", "150 W", "Cakupan luas; tersedia opsi motion sensor"],
      ],
    },
    {
      type: "p",
      text: "Urutan yang paling umum dipakai desa: tahun pertama titik rawan (tikungan, jembatan, pertemuan jalan), tahun kedua ruas pemukiman padat, tahun ketiga sisa ruas. Tiap tahap anggaran menghasilkan penurunan risiko yang nyata bagi warga — bukan sekadar jumlah tiang bertambah.",
    },
    { type: "h2", text: "Berapa Unit yang Dibutuhkan untuk Satu Jalan?" },
    {
      type: "p",
      text: "Aturan praktisnya: jarak antar titik 20-40 meter menyesuaikan tinggi tiang, lebar jalan, dan titik rawan. Contoh: untuk jalan desa sepanjang 1 km dengan jarak antar titik 30 meter, dibutuhkan sekitar 33 titik lampu. Dalam praktiknya desa jarang memasang semuanya sekaligus — pola yang umum adalah bertahap per dusun atau per ruas jalan mengikuti ketersediaan anggaran tiap tahun, dimulai dari titik paling rawan: tikungan, jembatan, pertemuan jalan, dan area tanah kosong.",
    },
    {
      type: "p",
      text: "Sebagai simulasi kasar — bukan penawaran — memakai harga titik terendah katalog kami Rp 4,5 juta (kelas 30W), 33 titik setara sekitar Rp 148,5 juta; kelas 150W dengan motion sensor berada pada sekitar Rp 18 juta per titik. Dengan rentang selebar itu, peta prioritas titik — bukan sekadar panjang jalan — yang paling menentukan total anggaran.",
    },
    {
      type: "p",
      text: "Karena tiap unit PJUTS berdiri sendiri, penambahan tahun berikutnya tidak mengganggu unit yang sudah terpasang — tidak ada hitung ulang instalasi seperti pada lampu berjaringan kabel.",
    },
    { type: "h2", text: "PJUTS di Jalan Kebun: Penerangan untuk Jalan Angkut" },
    {
      type: "p",
      text: "Di dalam areal kebun, jalan angkut TBS dan jalan inspeksi biasanya gelap total setelah senja. Penerangan di titik-titik rawan — tikungan, jembatan, dan pertemuan jalan — mengurangi risiko kecelakaan truk angkut sekaligus memudahkan patroli keamanan malam. Karena tidak butuh kabel, PJUTS dapat dipasang persis di titik yang paling dibutuhkan, dipindah saat tata letak jalan berubah, dan ditambah bertahap mengikuti anggaran. Untuk perusahaan kebun, penerangan titik rawan juga menurunkan risiko kerusakan muatan dan jalan — anggaran keselamatan yang bekerja tiap malam tanpa biaya operasional berjalan.",
    },
    { type: "h2", text: "Pembiayaan: Dana Desa hingga Anggaran Perusahaan" },
    {
      type: "p",
      text: "Untuk desa, PJUTS umumnya dianggarkan melalui APBDes atau bantuan Dana Desa karena biaya operasionalnya nyaris nol setelah terpasang — tidak menambah beban rutin desa di tahun-tahun berikutnya. Untuk perusahaan kebun, PJUTS masuk kategori belanja sarana keselamatan dan fasilitas kerja. Proses pengadaannya sederhana: spesifikasi teknis sudah jelas per tingkatan watt, sehingga mudah dimasukkan ke dokumen pengadaan maupun tender.",
    },
    { type: "h2", text: "Kesalahan Umum Pemasangan PJUTS" },
    {
      type: "p",
      text: "PJUTS adalah teknologi sederhana, tetapi justru itu membuat kesalahan kecil lolos tanpa disadari — dan baru terasa setelah beberapa bulan:",
    },
    {
      type: "ul",
      items: [
        "Menempatkan tiang di bawah atau berdampingan pohon — baterai tidak terisi penuh dan dalam beberapa bulan kinerjanya anjlok pelan-pelan.",
        "Membeli unit tanpa cek kecocokan panel dan baterai terhadap lampu — baterai ber-Ah kecil memangkas jam nyala menjelang fajar, justru saat anak sekolah berangkat.",
        "Merentangkan jarak antar titik terlalu lebar demi hemat satu-dua unit — muncul kantong-kantong gelap persis di antara titik-titik rawan.",
        "Memasang seluruh ruas sekaligus tanpa prioritas — anggaran habis sebelum tikungan dan jembatan (titik paling berbahaya) kebagian penerangan.",
        "Melupakan perawatan panel setelah serah terima — debu dan daun menggerogoti performa pengisian secara pelan namun pasti.",
      ],
    },
    { type: "h2", text: "Perawatan dan Umur Pakai" },
    {
      type: "p",
      text: "Biaya operasional PJUTS setelah terpasang memang nyaris nol, tetapi nyaris bukan nol — dua hal kecil menentukan lampu tetap terang tahun demi tahun: kebersihan panel dan pemeriksaan berkala. Daftar perawatannya singkat:",
    },
    {
      type: "ul",
      items: [
        "Bersihkan permukaan panel dari debu dan daun — panel kotor memperlambat pengisian baterai secara langsung.",
        "Cek posisi panel terhadap kanopi pohon yang tumbuh — bayangan berpindah seiring musim, bukan diam di tempat.",
        "Periksa kondisi tiang dan bautnya setelah angin kencang atau badai.",
        "Pantau pola nyala: lampu yang redup sebelum fajar adalah sinyal baterai yang perlu diperiksa — masih dalam masa garansi 3 tahun bila terjadi lebih awal.",
      ],
    },
    {
      type: "p",
      text: "Garansi PJUTS kami 3 tahun per unit. Karena tiap unit berdiri sendiri, perbaikan satu titik tidak mengganggu titik lainnya — dan penggantian tidak menuntut penggalian kabel apa pun.",
    },
    {
      type: "note",
      title: "Tips penempatan titik lampu",
      text: "Jarak antar titik umumnya 20-40 meter menyesuaikan tinggi tiang dan lebar jalan. Pastikan lokasi tiang bebas bayangan pohon — bayangan tetap menghambat pengisian baterai walau matahari terlihat cukup terang.",
    },
    {
      type: "cta",
      text: "Menyusun rencana penerangan jalan desa atau jalan kebun? Kami membantu pemetaan titik, pemilihan kapasitas, hingga penyusunan dokumen pengadaan.",
      href: "/pjuts",
      label: "Layanan PJUTS Jambi",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal PJUTS",
      items: [
        {
          q: "Berapa lama PJUTS menyala setiap malam?",
          a: "Dirancang menerangi sepanjang malam — senja hingga menjelang fajar — dengan pengisian siang pada kondisi penyinaran normal. Pada hari sangat mendung pengisian menurun; karena itu penempatan bebas bayangan bukan formalitas, melainkan syarat baterai terisi penuh.",
        },
        {
          q: "Apakah ada tagihan listrik bulanan?",
          a: "Tidak ada. PJUTS tidak terhubung jaringan PLN, tidak memakai meteran, dan tidak punya kabel — biaya setelah pemasangan hanya perawatan ringan seperti membersihkan panel. Sekali belanja modal, tanpa beban rutin tahun berikutnya.",
        },
        {
          q: "Bagaimana bila satu unit bermasalah?",
          a: "Setiap unit berdiri sendiri — unit bermasalah tidak memadamkan titik lain di ruas yang sama, tidak seperti lampu berjaringan kabel. Per unitnya bergaransi 3 tahun, dan penggantian tidak menuntut penggalian kabel.",
        },
        {
          q: "Apakah tiang bisa dipindah bila tata letak jalan kebun berubah?",
          a: "Bisa — karena tidak ada kabel tanah, relokasi tiang jauh lebih murah dan cepat dari lampu berjaringan. Titik yang tak lagi relevan dapat dipindahkan ke tikungan atau jembatan baru yang butuh penerangan.",
        },
        {
          q: "Berapa banyak titik untuk jalan 1 kilometer?",
          a: "Dengan jarak antar titik 20-40 meter, jalan 1 km membutuhkan sekitar 25-50 titik — acuan 30 meter menghasilkan ± 33 titik. Desa tidak harus memasang semuanya sekaligus; pola bertahap per ruas dengan prioritas titik rawan adalah cara paling efisien memakai anggaran tahunan.",
        },
        {
          q: "Apakah unitnya tahan terhadap curah hujan tropis Jambi?",
          a: "Ya — unit kami berstandar tahan air IP65/IP66 untuk iklim tropis bercurah hujan tinggi. Yang lebih sering jadi masalah bukan air, melainkan bayangan: kanopi pohon menutup panel akan menggerogoti pengisian jauh sebelum hujan melakukannya.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "Potensi Energi Surya di Jambi",
          href: "/artikel/potensi-energi-surya-jambi",
          desc: "Mengapa letak geografis Jambi menguntungkan untuk tenaga surya.",
        },
        {
          label: "PLTS untuk Kebun Sawit",
          href: "/artikel/plts-untuk-kebun-sawit",
          desc: "Listrik mandiri untuk kebun tanpa jangkauan PLN.",
        },
        {
          label: "Layanan Tender & Pengadaan",
          href: "/tender-procurement",
          desc: "Dukungan dokumen teknis untuk pengadaan pemerintah dan perusahaan.",
        },
        {
          label: "Net Metering PLN",
          href: "/artikel/net-metering-pln",
          desc: "Sistem mandiri seperti PJUTS tidak terkena aturan ekspor-impor PLN.",
        },
        {
          label: "PLTS untuk Masjid",
          href: "/artikel/plts-untuk-masjid",
          desc: "Contoh fasilitas umum lain yang bebas tagihan bulanan.",
        },
      ],
    },
  ],
  relatedSlugs: [
    "potensi-energi-surya-jambi",
    "plts-untuk-kebun-sawit",
    "solar-pump-untuk-perkebunan",
    "net-metering-pln",
    "plts-untuk-masjid",
  ],
};
