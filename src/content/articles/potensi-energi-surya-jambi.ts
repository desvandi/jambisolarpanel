import type { Article } from "./types";

export const article: Article = {
  slug: "potensi-energi-surya-jambi",
  title: "Potensi Energi Surya di Jambi: Mengapa Jambi Cocok untuk PLTS",
  description:
    "Potensi energi surya di Jambi sangat layak: parameter desain PSH 3,75 jam × efisiensi 80% berarti 1 kWp ± 3 kWh/hari — lihat tabel produksi dan nilainya.",
  category: "Energi Surya Jambi",
  date: "2026-09-23",
  // 2026-09-24: label asumsi skenario tarif + pemanfaatan energi (audit Round 8).
  // 2026-09-25: sweep konsistensi kapasitas studi kasus (audit ulang total) —
  // villa 5 kWp → 5,2 kWp, sawit 10 kWp → 10,4 kWp (selaras caseStudies.ts
  // dan tabel kapasitas di artikel ini).
  // 2026-12-10: pendalaman konten — tambah bagian mitos-fakta, tabel simulasi
  // nilai produksi per bulan, blok FAQ, dan tautan baru (panduan pemula, sewa).
  updated: "2026-12-10",
  readingMinutes: 9,
  keyTakeaways: [
    "Jambi berada dekat garis khatulistiwa sehingga iradiasi mataharinya tinggi dan relatif stabil sepanjang tahun.",
    "Peak Sun Hours (PSH) — acuan desain kami untuk Jambi: 3,75 jam per hari; dengan efisiensi sistem sekitar 80%, setiap 1 kWp menghasilkan sekitar 3 kWh listrik per hari (± 90 kWh per bulan).",
    "Wilayah perkebunan seperti Muaro Jambi, Batanghari, Sarolangun, Tebo, dan Bungo banyak yang belum terjangkau jaringan PLN, sehingga PLTS off-grid sangat relevan.",
    "Musim hujan menurunkan produksi sementara, tetapi desain baterai dan sistem hybrid menjaga pasokan listrik tetap andal.",
    "Simulasi nilai produksi: sistem 10,4 kWp menghasilkan ± 936 kWh per bulan — setara ± Rp 1,35 juta listrik pada tarif acuan Rp 1.444,7/kWh.",
  ],
  blocks: [
    {
      type: "p",
      text: "Pertanyaan yang paling sering kami terima dari pemilik rumah, villa, dan kebun di Jambi: apakah sinar matahari di provinsi ini cukup untuk membangkitkan listrik secara ekonomis? Jawaban singkatnya: ya — dan sering kali lebih dari perkiraan mereka. Posisi Jambi yang berdekatan dengan garis khatulistiwa memberikan pancaran matahari yang tinggi dan stabil sepanjang tahun; tidak ada 'musim mati' seperti negara empat musim. Artikel ini membahas potensi energi surya Jambi dari sisi teknis — berapa listrik yang bisa dihasilkan, wilayah mana yang paling berpotensi, bagaimana musim memengaruhi produksi, dan berapa nilai rupiahnya — ditutup mitos-fakta yang sering menghalangi orang untuk mulai.",
    },
    { type: "h2", text: "Mengapa Letak Geografis Jambi Menguntungkan" },
    {
      type: "p",
      text: "Jambi terletak di bagian tengah Pulau Sumatra, hanya beberapa derajat di selatan khatulistiwa. Konsekuensinya, sudut datang sinar matahari hampir tegak lurus sepanjang tahun dan durasi siang hari relatif konstan, sekitar 12 jam. Berbeda dengan negara empat musim yang produksi suryanya anjlok saat musim dingin, iklim tropis Jambi membuat pancaran matahari tetap tersedia setiap bulan — termasuk di bulan-bulan musim hujan.",
    },
    {
      type: "ul",
      items: [
        "PSH (Peak Sun Hours) — acuan desain kami untuk Jambi 3,75 jam per hari, setara dengan standar perencanaan PLTS di banyak kawasan tropis.",
        "Durasi siang yang stabil membuat pola produksi harian mudah diprediksi saat desain sistem.",
        "Suhu udara yang konsisten sepanjang tahun memudahkan estimasi derating panel sejak tahap perencanaan.",
        "Iradiasi tersebar merata di seluruh kabupaten, bukan terkonsentrasi di satu wilayah saja.",
      ],
    },
    { type: "h2", text: "Berapa Listrik yang Dihasilkan 1 kWp di Jambi?" },
    {
      type: "p",
      text: "Perhitungan praktisnya sederhana. Parameter desain kami memakai PSH 3,75 jam dikalikan efisiensi sistem sekitar 80% — sudah memperhitungkan rugi-rugi pada kabel, inverter, dan pengaruh suhu panel — menghasilkan sekitar 3 kWh per hari untuk setiap 1 kWp kapasitas terpasang. Dengan panel monokristalin 650Wp, satu unit panel saja menghasilkan hampir 2 kWh per hari. Tabel berikut memberikan gambaran kapasitas terhadap produksi:",
    },
    {
      type: "table",
      caption: "Estimasi produksi PLTS di Jambi (asumsi PSH 3,75 jam, efisiensi sistem 80%)",
      headers: ["Kapasitas Sistem", "Produksi per Hari", "Produksi per Bulan", "Contoh Pemakaian"],
      rows: [
        ["1,3 kWp (2 panel 650Wp)", "±3,9 kWh", "±117 kWh", "Lampu, kipas, charger, TV kecil"],
        ["2,6 kWp (4 panel 650Wp)", "±7,8 kWh", "±234 kWh", "Kebutuhan rumah kecil hingga menengah"],
        ["5,2 kWp (8 panel 650Wp)", "±15,6 kWh", "±468 kWh", "Rumah besar, villa, kafe kecil"],
        ["10,4 kWp (16 panel 650Wp)", "±31,2 kWh", "±936 kWh", "Pondok kebun, pompa air, CCTV 24 jam"],
      ],
    },
    {
      type: "p",
      text: "Sebagai pembanding: dengan tarif listrik PLN acuan Rp 1.444,7/kWh (R-1 1300 VA ke atas, non-subsidi), produksi 936 kWh per bulan pada sistem 10,4 kWp setara sekitar Rp 1,35 juta listrik yang tidak perlu dibeli — setiap bulan, selama usia pakai sistem yang bisa mencapai 25 tahun dengan garansi performa panel. Ini estimasi desain (simulasi), bukan janji hasil — pemanfaatannya bergantung pola beban Anda, dibahas di bagian nilai produksi di bawah.",
    },
    { type: "h2", text: "Mitos dan Fakta Seputar Surya di Jambi" },
    {
      type: "p",
      text: "Potensi yang bagus sering kali diabaikan karena mitos yang tidak akurat. Empat yang paling sering kami dengar — dan faktanya:",
    },
    {
      type: "ul",
      items: [
        "Mitos: 'Jambi sering hujan, PLTS tidak akan menghasilkan.' — Faktanya: produksi memang turun saat mendung, tetapi parameter desain konservatif (PSH 3,75 jam) justru sudah memperhitungkan cuaca Jambi sejak awal perencanaan, sehingga estimasi harian tetap aman dipakai untuk desain.",
        "Mitos: 'Panel surya hanya untuk orang yang mampu.' — Faktanya: skema sewa PLTS tersedia mulai Rp 875 ribu per bulan untuk 1 kWp dengan kontrak minimum 12 bulan — tanpa membeli sistem secara tunai.",
        "Mitos: 'Butuh atap yang sangat luas.' — Faktanya: 2 panel (1,3 kWp) sudah menghasilkan ± 3,9 kWh per hari untuk beban ringan; 8 panel (5,2 kWp) umumnya masih muat di atap rumah menengah.",
        "Mitos: 'Panel cepat rusak di iklim tropis.' — Faktanya: panel berkualitas digaransi performa 25 tahun; yang dibutuhkan hanyalah perawatan rutin seperti pembersihan panel agar produksi tetap optimal.",
      ],
    },
    { type: "h2", text: "Wilayah Jambi dengan Potensi PLTS Terbesar" },
    {
      type: "p",
      text: "Secara teknis, seluruh wilayah Jambi menerima iradiasi yang layak untuk PLTS. Namun beberapa kawasan menonjol karena kebutuhan listriknya paling mendesak:",
    },
    {
      type: "ul",
      items: [
        "Muaro Jambi dan sekitarnya — kawasan hunian dan usaha baru yang berkembang di pinggiran Kota Jambi.",
        "Batanghari — wilayah villa, wisata sungai, dan perkebunan karet yang membutuhkan pasokan andal.",
        "Sarolangun, Tebo, dan Bungo — kawasan perkebunan sawit dan karet luas yang sebagian arealnya belum terjangkau jaringan PLN.",
        "Desa-desa pedalaman dan kawasan transmigrasi yang masih mengandalkan genset untuk listrik harian.",
      ],
    },
    {
      type: "p",
      text: "Justru di area yang jauh dari jaringan inilah PLTS paling masuk akal secara ekonomi. Menarik jaringan PLN baru ke lokasi terpencil bisa sangat mahal dan memakan waktu lama, sementara genset menguras biaya BBM setiap hari. PLTS off-grid memotong kedua masalah tersebut sekaligus.",
    },
    { type: "h2", text: "Bagaimana dengan Musim Hujan?" },
    {
      type: "p",
      text: "Tantangan iklim Jambi bukan kurangnya matahari, melainkan hari-hari mendung dan hujan yang menurunkan produksi untuk sementara. Perencanaan yang baik mengatasinya dengan dua cara: menambah cadangan baterai LiFePO4 (tersedia dalam modul 48V 100Ah setara 4,8 kWh per unit) dan memilih sistem hybrid yang otomatis beralih ke PLN atau genset saat produksi surya tidak mencukupi.",
    },
    {
      type: "note",
      title: "Catatan perencanaan",
      text: "Jangan menghitung kebutuhan panel hanya berdasarkan hari cerah. Gunakan asumsi produksi konservatif dan siapkan margin baterai untuk 1–2 hari mendung beruntun, terutama untuk sistem off-grid murni di dalam kebun.",
    },
    { type: "h2", text: "Dari Potensi ke Rupiah: Nilai Produksi per Bulan" },
    {
      type: "p",
      text: "Potensi baru terasa nyata kalau diterjemahkan ke rupiah. Tabel berikut menghitung nilai produksi bulanan tiap kapasitas pada tarif acuan Rp 1.444,7 per kWh — murni aritmetika dari parameter desain di atas, sehingga bisa Anda cek ulang sendiri (angka simulasi):",
    },
    {
      type: "table",
      caption: "Simulasi nilai produksi PLTS per bulan di Jambi — tarif acuan Rp 1.444,7/kWh (angka simulasi)",
      headers: ["Kapasitas", "Produksi/Bulan", "Nilai Produksi/Bulan"],
      rows: [
        ["1,3 kWp", "± 117 kWh", "± Rp 169 ribu"],
        ["2,6 kWp", "± 234 kWh", "± Rp 338 ribu"],
        ["5,2 kWp", "± 468 kWh", "± Rp 676 ribu"],
        ["10,4 kWp", "± 936 kWh", "± Rp 1,35 juta"],
      ],
    },
    {
      type: "p",
      text: "Satu hal perlu digarisbawahi: nilai produksi bukan penghematan. Penghematan dihitung dengan rumus min(produksi surya, pemakaian) × tingkat pemanfaatan (50–90% sesuai profil beban) × tarif — listrik siang hari hanya menghemat bila ada beban yang memakainya saat itu, atau bila baterai menyimpannya untuk malam hari. Rumah kosong seharian memanfaatkan produksinya jauh lebih rendah dibanding kafe yang sibuk di jam siang — inilah mengapa survei profil beban selalu kami lakukan sebelum menentukan kapasitas.",
    },
    { type: "h2", text: "Aplikasi PLTS yang Sudah Terbukti di Jambi" },
    {
      type: "p",
      text: "Potensi tidak berarti apa-apa tanpa penerapan nyata. Beberapa aplikasi yang paling umum dan ekonomis di Jambi:",
    },
    {
      type: "ul",
      items: [
        "PLTS hybrid untuk rumah dan villa — menekan tagihan PLN secara signifikan dengan baterai sebagai cadangan.",
        "PLTS off-grid untuk kebun sawit dan karet — menggantikan genset untuk pompa air, CCTV, dan pondok kebun.",
        "Solar pump — mengairi kebun dan mengisi penampungan tanpa biaya BBM sama sekali.",
        "PJUTS — penerangan jalan desa dan jalan kebun tanpa kabel dan tanpa tagihan bulanan.",
      ],
    },
    {
      type: "p",
      text: "Salah satu contoh terdokumentasi: villa di Jambi dengan sistem hybrid 5,2 kWp menekan tagihan listriknya dari Rp 4 juta menjadi sekitar Rp 500 ribu per bulan (estimasi produksi ± 15,6 kWh/hari). Di sektor perkebunan, kebun sawit di Riau yang semula membayar Rp 12 juta per bulan untuk genset kini memasok pompa air, CCTV, dan pondok secara mandiri dengan sistem off-grid 10,4 kWp (± 31,2 kWh/hari). Polanya sama: potensi surya Jambi bernilai nyata saat konfigurasi sistem menjawab konteks lokasinya.",
    },
    {
      type: "cta",
      text: "Ingin tahu berapa potensi untuk rumah atau usaha Anda? Tim kami melakukan survei lokasi dan simulasi produksi berdasarkan data iradiasi Jambi.",
      href: "/solar-home",
      label: "Konsultasi PLTS Rumah & Usaha di Jambi",
    },
    { type: "h2", text: "Langkah Awal Memanfaatkan Potensi Ini" },
    {
      type: "ol",
      items: [
        "Audit beban: catat semua peralatan listrik beserta daya dan jam pemakaiannya per hari.",
        "Pilih arsitektur: on-grid untuk menekan tagihan, hybrid dengan baterai dan cadangan PLN, atau off-grid untuk area tanpa jaringan PLN.",
        "Hitung kapasitas panel dan baterai berdasarkan kebutuhan harian nyata, bukan sekadar anggaran.",
        "Minta survei lokasi untuk memastikan area panel bebas bayangan dan jalur kabel efisien.",
        "Jadwalkan perawatan berkala agar produksi tetap optimal selama puluhan tahun.",
      ],
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal Potensi Energi Surya di Jambi",
      items: [
        {
          q: "Apakah PLTS tetap menghasilkan listrik saat musim hujan Jambi?",
          a: "Ya, hanya turun sementara saat langit mendung. Parameter desain kami (PSH 3,75 jam) sudah bersifat konservatif — memperhitungkan cuaca Jambi secara keseluruhan sepanjang tahun. Untuk sistem off-grid, cadangan baterai 1–2 hari menutup rangkaian hari mendung beruntun.",
        },
        {
          q: "Berapa kWh yang dihasilkan 1 kWp di Jambi?",
          a: "Mengikuti parameter desain internal kami: PSH 3,75 jam × efisiensi sistem 80% ≈ 3 kWh per hari per kWp, atau ± 90 kWh per bulan. Ini angka perencanaan konservatif — bukan angka resmi hasil pengukuran — dan hasil aktual tiap lokasi bisa sedikit berbeda karena orientasi atap dan bayangan.",
        },
        {
          q: "Apakah semua kabupaten di Jambi cocok untuk PLTS?",
          a: "Secara iradiasi, ya — pancaran tersebar cukup merata karena seluruh provinsi berada dekat khatulistiwa. Perbedaan praktisnya justru di lapangan: bayangan pohon, tipe atap, dan akses lokasi menentukan tata letak serta biaya instalasi.",
        },
        {
          q: "Wilayah mana yang paling diuntungkan PLTS di Jambi?",
          a: "Kawasan yang belum terjangkau jaringan PLN — perkebunan di Sarolangun, Tebo, Bungo, hingga desa pedalaman yang selama ini bergantung genset. Di sana PLTS off-grid menggantikan biaya BBM harian sekaligus biaya penyambungan listrik baru.",
        },
        {
          q: "Bagaimana cara mulai memanfaatkan potensi ini tanpa modal besar?",
          a: "Mulai dari audit beban sederhana untuk mengetahui kebutuhan kWh harian Anda. Bila membeli sistem belum memungkinkan, skema sewa PLTS tersedia mulai Rp 875 ribu per bulan untuk 1 kWp — dengan biaya instalasi awal yang bisa dicicil dan maintenance yang ditanggung penyedia.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "PLTS untuk Kebun Sawit: Listrik Mandiri di Area Tanpa Jangkauan PLN",
          href: "/artikel/plts-untuk-kebun-sawit",
          desc: "Mengapa kebun yang jauh dari PLN paling diuntungkan oleh PLTS off-grid.",
        },
        {
          label: "Berapa Produksi 1 kWp Panel Surya per Hari?",
          href: "/artikel/berapa-produksi-1-kwp-panel-surya",
          desc: "Rumus lengkap menghitung produksi panel surya di lokasi Anda.",
        },
        {
          label: "Cara Kerja PLTS: Panduan Pemula",
          href: "/artikel/cara-kerja-plts-panduan-pemula",
          desc: "Pahami dulu cara panel menghasilkan listrik sebelum berinvestasi",
        },
        {
          label: "Sewa PLTS Jambi: Listrik Surya Tanpa Investasi Awal Besar",
          href: "/artikel/sewa-plts-jambi",
          desc: "Mulai memakai listrik surya dengan biaya bulanan terjangkau",
        },
        {
          label: "Harga Panel Surya di Jambi",
          href: "/harga-panel-surya-jambi",
          desc: "Faktor-faktor yang menentukan biaya pemasangan PLTS di wilayah Jambi.",
        },
      ],
    },
  ],
  relatedSlugs: [
    "plts-untuk-kebun-sawit",
    "berapa-produksi-1-kwp-panel-surya",
    "biaya-pasang-plts-rumah-jambi",
    "cara-kerja-plts-panduan-pemula",
    "sewa-plts-jambi",
  ],
};
