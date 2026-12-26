import type { Article } from "./types";

/**
 * Artikel dokumentasi lapangan — instalasi PLTS 2.200 Wp camp pemanen sawit,
 * Muara Sabak, Kab. Tanjung Jabung Timur (Desember 2026).
 *
 * ATURAN KEJUJURAN DATA (E-E-A-T):
 * - Semua foto adalah dokumentasi asli pemasangan (bukan ilustrasi stok).
 * - Data proyek (kapasitas 2.200 Wp, baterai lithium 4,8 kWh, lokasi) bersumber
 *   dari laporan owner 26 Des 2026 — dicantumkan karena terverifikasi.
 * - Estimasi produksi diberi label SIMULASI (parameter desain situs: PSH 3,75
 *   × efisiensi 80%) — bukan hasil pengukuran lapangan.
 * - Caption foto hanya menulis yang terlihat di foto.
 * - Foto unit baterai tidak termasuk (kualitas asli buruk — flare LED dominan,
 *   terpotong) — pengambilan ulang disarankan saat kunjungan berikutnya.
 */
export const article: Article = {
  slug: "instalasi-plts-2200-wp-camp-pemanen-sawit-muara-sabak",
  title: "Instalasi PLTS 2.200 Wp Camp Pemanen Sawit di Muara Sabak",
  description:
    "Dokumentasi instalasi PLTS 2.200 Wp untuk camp pemanen sawit di Muara Sabak, Jambi — foto asli pemasangan panel surya, inverter hybrid, dan estimasi produksinya.",
  category: "Kebun & Perkebunan",
  date: "2026-12-26",
  readingMinutes: 7,
  ogImage: "/images/plts-muara-sabak/og-instalasi-plts-muara-sabak.jpg",
  keyTakeaways: [
    "Camp pemanen sawit di Muara Sabak, Kab. Tanjung Jabung Timur, kini punya listrik dari PLTS 2.200 Wp dengan baterai lithium 4,8 kWh — dokumentasi asli tiap tahapannya ada di artikel ini.",
    "Sistemnya hybrid: panel surya memasok beban siang hari, baterai lithium menutup kebutuhan malam, dan inverter mengelola aliran energi otomatis.",
    "Estimasi produksi (SIMULASI parameter desain): 2,2 kWp × PSH 3,75 jam × efisiensi 80% ≈ ±6,6 kWh per hari — cukup untuk lampu, pengisian ponsel, kipas, dan radio di camp.",
    "Timer pada kotak kontrol menjadwalkan beban agar berjalan saat produksi surya paling besar — cara sederhana memaksimalkan energi tanpa menambah kapasitas panel.",
    "Artikel ini menunjukkan seperti apa pemasangan PLTS di camp yang nyata — dari proses di atap sampai layar inverter — bukan brosur.",
  ],
  blocks: [
    {
      type: "p",
      text: "Camp pemanen sawit umumnya berdiri jauh dari jangkauan jaringan PLN — listriknya bergantung pada genset berbahan bakar solar yang harus dioperasikan, diisi, dan dirawat setiap hari. Artikel ini mendokumentasikan alternatif yang sudah terpasang nyata: instalasi PLTS 2.200 Wp dengan baterai lithium 4,8 kWh di camp pemanen sawit di Muara Sabak, Kabupaten Tanjung Jabung Timur. Anda akan melihat foto asli proses pemasangan panel di atap, layar inverter hybrid, sampai kotak kontrol dengan timer — bukan ilustrasi stok.",
    },
    {
      type: "image",
      src: "/images/plts-muara-sabak/pemasangan-panel-surya-camp-pemanen.jpg",
      alt: "Proses pemasangan panel surya di atap camp pemanen sawit — dokumentasi lapangan tim Jambi Solar Panel",
      width: 720,
      height: 960,
      caption:
        "Dokumentasi lapangan: pengerjaan pemasangan panel surya di atap camp pemanen sawit.",
    },
    { type: "h2", text: "Gambaran Proyek: PLTS 2.200 Wp untuk Camp Pemanen Sawit" },
    {
      type: "p",
      text: "Objek proyek ini adalah camp pemanen sawit — tempat tinggal dan basis operasional pemanen — di wilayah Muara Sabak, Kabupaten Tanjung Jabung Timur, Jambi. Sistem yang terpasang: 2.200 Wp panel surya dengan inverter hybrid dan baterai lithium 4,8 kWh. Dari dokumentasi, empat bagian utama sistem terlihat jelas: modul panel di atap, inverter hybrid, baterai lithium, dan kotak kontrol dengan timer.",
    },
    {
      type: "table",
      caption: "Komponen utama PLTS camp pemanen sawit yang terdokumentasi",
      headers: ["Komponen", "Fungsi", "Terlihat pada Dokumentasi"],
      rows: [
        [
          "Panel surya 2.200 Wp",
          "Mengubah cahaya matahari menjadi listrik DC",
          "Terpasang berjajar di atap camp",
        ],
        [
          "Inverter hybrid",
          "Mengubah DC jadi AC, mengisi baterai, mengelola sumber energi",
          "Unit dengan layar monitoring PV1 80,3 V",
        ],
        [
          "Baterai lithium 4,8 kWh",
          "Menyimpan energi untuk pemakaian malam",
          "Tidak termasuk dalam dokumentasi foto",
        ],
        [
          "Kotak kontrol + timer",
          "Distribusi beban dan penjadwalan jam nyala",
          "Kotak kontrol dengan indikator 220 V",
        ],
      ],
    },
    {
      type: "note",
      title: "Catatan dokumentasi",
      text: "Data proyek (kapasitas 2.200 Wp, baterai 4,8 kWh, lokasi) bersumber dari laporan pemilik proyek 26 Desember 2026. Foto unit baterai tidak termasuk dalam dokumentasi ini — kualitas foto aslinya buruk (kilau LED mendominasi dan unit terpotong) sehingga tidak layak dimuat. Estimasi produksi di bagian bawah diberi label SIMULASI — bukan hasil pengukuran.",
    },
    { type: "h2", text: "Proses Pemasangan Panel Surya di Atap Camp" },
    {
      type: "p",
      text: "Pemasangan dimulai dari struktur atap: rangka (mounting) dipasang menempel ke struktur atap camp, bukan hanya pada lembaran atapnya, karena rangka harus menahan beban modul sekaligus angin. Setelah rangka siap, modul panel dinaikkan bertahap dan dirakit pada posisi akhirnya menghadap arah dengan paparan matahari paling lama. Hasil akhirnya: deretan panel surya yang tertata rapi di atap camp, seperti pada galeri berikut.",
    },
    {
      type: "gallery",
      images: [
        {
          src: "/images/plts-muara-sabak/panel-surya-2200-wp-atap-camp.jpg",
          alt: "Deretan panel surya 2.200 Wp terpasang rapi di atap camp pemanen sawit",
          width: 720,
          height: 960,
          caption: "Deretan panel surya 2.200 Wp pada posisi akhirnya di atap camp.",
        },
        {
          src: "/images/plts-muara-sabak/panel-surya-sisi-camp.jpg",
          alt: "Panel surya terpasang di sisi camp pemanen sawit dengan struktur atap terlihat",
          width: 720,
          height: 960,
          caption: "Panel surya dari sisi camp — struktur rangka terlihat menopang modul.",
        },
      ],
    },
    {
      type: "p",
      text: "Untuk camp pemanen sawit, penempatan panel biasanya mempertimbangkan dua hal sekaligus: arah paparan matahari dan letak beban (ruang istirahat pemanen, area pengisian peralatan). Semakin pendek jalur kabel dari panel ke inverter dan dari inverter ke beban, semakin kecil rugi energi pada kabel — dan semakin mudah perawatan di kemudian hari.",
    },
    { type: "h2", text: "Inverter Hybrid dan Panel Kontrol" },
    {
      type: "p",
      text: "Inverter hybrid adalah otak sistem ini: komponen ini mengubah listrik DC dari panel menjadi AC untuk peralatan camp, mengisi baterai lithium, dan mengatur prioritas sumber energi. Pada unit yang terdokumentasi, layar monitoring menampilkan input dari string PV1 sebesar 80,3 volt — angka pembacaan yang terlihat langsung pada foto di bawah.",
    },
    {
      type: "image",
      src: "/images/plts-muara-sabak/layar-inverter-hybrid-plts.jpg",
      alt: "Layar monitoring inverter hybrid PLTS menampilkan pembacaan PV1 80,3 volt",
      width: 720,
      height: 960,
      caption:
        "Layar monitoring inverter hybrid — pembacaan PV1 80,3 V terlihat pada dokumentasi.",
    },
    {
      type: "p",
      text: "Di dekat area beban, kotak kontrol dengan timer programmable mengatur jadwal nyala peralatan. Indikator 220 volt pada kotak kontrol menandakan output AC siap digunakan. Timer seperti ini berguna di camp: beban yang bisa dijadwalkan (lampu area kerja, pengisian peralatan) diprogram berjalan pada jam produksi surya terbesar, sehingga energi dipakai langsung saat dihasilkan — bukan diambil dari baterai di malam hari.",
    },
    {
      type: "image",
      src: "/images/plts-muara-sabak/kotak-kontrol-timer-plts.jpg",
      alt: "Kotak kontrol PLTS camp dengan timer programmable dan indikator 220 volt",
      width: 720,
      height: 960,
      caption:
        "Kotak kontrol dengan timer programmable — indikator 220 V terlihat pada unit.",
    },
    { type: "h2", text: "Estimasi Produksi dan Pemanfaatan untuk Camp" },
    {
      type: "p",
      text: "Berapa listrik yang dihasilkan sistem 2.200 Wp ini per hari? Menggunakan parameter desain situs ini untuk wilayah Jambi — PSH (Peak Sun Hour) 3,75 jam dan efisiensi sistem 80% — estimasi produksinya adalah:",
    },
    {
      type: "note",
      title: "SIMULASI — bukan hasil pengukuran",
      text: "2,2 kWp × 3,75 jam × 80% ≈ ±6,6 kWh per hari. Angka ini adalah estimasi berbasis parameter desain, bukan hasil pengukuran lapangan pada proyek ini. Produksi aktual akan berbeda tergantung cuaca, arah dan kemiringan panel, serta kondisi shading di lokasi.",
    },
    {
      type: "p",
      text: "Untuk gambaran kasar, ±6,6 kWh per hari setara dengan kebutuhan listrik dasar sebuah camp kecil: lampu penerangan untuk beberapa ruang, pengisian ponsel dan power bank, kipas angin pada siang dan malam hari, dan radio atau televisi kecil di ruang istirahat. Baterai lithium 4,8 kWh menyimpan kelebihan produksi siang untuk dipakai setelah matahari terbenam. Kuncinya ada pada disiplin beban: semakin banyak peralatan yang dijadwalkan lewat timer, semakin kecil ketergantungan pada baterai.",
    },
    {
      type: "p",
      text: "Berbeda dengan genset yang harus dinyalakan dan diisi solar setiap hari, PLTS bekerja tanpa operator. Perawatannya ringan: bersihkan panel dari debu dan daun secara berkala, dan pastikan tidak ada tumbuhan yang tumbuh hingga menaungi area panel. Untuk camp pemanen sawit yang letaknya jauh dari jangkauan PLN, sistem hybrid seperti ini memangkas biaya bahan bakar sekaligus menghilangkan kebisingan dan asap genset.",
    },
    {
      type: "cta",
      text: "Camp pemanen sawit Anda butuh listrik yang andal tanpa ketergantungan solar genset? Survei dan konsultasi PLTS untuk area perkebunan tersedia — tim kami datang meninjau beban, lokasi, dan menyusun kapasitas yang tepat.",
      href: "/solar-commercial",
      label: "Konsultasi PLTS Perkebunan",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal PLTS untuk Camp Pemanen Sawit",
      items: [
        {
          q: "Berapa lama pemasangan PLTS untuk camp pemanen sawit?",
          a: "Pengerjaan di lokasi umumnya 2–4 hari kerja setelah survei dan desain selesai, tergantung kompleksitas atap dan jumlah titik beban. Survei awal menentukan kapasitas panel, kapasitas baterai, dan titik penempatan inverter — jadi sistem yang terpasang benar-benar sesuai kebutuhan camp, bukan paket yang asal jual.",
        },
        {
          q: "Apakah PLTS 2.200 Wp cukup untuk semua kebutuhan camp?",
          a: "Tergantung bebannya. Estimasi produksi ±6,6 kWh per hari cukup untuk kebutuhan dasar seperti penerangan, pengisian ponsel, kipas, dan hiburan ringan. Jika camp memiliki beban besar seperti pompa air atau pendingin ruangan, kapasitas perlu disesuaikan lewat survei beban. Cara menghitungnya dibahas di artikel cara menentukan kapasitas PLTS.",
        },
        {
          q: "Berapa lama baterai lithium 4,8 kWh bertahan saat malam?",
          a: "Tergantung besar beban yang menyala. Contoh kasar: 5 lampu LED 10 W + 1 kipas 45 W + pengisian 2 ponsel (±20 W) = sekitar 135 W. Dengan beban itu, 4,8 kWh (4.800 Wh) bertahan sekitar 35 jam. Perhitungan yang lebih teliti untuk kebutuhan Anda ada di artikel cara menghitung kebutuhan baterai.",
        },
        {
          q: "Bagaimana perawatan panel surya di area perkebunan?",
          a: "Perawatannya ringan: bersihkan permukaan panel dari debu, daun, dan sisa pembakaran (yang umum di area perkebunan) beberapa bulan sekali, dan pastikan tidak ada tanaman yang tumbuh sampai menaungi panel. Tidak ada oli yang harus diganti atau bahan bakar yang harus diisi — berbeda jauh dari rutinitas genset.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "PLTS untuk Kebun Sawit: Listrik Mandiri",
          href: "/artikel/plts-untuk-kebun-sawit",
          desc: "Hitung kapasitas PLTS dari beban pompa, CCTV, dan lampu pondok",
        },
        {
          label: "Solar Pump untuk Perkebunan",
          href: "/artikel/solar-pump-untuk-perkebunan",
          desc: "Pompa air tenaga surya untuk irigasi tanaman",
        },
        {
          label: "Cara Menentukan Kapasitas PLTS",
          href: "/artikel/cara-menentukan-kapasitas-plts",
          desc: "Dari audit beban sampai memilih kWp yang tepat",
        },
        {
          label: "Berapa Produksi 1 kWp Panel Surya?",
          href: "/artikel/berapa-produksi-1-kwp-panel-surya",
          desc: "Parameter PSH dan efisiensi yang dipakai di artikel ini",
        },
      ],
    },
  ],
  relatedSlugs: [
    "plts-untuk-kebun-sawit",
    "solar-pump-untuk-perkebunan",
    "cara-menentukan-kapasitas-plts",
    "berapa-produksi-1-kwp-panel-surya",
  ],
};
