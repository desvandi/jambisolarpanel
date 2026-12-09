import type { Article } from "./types";

export const article: Article = {
  slug: "plts-ev-charging",
  title: "EV Charging dengan Panel Surya: Isi Daya Mobil Listrik dari Atap",
  description:
    "EV charging dengan panel surya: kebutuhan energi charging mobil listrik, paket PLTS + charger, simulasi penghematan, dan strategi charging di jam surya.",
  category: "Panduan Teknis",
  date: "2026-12-10",
  readingMinutes: 9,
  keyTakeaways: [
    "Mobil listrik yang parkir di rumah siang hari pas sempurna dengan produksi panel surya — inilah kombinasi beban siang paling ideal untuk PLTS.",
    "Model simulasi kami memakai asumsi kebutuhan charging EV kota ± 14,4 kWh per hari (dua sesi @ 7,2 kWh) atau 432 kWh per bulan.",
    "Biaya charging sepenuhnya dari PLN pada tarif acuan Rp 1.444,7/kWh sekitar Rp 624 ribu per bulan; simulasi offset surya dengan pemanfaatan 70% menghemat sekitar Rp 437 ribu per bulan.",
    "Tersedia paket terintegrasi: charger AC 7,2 kW saja (Rp 25 juta) hingga PLTS + charger dari 5,2 kWp (Rp 135 juta), 7,8 kWp (Rp 185 juta), dan 10,4 kWp (Rp 240 juta).",
    "Sisa produksi di luar jam charging otomatis melayani beban rumah — nilai tambah di luar model penghematan charging itu sendiri.",
  ],
  blocks: [
    {
      type: "p",
      text: "Mobil listrik di Indonesia tumbuh cepat, dan satu hal yang jarang disadari pemiliknya: EV adalah beban listrik yang sepenuhnya bisa diatur waktunya. Bila beban AC dan kulkas harus menyala saat itu juga, charging EV bisa Anda jadwalkan kapan pun — dan waktu terbaiknya justru saat matahari bersinar. Kombinasi panel surya + EV charger menjadikan pengisian kendaraan hampir tanpa biaya listrik tambahan dari PLN, sekaligus membebaskan Anda dari kekhawatiran tagihan membengkak karena mobil baru. Artikel ini membedah kebutuhan energinya, pilihan paket, dan simulasi angka penghematannya.",
    },
    { type: "h2", text: "Kenapa EV dan Panel Surya Cocok Sekali" },
    {
      type: "p",
      text: "Dua alasan teknis. Pertama, waktu parkir: mobil pribadi di rumah umumnya parkir sepanjang siang — persis di jam panel surya memproduksi. Kedua, fleksibilitas jadwal: pengisian bisa diatur via timer atau aplikasi EV sehingga mobil menyerap energi saat produksi surya sedang tinggi, bukan malam hari saat energi hanya tersedia di baterai. Pada aturan ekspor-impor PLN terkini, energi surya yang tidak terpakai dan mengalir ke jaringan tidak lagi punya nilai bagi pelanggan baru — sehingga kemampuan EV menyerap produksi siang justru makin bernilai. Detail aturannya kami bahas di artikel Net Metering PLN.",
    },
    { type: "h2", text: "Kebutuhan Energi Charging Mobil Listrik" },
    {
      type: "p",
      text: "Model simulasi kami memakai profil penggunaan EV kota: dua kali pengisian per hari pada kebutuhan ± 7,2 kWh per sesi — total ± 14,4 kWh per hari atau 432 kWh per bulan. Pada tarif acuan situs ini Rp 1.444,7/kWh, biaya charging seandainya seluruhnya dibeli dari PLN berkisar Rp 624 ribu per bulan. Angka ini adalah asumsi model — kebutuhan charging tiap pemilik berbeda tergantung jarak tempuh dan efisiensi kendaraan; profil pemakaian Anda dihitung ulang saat survei.",
    },
    {
      type: "note",
      title: "Charger AC 7,2 kW dan daya rumah",
      text: "Charger AC 7,2 kW satu fase menuntut daya simultan besar. Rumah dengan daya langganan 3.500 VA atau lebih umumnya aman langsung; daya lebih kecil memerlukan penyesuaian (pengaturan arus charger, pemisahan grup, atau kenaikan daya). Kelayakan ini selalu diperiksa saat survei gratis sebelum pemasangan.",
    },
    { type: "h2", text: "Pilihan Paket: Dari Charger Saja hingga PLTS Terintegrasi" },
    {
      type: "p",
      text: "Tersedia empat pilihan — mulai dari charger yang dicolok ke listrik PLN biasa hingga paket terintegrasi yang menambahkan produksi surya. Semua harga termasuk PPN 11% dan instalasi:",
    },
    {
      type: "table",
      caption: "Paket EV charging — estimasi produksi memakai parameter desain 1 kWp ± 3 kWh/hari",
      headers: ["Paket", "PLTS", "Charger", "Harga", "Estimasi Produksi/Hari"],
      rows: [
        ["EV Home Charger Only", "—", "AC 7,2 kW", "Rp 25 juta", "—"],
        ["EV Solar 5,2 kWp + Charger", "8 panel 650 Wp", "AC 7,2 kW", "Rp 135 juta", "± 15,6 kWh"],
        ["EV Solar 7,8 kWp + Charger", "12 panel 650 Wp", "AC 7,2 kW", "Rp 185 juta", "± 23,4 kWh"],
        ["EV Solar 10,4 kWp + Charger", "16 panel 650 Wp", "AC 7,2 kW", "Rp 240 juta", "± 31,2 kWh"],
      ],
    },
    {
      type: "p",
      text: "Perhatikan bahwa paket 5,2 kWp dengan produksi ± 15,6 kWh per hari sudah menutup kebutuhan charging model kami (14,4 kWh/hari). Kapasitas lebih besar — 7,8 dan 10,4 kWp — cocok bila Anda menambahkan kebutuhan rumah tangga ke dalam hitungan, punya dua EV, atau ingin cadangan produksi di hari mendung. Paket terintegrasi melayani strategi charging berikut ini sekaligus.",
    },
    { type: "h2", text: "Strategi Charging yang Maksimalkan Surya" },
    {
      type: "ol",
      items: [
        "Isi daya di jam produksi puncak (± 09.00-15.00): mobil menyerap energi langsung dari panel tanpa melalui baterai — rute paling efisien.",
        "Manfaatkan timer atau penjadwalan aplikasi EV: atur sesi utama di siang hari, sisanya sebagai tambahan malam bila perlu.",
        "Untuk pemakaian harian jauh, bagikan dua sesi charging: siang saat surya tinggi, malam dari baterai rumah — bukan sekaligus malam semua.",
        "Pantau lewat smart monitoring: lihat berapa produksi yang terserap charging EV vs beban rumah, lalu sesuaikan jadwal bila masih banyak kelebihan siang yang terbuang.",
      ],
    },
    { type: "h2", text: "Simulasi Penghematan Charging" },
    {
      type: "p",
      text: "Model khusus EV kami menghitung: penghematan = min(produksi PLTS, kebutuhan charging 432 kWh/bulan) × pemanfaatan khusus EV 70% × tarif. Karena kebutuhan charging model (432 kWh/bulan) berada di bawah produksi bulanan seluruh paket, simulasi penghematannya untuk semua paket PLTS + charger berada di angka yang sama — sekitar Rp 437 ribu per bulan atau Rp 5,2 juta per tahun, menjawab ± 70% biaya charging PLN. Dari komponen charging saja (dengan asumsi skenario kenaikan tarif 6%/tahun), balik modalnya berada pada kisaran 17 tahun untuk paket 5,2 kWp hingga 23 tahun untuk 10,4 kWp.",
    },
    {
      type: "note",
      title: "Angka simulasi, bukan janji",
      text: "Simulasi ini hanya menghitung penghematan charging EV. Sisa produksi di luar kebutuhan charging (misalnya paket 7,8 kWp menyisakan ratusan kWh per bulan) otomatis melayani beban rumah — nilai tambah yang tidak dihitung model ini. Sebaliknya, pemilik yang jarang memakai mobilnya akan melihat angka lebih rendah. Semua parameter dan batasannya ada di halaman EV Charging.",
    },
    { type: "h2", text: "Garansi dan Keamanan" },
    {
      type: "p",
      text: "Charger AC 7,2 kW dilengkapi proteksi overcurrent dan overheating, kompatibel dengan kendaraan listrik yang beredar di Indonesia, dan bergaransi 2 tahun. Panel surya bergaransi performa 25 tahun; inverter hybrid 5-10 tahun tergantung merek dan model. Seluruh instalasi listrik dilakukan oleh teknisi kami mengikuti standar pengamanan K3 — dari proteksi kabel hingga pembumian — karena sirkuit EV charger menuntut disiplin instalasi yang lebih tinggi dibanding sirkuit rumah biasa.",
    },
    {
      type: "cta",
      text: "Punya mobil listrik atau sedang merencanakan membelinya? Lihat detail lengkap paket EV charging terintegrasi — spesifikasi charger, produksi per paket, dan simulasi penghematan — di halaman khusus EV charging kami.",
      href: "/ev-charging",
      label: "Lihat Paket EV Charging",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal PLTS + EV",
      items: [
        {
          q: "Apakah saya harus pasang panel surya dulu sebelum bisa pasang charger EV?",
          a: "Tidak. Paket EV Home Charger Only (Rp 25 juta) memasang charger AC 7,2 kW yang terhubung ke listrik PLN rumah Anda — langsung terpakai hari itu juga. Panel surya bisa ditambahkan kapan saja di kemudian hari; survei awal kami akan menilai panel listrik rumah Anda apakah sudah siap menerima charger.",
        },
        {
          q: "Berapa kWh yang dibutuhkan charging EV per bulan?",
          a: "Model simulasi kami memakai profil EV kota: ± 14,4 kWh per hari (dua sesi @ 7,2 kWh) atau 432 kWh per bulan, setara biaya PLN ± Rp 624 ribu per bulan pada tarif acuan Rp 1.444,7/kWh. Pemakaian aktual Anda dihitung ulang saat survei karena setiap profil pemakaian kendaraan berbeda.",
        },
        {
          q: "Apakah charging EV malam hari tetap bisa?",
          a: "Tentu bisa — energi berasal dari PLN atau dari baterai rumah bila sistem Anda memilikinya. Namun strategi paling hemat adalah memindahkan sesi utama ke siang hari saat panel memproduksi, karena malam hari energi surya hanya tersedia lewat baterai yang kapasitasnya terbatas.",
        },
        {
          q: "Apakah satu paket 5,2 kWp cukup untuk EV dan rumah sekaligus?",
          a: "Untuk kebutuhan charging model kami (± 15,6 kWh produksi/hari vs 14,4 kWh kebutuhan charging), kapasitas 5,2 kWp nyaris habis untuk EV saja. Bila rumah Anda juga berbeban besar, paket 7,8 atau 10,4 kWp lebih tepat — survei gratis kami mengaudit beban rumah dan mobil sekaligus untuk menentukan kapasitas yang benar.",
        },
        {
          q: "Bagaimana dengan garansi sistemnya?",
          a: "Panel surya bergaransi performa 25 tahun, inverter hybrid 5-10 tahun tergantung merek dan model, instalasi dan charger EV masing-masing 2 tahun — seluruhnya didukung PT. Jaya Mandiri Smart Energy dan terdokumentasi resmi dalam perjanjian.",
        },
        {
          q: "Apakah charging EV membuat tagihan PLN membengkak?",
          a: "Tanpa panel surya, charging 432 kWh/bulan menambah ± Rp 624 ribu ke tagihan PLN Anda (simulasi tarif acuan). Dengan PLTS terintegrasi dan strategi charging siang hari, simulasi kami menunjukkan sekitar 70% biaya itu ter-offset oleh produksi surya — mobil listrik tetap terisi tanpa tagihan yang membengkak drastis.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "Net Metering PLN untuk PLTS Atap",
          href: "/artikel/net-metering-pln",
          desc: "Kenapa self-consumption siang hari makin bernilai di aturan terkini",
        },
        {
          label: "Cara Kerja Panel Surya: Panduan Pemula",
          href: "/artikel/cara-kerja-plts-panduan-pemula",
          desc: "Fondasi teknis sistem PLTS sebelum menambah EV charger",
        },
        {
          label: "Cara Menghitung Kebutuhan Baterai",
          href: "/artikel/cara-menghitung-kebutuhan-baterai",
          desc: "Kapasitas baterai untuk malam hari dan backup rumah",
        },
      ],
    },
  ],
  relatedSlugs: [
    "net-metering-pln",
    "cara-kerja-plts-panduan-pemula",
    "cara-menghitung-kebutuhan-baterai",
  ],
};
