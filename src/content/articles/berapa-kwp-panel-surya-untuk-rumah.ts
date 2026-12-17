import type { Article } from "./types";

export const article: Article = {
  slug: "berapa-kwp-panel-surya-untuk-rumah",
  title: "Berapa kWp Panel Surya untuk Rumah? Panduan Menghitung Kebutuhan",
  description:
    "Berapa kWp panel surya untuk rumah? Hitung dari konsumsi kWh harian ÷ 3 — lengkap tabel daya perangkat, contoh hitungan tiga profil rumah, dan padanan paket.",
  category: "Panduan Teknis",
  date: "2026-09-23",
  // 2026-09-24: label asumsi skenario tarif + pemanfaatan energi (audit Round 8).
  // 2026-12-10: pendalaman konten — tambah tabel contoh hitungan tiga profil
  // rumah, bagian kesalahan umum menentukan kapasitas, blok FAQ, tautan baru
  // (kalkulator PLTS, panduan pemula).
  updated: "2026-12-17",
  readingMinutes: 9,
  keyTakeaways: [
    "Kapasitas PLTS rumah ditentukan oleh konsumsi listrik harian (kWh), bukan oleh luas atap atau daya langganan semata.",
    "Di Jambi, 1 kWp menghasilkan sekitar 3 kWh per hari — dari parameter desain PSH 3,75 jam dikali efisiensi sistem 80%.",
    "Rumus cepat: kebutuhan kWp = kWh harian ÷ 3, lalu bulatkan ke atas ke paket terdekat.",
    "Rumah dengan daya 900 VA umumnya cukup paket 1,3–3,25 kWp; daya 1300–2200 VA biasanya cocok dengan 3,25–5,2 kWp; 3500–5500 VA dengan 5,2–7,15 kWp.",
    "Kapasitas panel hanyalah satu sisi: inverter harus menutup beban puncak, dan rencana masa depan (AC baru, pompa, mobil listrik) sebaiknya masuk hitungan sejak awal.",
  ],
  blocks: [
    {
      type: "p",
      text: "Berapa kWp panel surya yang dibutuhkan rumah saya? Pertanyaan ini hampir selalu menjadi pembuka dalam konsultasi PLTS — dan jawabannya tidak bisa satu angka untuk semua rumah. Kapasitas yang tepat ditentukan oleh konsumsi listrik harian Anda, bukan luas atap, bukan pula daya langganan semata. Rumah tetangga Anda yang terlihat serupa bisa saja membutuhkan kapasitas dua kali lipat karena pola pemakaiannya berbeda. Kabar baiknya, menghitungnya tidak sulit: cukup tiga langkah yang bisa Anda kerjakan sendiri di rumah — dan di akhir artikel kami sediakan contoh hitungan lengkap untuk tiga profil rumah yang berbeda.",
    },
    { type: "h2", text: "Beda kWp dan kWh: Pahami Dulu Ini" },
    {
      type: "p",
      text: "kWp (kilowatt-peak) adalah kapasitas puncak pembangkit — jumlah panel yang Anda pasang. kWh (kilowatt-hour) adalah energi yang benar-benar dihasilkan atau terpakai. Acuan desain kami untuk Jambi memakai Peak Sun Hours 3,75 jam per hari dan efisiensi sistem sekitar 80%, sehingga tiap 1 kWp panel menghasilkan kira-kira 3 kWh per hari (3,75 × 0,8 ≈ 3). Dengan panel 740 Wp per unit: 2 panel = 1,48 kWp ≈ 4,4 kWh/hari, sedangkan 8 panel = 5,92 kWp ≈ 17,8 kWh/hari.",
    },
    { type: "h2", text: "Langkah 1: Audit Beban — Daftar Semua Perangkat" },
    {
      type: "p",
      text: "Ambil kertas atau lembar kerja, lalu daftarkan setiap perangkat listrik di rumah: dayanya (cek label di bagian belakang alat atau buku manual) dan perkiraan jam pemakaian per hari. Tabel berikut berisi daya khas perangkat rumah tangga sebagai titik awal:",
    },
    {
      type: "table",
      caption: "Daya khas perangkat listrik rumah tangga",
      headers: ["Perangkat", "Daya Khas", "Contoh Pemakaian/Hari", "Perkiraan kWh/Hari"],
      rows: [
        ["AC split 1 PK", "±750 W", "4–6 jam", "3,0–4,5 kWh"],
        ["AC split 2 PK", "±1.500 W", "4–6 jam", "6,0–9,0 kWh"],
        ["Kulkas 2 pintu", "±100–200 W", "24 jam (kompresor siklik)", "1,2–2,4 kWh"],
        ["Mesin cuci", "±350–500 W", "1 jam", "0,35–0,5 kWh"],
        ["Pompa air", "±250–750 W", "0,5–1 jam", "0,15–0,75 kWh"],
        ["TV LED", "±50–100 W", "4–6 jam", "0,2–0,6 kWh"],
        ["Lampu LED (10 titik)", "±5–15 W per titik", "5–6 jam", "0,25–0,9 kWh"],
        ["Setrika", "±300–500 W", "0,5 jam", "0,15–0,25 kWh"],
      ],
    },
    {
      type: "note",
      title: "Catatan",
      text: "Daya di atas adalah perkiraan umum. Selalu utamakan angka pada label perangkat Anda — terutama untuk AC inverter yang daya aktualnya berubah-ubah mengikuti beban pendinginan.",
    },
    { type: "h2", text: "Langkah 2: Jumlahkan Kebutuhan kWh per Hari" },
    {
      type: "p",
      text: "Contoh rumah dengan daya 900 VA: satu AC 1 PK dipakai 4 jam (3 kWh), kulkas (1,5 kWh), TV dan lampu (0,8 kWh), serta pompa air (0,2 kWh). Totalnya sekitar 5,5 kWh per hari. Untuk rumah 1300–2200 VA dengan dua AC plus perangkat lain, kebutuhan umumnya berada di kisaran 8–14 kWh per hari.",
    },
    { type: "h2", text: "Langkah 3: Bagi dengan Produksi per kWp" },
    {
      type: "p",
      text: "Kebutuhan kWp = kWh harian ÷ 3 (produksi per kWp di Jambi). Dari contoh di atas: 5,5 ÷ 3 ≈ 1,83 kWp — bulatkan ke atas ke paket terdekat, yaitu 2,96 kWp atau 4 panel 740 Wp. Sebelum memutuskan, pertimbangkan juga beberapa hal berikut:",
    },
    {
      type: "ul",
      items: [
        "Rencana ke depan: akan menambah AC, pompa, atau berencana membeli mobil listrik? Hitung kebutuhan masa depan sejak awal agar kapasitas tidak cepat kurang.",
        "Kondisi atap: bayangan pohon atau orientasi yang kurang ideal menurunkan produksi — kapasitas perlu dikompensasi atau titik pasang dipindahkan.",
        "Tujuan pemasangan: menutup seluruh tagihan atau hanya sebagian? Sistem hybrid bisa dirancang bertahap mengikuti anggaran.",
      ],
    },
    { type: "h2", text: "Contoh Hitungan: Tiga Profil Rumah yang Berbeda" },
    {
      type: "p",
      text: "Supaya rumusnya makin melekat, berikut contoh hitungan untuk tiga profil rumah yang paling sering kami temui — dari rumah kecil 900 VA sampai rumah keluarga besar 2200 VA:",
    },
    {
      type: "table",
      caption: "Contoh hitungan kebutuhan kWp untuk tiga profil rumah (produksi memakai parameter desain 1 kWp ± 3 kWh/hari)",
      headers: ["Profil Rumah", "Konsumsi/Hari", "Hitungan", "Paket Terdekat", "Estimasi Produksi"],
      rows: [
        ["Rumah 900 VA — satu AC, kulkas, pompa", "± 5,5 kWh", "5,5 ÷ 3 ≈ 1,83 kWp", "2,6 kWp (4 panel)", "± 7,8 kWh/hari"],
        ["Rumah 1300 VA — dua AC, keluarga kecil", "± 9 kWh", "9 ÷ 3 = 3 kWp", "3,25 kWp (5 panel)", "± 9,8 kWh/hari"],
        ["Rumah 2200 VA — tiga AC, pompa, keluarga besar", "± 14 kWh", "14 ÷ 3 ≈ 4,67 kWp", "5,2 kWp (8 panel)", "± 15,6 kWh/hari"],
      ],
    },
    {
      type: "p",
      text: "Harga paketnya berturut-turut Rp 43,6 juta, Rp 50,2 juta, dan Rp 77,6 juta — sudah termasuk PPN 11% dan instalasi. Perhatikan polanya: pada ketiga profil, estimasi produksi paket selalu berada sedikit di atas konsumsi harian, karena pembulatan ke atas memang disengaja — lebih aman sedikit berlebih daripada terus kekurangan. Untuk mempercepat hitungan seperti di atas tanpa kertas-kertas, Anda juga bisa memakai kalkulator PLTS kami.",
    },
    { type: "h2", text: "Padanan Daya PLN dengan Kapasitas PLTS" },
    {
      type: "p",
      text: "Jika audit beban terasa merepotkan, daya langganan PLN bisa dipakai sebagai patokan kasar yang cukup berguna:",
    },
    {
      type: "table",
      caption: "Patokan kapasitas PLTS berdasarkan daya langganan PLN",
      headers: ["Daya PLN", "Konsumsi Tipikal", "Rekomendasi Kapasitas", "Jumlah Panel 740 Wp", "Estimasi Produksi/Hari"],
      rows: [
        ["900 VA", "3–8 kWh", "1,3–3,25 kWp", "2–5 panel", "±3,9–9,8 kWh"],
        ["1300–2200 VA", "6–14 kWh", "3,25–5,2 kWp", "5–8 panel", "±9,8–15,6 kWh"],
        ["3500–5500 VA", "12–20 kWh", "5,2–7,15 kWp", "8–11 panel", "±15,6–21,5 kWh"],
      ],
    },
    {
      type: "p",
      text: "Angka produksi dihitung dari PSH Jambi 3,75 jam dikali efisiensi sistem 80%. Perlu dicatat: pada sistem hybrid, surya bekerja berdampingan dengan PLN — produksi siang hari memangkas tagihan, sementara PLN tetap tersedia di malam hari atau saat cuaca buruk.",
    },
    { type: "h2", text: "Jangan Terlewat: Kapasitas Inverter dan Baterai" },
    {
      type: "p",
      text: "Kapasitas inverter harus mampu memikul beban puncak yang menyala bersamaan, bukan sekadar mengikuti kWp panel. Untuk rumah satu fase tersedia inverter hybrid kelas 3,6/6/8/10 kW; beban besar atau instalasi tiga fase memakai kelas 10/15/20 kW. Sementara itu baterai — jika Anda menginginkan backup malam hari — dihitung dari kebutuhan malam dibagi kedalaman pelepasan (DoD) baterai LiFePO4 80–90%, dalam satuan unit 4,8 kWh (Rp 15,1 juta per unit). Perhitungan lengkapnya kami bahas di artikel Cara Menghitung Kebutuhan Baterai.",
    },
    { type: "h2", text: "Kesalahan Umum dalam Menentukan Kapasitas PLTS" },
    {
      type: "p",
      text: "Lima kesalahan berikut paling sering membuat hasil hitungan meleset dari kebutuhan nyata — dan semuanya mudah dihindari:",
    },
    {
      type: "ul",
      items: [
        "Menyamakan daya langganan dengan konsumsi — 1300 VA bukan berarti memakai 1,3 kWh setiap jam; yang menentukan kapasitas PLTS adalah kWh yang benar-benar terpakai per hari.",
        "Menghitung hanya beban siang atau hanya malam — audit harus menutup 24 jam penuh, termasuk kulkas yang bekerja siklik seharian dan lampu yang menyala di malam hari.",
        "Mengabaikan rencana masa depan — menambah AC, pompa air, atau beralih ke mobil listrik sebaiknya masuk hitungan sejak awal, karena menambah kapasitas kemudian umumnya lebih mahal per kWp daripada sekali pasang.",
        "Memaksakan kapasitas melebihi atap — bila luas atap terbatas, opsi carport atau kanopi dan penataan prioritas beban harus masuk desain sejak survei, bukan setelah panel dibeli.",
        "Lupa bahwa inverter menentukan beban puncak — jumlah panel yang banyak tidak serta-merta berarti seluruh rumah bisa menyala bersamaan; kapasitas inverter (3,6–10 kW satu fase) mengikuti total beban serentak, dan baterai menutup kebutuhan malam.",
      ],
    },
    { type: "h2", text: "Dari Hitungan ke Paket yang Tersedia" },
    {
      type: "p",
      text: "Paket PLTS rumah tangga tersedia dalam beberapa pilihan kapasitas — 1,3, 2,6, 3,25, hingga 5,2 kWp — lengkap dengan inverter hybrid, struktur mounting, proteksi, instalasi, dan garansi. Setelah menghitung kebutuhan seperti di atas, tinggal memilih paket yang paling dekat di atas angka Anda. Jika ragu di antara dua paket, prinsipnya sederhana: lebih baik sedikit lebih besar daripada terus menyesal karena produksi kurang menutup kebutuhan.",
    },
    {
      type: "cta",
      text: "Sudah punya angka kebutuhan kWh rumah Anda? Bandingkan dengan daftar paket PLTS rumah tangga kami — kapasitas, jumlah panel, dan harganya tercantum lengkap, sudah termasuk PPN serta instalasi.",
      href: "/harga-panel-surya-jambi",
      label: "Lihat Harga Paket PLTS Jambi",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal Kebutuhan kWp Panel Surya",
      items: [
        {
          q: "Cukupkah 1 kWp untuk rumah saya?",
          a: "1 kWp menghasilkan ± 3 kWh per hari (parameter desain kami untuk Jambi) — cukup untuk beban ringan seperti lampu, kipas, TV, dan charger. Rumah dengan AC yang menyala berjam-jam umumnya butuh minimal 2,6 kWp; lakukan audit beban untuk memastikannya.",
        },
        {
          q: "Apakah daya langganan PLN harus dinaikkan saat memasang PLTS?",
          a: "Tidak perlu. Sistem hybrid dipasang di sisi beban rumah dan bekerja berdampingan dengan PLN — surya memasok siang hari, PLN tetap mengisi malam hari. Daya langganan Anda tetap berfungsi sebagaimana adanya untuk kebutuhan malam dan cuaca buruk.",
        },
        {
          q: "Bolehkah kapasitas PLTS melebihi daya langganan PLN?",
          a: "Boleh — kWp mengukur kapasitas pembangkit, bukan daya tarik dari jaringan. Produksi surya langsung memasok peralatan rumah saat itu, sehingga tidak menambah beban pada langganan. Yang menjaga keamanan adalah pemilihan inverter dan proteksi yang sesuai standar instalasi.",
        },
        {
          q: "Lebih baik sedikit kekurangan atau kelebihan kapasitas?",
          a: "Sedikit lebih besar hampir selalu lebih aman: produksi menurun saat mendung dan kebutuhan cenderung bertambah seiring waktu (AC baru, perangkat tambahan). Kelebihan yang besar tanpa baterai hanya terbuang karena tidak terpakai — karenanya audit beban tetap menjadi titik awal terbaik.",
        },
        {
          q: "Bagaimana kalau atap saya tidak cukup luas?",
          a: "Paket kecil seperti 1,48 kWp hanya membutuhkan 2 panel 740 Wp yang muat di sebagian atap rumah. Bila kebutuhan lebih besar dari luas atap, tersedia opsi kanopi carport sebagai titik pemasangan alternatif — survei lokasi akan menilai kelayakan dan tata letak terbaiknya.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "Cara Menghitung Kebutuhan Baterai PLTS",
          href: "/artikel/cara-menghitung-kebutuhan-baterai",
          desc: "Menentukan kapasitas baterai LiFePO4 untuk malam hari dan backup",
        },
        {
          label: "Berapa Produksi 1 kWp Panel Surya?",
          href: "/artikel/berapa-produksi-1-kwp-panel-surya",
          desc: "Faktor-faktor yang memengaruhi output per kWp di Jambi",
        },
        {
          label: "Biaya Pasang PLTS Rumah di Jambi",
          href: "/artikel/biaya-pasang-plts-rumah-jambi",
          desc: "Rincian komponen biaya dan estimasi balik modal",
        },
        {
          label: "Kalkulator PLTS",
          href: "/kalkulator-plts",
          desc: "Hitung cepat kebutuhan kapasitas dan estimasi biaya sistem",
        },
        {
          label: "Cara Kerja PLTS: Panduan Pemula",
          href: "/artikel/cara-kerja-plts-panduan-pemula",
          desc: "Pahami alur energi sistem sebelum menentukan kapasitas",
        },
      ],
    },
  ],
  relatedSlugs: [
    "biaya-pasang-plts-rumah-jambi",
    "cara-menghitung-kebutuhan-baterai",
    "berapa-produksi-1-kwp-panel-surya",
    "cara-kerja-plts-panduan-pemula",
  ],
};
