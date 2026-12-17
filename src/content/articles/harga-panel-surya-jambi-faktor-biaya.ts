import type { Article } from "./types";

export const article: Article = {
  slug: "harga-panel-surya-jambi-faktor-biaya",
  title: "Harga Panel Surya di Jambi: Faktor-Faktor yang Mempengaruhi Biaya",
  description:
    "Harga panel surya di Jambi ditentukan kapasitas kWp, konfigurasi, kualitas komponen, atap, dan PPN — plus daftar harga paket terpasang dan cara membacanya.",
  category: "Biaya & Harga",
  date: "2026-09-23",
  // 2026-12-10: pendalaman konten — tambah tabel daftar harga paket terpasang,
  // bagian kesalahan umum membandingkan harga, blok FAQ, tautan baru
  // (sewa PLTS, panduan pemula), pembaruan acuan tarif Rp 1.444,7/kWh.
  updated: "2026-12-17",
  readingMinutes: 10,
  keyTakeaways: [
    "Harga PLTS ditentukan oleh kapasitas (kWp), konfigurasi hybrid atau off-grid, kualitas komponen dan garansi, kondisi atap, serta PPN 11% — bukan sekadar merek panel.",
    "Paket terpasang di Jambi berkisar Rp 30,3 juta (1,48 kWp, 2 panel) hingga Rp 296,5 juta (23,68 kWp, 32 panel) — sudah termasuk PPN, survei, instalasi, dan commissioning.",
    "Harga per kWp turun seiring kapasitas — dari sekitar Rp 24 juta/kWp pada paket 1,3 kWp menjadi Rp 13–15 juta/kWp pada paket besar.",
    "Baterai LiFePO4 4,8 kWh per unit (Rp 15,1 juta) adalah penentu biaya terbesar kedua setelah panel; pada sistem hybrid sifatnya opsional dan bisa ditambah belakangan.",
    "Simulasi internal: balik modal rumah 2,6–5,2 kWp ± 9–11 tahun (profil campuran + baterai); bisnis 7,15–20,8 kWp ± 8–9 tahun (profil siang) — panel bergaransi performa 25 tahun.",
  ],
  blocks: [
    {
      type: "p",
      text: "Mencari harga panel surya di Jambi sering kali berujung pada kebingungan: satu vendor menyebut angka puluhan juta, vendor lain menyebut ratusan juta — padahal kapasitasnya tampak sama. Hal ini wajar, karena harga sebuah sistem PLTS (Pembangkit Listrik Tenaga Surya) tidak ditentukan oleh panel semata. Yang Anda bayar adalah satu sistem utuh — panel, inverter, baterai bila dipasang, mounting, proteksi, jasa instalasi, hingga PPN. Artikel ini membahas lima faktor pembentuk angka akhir — ditutup daftar harga paket terpasang sebagai acuan konkret — agar Anda bisa membaca penawaran dengan lebih kritis sebelum menandatangani kontrak.",
    },
    { type: "h2", text: "Komponen yang Membentuk Harga Sistem PLTS" },
    {
      type: "p",
      text: "Sebelum masuk ke faktor-faktor, penting memahami bahwa yang Anda beli adalah satu sistem utuh, bukan sekadar tumpukan panel. Tabel berikut merinci komponen standar sebuah PLTS hybrid dan bagaimana masing-masing memengaruhi biaya.",
    },
    {
      type: "table",
      caption: "Komponen sistem PLTS dan pengaruhnya terhadap biaya",
      headers: ["Komponen", "Fungsi", "Pengaruh terhadap Harga"],
      rows: [
        [
          "Panel surya 650 Wp",
          "Mengubah sinar matahari menjadi listrik DC",
          "Jumlah unit mengikuti target kWp — penentu biaya terbesar pertama",
        ],
        [
          "Inverter hybrid",
          "Mengubah DC menjadi AC dan mengatur aliran daya dari PLN, surya, serta baterai",
          "Kapasitas 3,6–10 kW (1 fase) atau 10–20 kW (3 fase) menyesuaikan beban puncak",
        ],
        [
          "Baterai LiFePO4",
          "Menyimpan energi untuk malam hari dan backup saat listrik padam",
          "Penentu biaya terbesar kedua; opsional pada sistem hybrid, ditambah per unit 4,8 kWh",
        ],
        [
          "Struktur mounting",
          "Merangkai panel pada atap, carport, atau struktur tanah",
          "Bergantung pada tipe atap, jumlah panel, dan kebutuhan carport",
        ],
        [
          "Kabel, konektor, dan proteksi",
          "Menyalurkan daya serta melindungi sistem (MCB DC, SPD, grounding)",
          "Naik seiring jumlah string dan panjang jalur kabel",
        ],
        [
          "Survei, instalasi, dan commissioning",
          "Memastikan desain tepat, pemasangan aman, dan sistem teruji",
          "Biaya sekali di awal; menentukan performa 25 tahun ke depan",
        ],
      ],
    },
    { type: "h2", text: "Faktor 1: Kapasitas Sistem (kWp) — Penentu Utama Harga" },
    {
      type: "p",
      text: "Kapasitas PLTS dinyatakan dalam kWp (kilowatt-peak). Acuan desain kami untuk Jambi memakai Peak Sun Hours (PSH) 3,75 jam per hari dan efisiensi sistem sekitar 80%, sehingga 1 kWp menghasilkan kira-kira 3 kWh listrik per hari. Artinya, rumah yang memakai 6 kWh per hari membutuhkan sekitar 2 kWp — dengan panel 650 Wp per unit, itu setara 4 panel, atau paket 2,6 kWp.",
    },
    {
      type: "p",
      text: "Karena jumlah panel, kabel, dan luas mounting naik linear terhadap kWp, kapasitas adalah faktor biaya paling dominan. Namun perhitungannya tidak murni linear: ada biaya yang relatif tetap seperti survei, desain, panel proteksi, dan mobilisasi tim, sehingga paket kecil memiliki harga per kWp yang sedikit lebih tinggi daripada paket besar — terlihat jelas pada daftar harga di bawah.",
    },
    { type: "h2", text: "Faktor 2: Konfigurasi Sistem — Hybrid atau Off-Grid" },
    {
      type: "p",
      text: "Sistem hybrid tetap terhubung dengan jaringan PLN: siang hari beban disuplai surya, kelebihannya mengisi baterai, dan malam hari rumah beralih ke baterai atau PLN. Pada konfigurasi ini baterai bersifat opsional — Anda bisa memasang PLTS tanpa baterai lebih dulu, lalu menambahkannya ketika anggaran tersedia. Sebaliknya, sistem off-grid berdiri sendiri tanpa jaringan PLN sehingga baterai wajib dan kapasitasnya besar. Inilah alasan off-grid hampir selalu lebih mahal untuk kebutuhan yang sama, sekaligus menjadi satu-satunya pilihan di lokasi yang belum terjangkau jaringan listrik.",
    },
    { type: "h2", text: "Faktor 3: Kualitas Komponen dan Panjang Garansi" },
    {
      type: "p",
      text: "Dua penawaran dengan kapasitas sama bisa berbeda harga karena kualitas komponen di dalamnya. Panel kelas baik datang dengan garansi performa hingga 25 tahun, yang berarti output dijamin tetap di atas ambang tertentu sepanjang masa pakai. Inverter hybrid berkualitas digaransi 5–10 tahun, baterai LiFePO4 5–10 tahun, dan pengerjaan instalasi profesional digaransi sekitar 2 tahun. Komponen murah tanpa garansi jelas menurunkan harga di muka — tetapi biaya penggantian inverter atau penurunan produksi panel di tahun-tahun awal bisa membuat total biaya kepemilikan justru lebih tinggi.",
    },
    {
      type: "p",
      text: "Saat membandingkan penawaran, pastikan Anda mengetahui hal-hal berikut:",
    },
    {
      type: "ul",
      items: [
        "Daya per panel: sistem dengan panel 650 Wp membutuhkan lebih sedikit unit, kabel, dan titik mounting dibandingkan panel 300–400 Wp.",
        "Jenis inverter: inverter hybrid memungkinkan integrasi baterai dan PLN; inverter on-grid biasa tidak punya kemampuan ini.",
        "Lengkapan proteksi: MCB DC, SPD, dan grounding bukan opsional, melainkan standar keselamatan instalasi.",
        "Garansi tertulis: garansi performa panel, garansi produk inverter dan baterai, serta garansi pekerjaan instalasi.",
      ],
    },
    { type: "h2", text: "Faktor 4: Kondisi Atap dan Lokasi Pemasangan di Jambi" },
    {
      type: "p",
      text: "Kondisi lapangan di Jambi sangat beragam — dari perumahan modern di Kota Jambi hingga rumah dan kebun di Muaro Jambi, Batanghari, atau Sarolangun. Beberapa hal yang memengaruhi biaya instalasi:",
    },
    {
      type: "ul",
      items: [
        "Tipe atap: genteng keramik memerlukan bracket berbeda dengan atap spandek atau baja ringan; pemasangan carport memerlukan struktur tersendiri.",
        "Orientasi dan kemiringan: Jambi berada di dekat garis khatulistiwa sehingga atap menghadap utara umumnya sedikit lebih baik; orientasi yang kurang ideal bisa menuntut penyangga khusus.",
        "Bayangan: pepohonan rimbun khas Jambi bisa menutupi atap; pemangkasan cabang atau relokasi titik pasang menambah pekerjaan.",
        "Akses dan jarak: lokasi yang jauh dari Kota Jambi menambah biaya mobilisasi tim, dan jalur kabel panel ke inverter yang panjang menambah material.",
      ],
    },
    { type: "h2", text: "Faktor 5: PPN dan Biaya Administrasi" },
    {
      type: "p",
      text: "Pembelian dan pemasangan PLTS dikenakan PPN 11%. Pastikan penawaran yang Anda terima sudah termasuk PPN, survei, instalasi, dan garansi — bukan sekadar harga komponen. Penawaran yang tampak murah sering kali belum memasukkan biaya pemasangan atau perlengkapan proteksi, sehingga total biaya membengkak di tengah pengerjaan.",
    },
    { type: "h2", text: "Daftar Harga Paket PLTS Terpasang di Jambi" },
    {
      type: "p",
      text: "Agar tidak berhenti di teori, berikut acuan harga internal kami untuk paket PLTS terpasang di Jambi. Seluruh angka sudah termasuk PPN 11%, survei, instalasi, dan commissioning; estimasi produksi memakai parameter desain 1 kWp ± 3 kWh/hari — angka simulasi yang bisa Anda cek ulang sendiri.",
    },
    {
      type: "table",
      caption: "Harga paket PLTS terpasang di Jambi — sudah termasuk PPN 11% dan instalasi (estimasi produksi: parameter desain 1 kWp ± 3 kWh/hari, angka simulasi)",
      headers: ["Kapasitas", "Panel 740 Wp", "Harga Terpasang", "Estimasi Produksi/Hari"],
      rows: [
        ["1,48 kWp", "2 panel", "Rp 30,3 juta", "± 4,4 kWh"],
        ["2,96 kWp", "4 panel", "Rp 43,6 juta", "± 8,9 kWh"],
        ["3,7 kWp", "5 panel", "Rp 50,2 juta", "± 11,1 kWh"],
        ["5,92 kWp", "8 panel", "Rp 77,6 juta", "± 17,8 kWh"],
        ["8,14 kWp", "11 panel", "Rp 103,4 juta", "± 24,4 kWh"],
        ["11,84 kWp", "16 panel", "Rp 139,5 juta", "± 35,5 kWh"],
        ["13,32 kWp", "18 panel", "Rp 164,8 juta", "± 40,0 kWh"],
        ["23,68 kWp", "32 panel", "Rp 296,5 juta", "± 71,0 kWh"],
      ],
    },
    {
      type: "p",
      text: "Perhatikan polanya: harga per kWp menurun seiring kapasitas — dari sekitar Rp 24 juta per kWp pada paket 1,3 kWp menjadi Rp 13–15 juta pada paket 3,25 kWp ke atas — karena biaya tetap (survei, desain, proteksi, mobilisasi) terdistribusi ke lebih banyak panel. Inilah mengapa menaikkan kapasitas sekaligus di awal umumnya lebih ekonomis per kWp, bila kebutuhan dan luas atap Anda mendukung.",
    },
    { type: "h2", text: "Kesalahan Umum Saat Membandingkan Harga PLTS" },
    {
      type: "p",
      text: "Pola kesalahan yang sama muncul berulang di banyak percakapan dengan calon pemilik PLTS — dan hampir semuanya bisa dihindari dengan membaca penawaran lebih kritis:",
    },
    {
      type: "ul",
      items: [
        "Membandingkan harga per panel, bukan per sistem terpasang — dua penawaran yang tampak 'sama' bisa berbeda karena satu di antaranya belum memasukkan inverter, mounting, atau proteksi.",
        "Mengejar angka termurah tanpa garansi tertulis — panel tanpa garansi performa 25 tahun, inverter atau baterai tanpa garansi 5–10 tahun, dan instalasi tanpa garansi pekerjaan 2 tahun terasa mahal saat komponen bermasalah.",
        "Mengabaikan cakupan instalasi — survei dan pengerjaan profesional menentukan performa 25 tahun ke depan; penawaran 'komponen saja' menyembunyikan biaya ini.",
        "Lupa PPN 11% dan biaya administrasi — angka murah bisa membengkak di tagihan akhir; konfirmasi bahwa penawaran adalah angka final.",
      ],
    },
    { type: "h2", text: "Cara Menilai Penawaran: Fokus pada Total Biaya Kepemilikan" },
    {
      type: "p",
      text: "Cara paling sehat membandingkan harga bukan mencari angka termurah, melainkan total biaya kepemilikan 20–25 tahun: harga awal plus perawatan dan penggantian komponen, diukur terhadap penghematan listrik yang dihasilkan. Dengan tarif acuan PLN Rp 1.444,7/kWh (R-1 1300 VA ke atas, non-subsidi), simulasi internal kami menunjukkan balik modal PLTS rumah tangga 2,6–5,2 kWp tercapai dalam ± 9–11 tahun (profil campuran + baterai); sistem bisnis 7,15–20,8 kWp dengan profil siang hari lebih cepat, ± 8–9 tahun. Sisanya — belasan tahun — adalah masa garansi performa panel 25 tahun yang terus menghasilkan listrik dengan biaya operasional sangat rendah.",
    },
    {
      type: "cta",
      text: "Ingin melihat harga paket PLTS terpasang di Jambi? Halaman harga kami merinci setiap paket lengkap dengan kapasitas, jumlah panel, dan spesifikasi inverter — semuanya sudah termasuk PPN, survei, instalasi, dan garansi.",
      href: "/harga-panel-surya-jambi",
      label: "Lihat Harga Paket PLTS Jambi",
    },
    {
      type: "note",
      title: "Sebelum menandatangani kontrak",
      text: "Minta selalu rincian komponen dalam penawaran: merek dan daya panel, model inverter, kapasitas baterai, serta cakupan garansi. Penawaran yang profesional transparan sampai ke level ini.",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal Harga Panel Surya di Jambi",
      items: [
        {
          q: "Berapa harga panel surya terpasang di Jambi untuk rumah tangga?",
          a: "Paket rumah tangga berkisar Rp 31,3 juta (1,3 kWp / 2 panel) hingga Rp 76,6 juta (5,2 kWp / 8 panel) — sudah termasuk PPN 11%, survei, instalasi, dan garansi. Kapasitas yang tepat ditentukan konsumsi kWh harian rumah Anda.",
        },
        {
          q: "Mengapa dua penawaran dengan kapasitas sama bisa berbeda jauh harganya?",
          a: "Biasanya karena isi sistemnya memang berbeda: kelas panel dan inverter, cakupan proteksi, kualitas mounting, garansi, hingga apakah baterai ikut termasuk. Minta rincian komponen tertulis — penawaran profesional transparan sampai ke level merek dan model.",
        },
        {
          q: "Berapa biaya baterai pada sistem PLTS?",
          a: "Baterai LiFePO4 48V 100Ah kami dihargai Rp 18,7 juta per unit (4,8 kWh) dengan garansi 5–10 tahun. Pada sistem hybrid baterai bersifat opsional — bisa ditunda dan ditambah belakangan per unit, sehingga biaya awal bisa dijaga.",
        },
        {
          q: "Kapan investasi PLTS balik modal?",
          a: "Simulasi internal kami menunjukkan balik modal ± 9–11 tahun untuk rumah 2,6–5,2 kWp dengan profil beban campuran plus baterai, dan ± 8–9 tahun untuk bisnis 7,15–20,8 kWp dengan profil siang hari. Ini angka simulasi — hasil aktual bergantung pola pemakaian, tarif, dan kondisi atap Anda.",
        },
        {
          q: "Apakah harga paket sudah termasuk PPN?",
          a: "Ya — semua harga paket kami sudah termasuk PPN 11% beserta survei dan instalasi, jadi angka yang Anda lihat adalah angka final. Penawaran lain kadang baru menambahkan PPN dan biaya pemasangan di akhir sehingga tampak lebih murah di muka.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "Biaya Pasang PLTS Rumah di Jambi: Komponen Biaya & Cara Menghitungnya",
          href: "/artikel/biaya-pasang-plts-rumah-jambi",
          desc: "Rincian tiap komponen biaya dan langkah menghitungnya untuk rumah Anda",
        },
        {
          label: "Berapa kWp Panel Surya untuk Rumah?",
          href: "/artikel/berapa-kwp-panel-surya-untuk-rumah",
          desc: "Panduan audit beban listrik untuk menentukan kapasitas PLTS",
        },
        {
          label: "PLTS Hybrid vs Off-Grid: Perbedaan dan Mana yang Cocok",
          href: "/artikel/plts-hybrid-vs-off-grid",
          desc: "Perbandingan dua konfigurasi sistem beserta implikasi biayanya",
        },
        {
          label: "Sewa PLTS Jambi: Listrik Surya Tanpa Investasi Awal Besar",
          href: "/artikel/sewa-plts-jambi",
          desc: "Alternatif bila harga beli di depan belum memungkinkan",
        },
        {
          label: "Cara Kerja PLTS: Panduan Pemula",
          href: "/artikel/cara-kerja-plts-panduan-pemula",
          desc: "Pahami dulu komponen dan alur energi sebelum membandingkan harga",
        },
      ],
    },
  ],
  relatedSlugs: [
    "biaya-pasang-plts-rumah-jambi",
    "berapa-kwp-panel-surya-untuk-rumah",
    "plts-hybrid-vs-off-grid",
    "sewa-plts-jambi",
  ],
};
