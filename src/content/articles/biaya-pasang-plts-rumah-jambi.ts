import type { Article } from "./types";

export const article: Article = {
  slug: "biaya-pasang-plts-rumah-jambi",
  title: "Biaya Pasang PLTS Rumah di Jambi: Komponen Biaya & Cara Menghitungnya",
  description:
    "Biaya pasang PLTS rumah di Jambi: rincian komponen, tiga langkah hitung kebutuhan, simulasi biaya untuk tiga profil rumah, dan estimasi balik modalnya.",
  category: "Biaya & Harga",
  date: "2026-09-23",
  // 2026-09-24: label asumsi skenario tarif + pemanfaatan energi (audit Round 8).
  // 2026-12-10: pendalaman konten — tambah tabel simulasi tiga profil rumah,
  // bagian alternatif anggaran (mulai tanpa baterai / sewa), blok FAQ, tautan
  // baru (sewa PLTS, panduan pemula), acuan tarif tunggal Rp 1.444,7/kWh.
  updated: "2026-12-17",
  readingMinutes: 10,
  keyTakeaways: [
    "Biaya pasang PLTS mencakup panel, inverter, baterai (opsional), mounting, kabel, proteksi, serta jasa survei dan instalasi — paket rumah 1,48–5,92 kWp berharga Rp 30,3–77,6 juta, sudah termasuk PPN 11%.",
    "Mulai dari audit beban: kalikan daya tiap perangkat dengan jam pemakaian untuk mendapat kebutuhan kWh per hari, lalu bagi 3 untuk mendapat kWp.",
    "Rumah dengan daya 900 VA umumnya cukup paket 1,3–3,25 kWp; daya 1300–2200 VA cocok dengan 3,25–5,2 kWp.",
    "Baterai LiFePO4 4,8 kWh dihargai Rp 15,1 juta per unit — bisa ditunda dan ditambah bertahap pada sistem hybrid, atau diganti skema sewa bila anggaran terbatas.",
    "Simulasi balik modal PLTS rumah tangga 2,6–5,2 kWp ± 9–11 tahun (profil campuran + baterai), sementara panel bergaransi performa 25 tahun.",
  ],
  blocks: [
    {
      type: "p",
      text: "Berapa biaya pasang PLTS untuk rumah di Jambi? Ini pertanyaan pertama yang muncul di hampir setiap diskusi dengan pemilik rumah — dan jawaban yang jujur selalu bergantung pada dua hal: berapa besar listrik yang Anda pakai, dan konfigurasi sistem seperti apa yang Anda pilih. Sebagai gambaran, paket rumah tangga di katalog kami bergerak dari Rp 30,3 juta (1,48 kWp) hingga Rp 77,6 juta (5,92 kWp) — sudah termasuk PPN dan instalasi. Yang bisa dijelaskan dengan pasti adalah struktur biayanya: komponen apa saja yang Anda bayar, cara menghitung kebutuhan, dan kapan kira-kira investasi kembali modal — dibahas di artikel ini langkah demi langkah, lengkap simulasi tiga profil rumah.",
    },
    { type: "h2", text: "Yang Anda Bayar: Rincian Komponen Biaya" },
    {
      type: "p",
      text: "Biaya pasang PLTS bukanlah harga panel dikalikan jumlah unit. Berikut komponen yang membentuk angka akhir:",
    },
    {
      type: "table",
      caption: "Struktur biaya pemasangan PLTS rumah",
      headers: ["Komponen", "Penjelasan", "Sifat Biaya"],
      rows: [
        [
          "Panel surya 650 Wp",
          "Sumber energi utama; jumlah unit menyesuaikan target kWp",
          "Wajib — proporsional terhadap kapasitas",
        ],
        [
          "Inverter hybrid",
          "Inverter hybrid 1 fase (3,6/6/8/10 kW) untuk rumah; inverter 3 fase (10/15/20 kW) untuk beban besar",
          "Wajib — menyesuaikan beban puncak rumah",
        ],
        [
          "Baterai LiFePO4 48V 100Ah",
          "4,8 kWh per unit (Rp 15,1 juta); untuk kebutuhan malam hari dan backup saat listrik padam",
          "Opsional pada sistem hybrid — bisa ditambah belakangan",
        ],
        [
          "Mounting dan kabel",
          "Rangka atap, jalur kabel DC-AC, dan konektor MC4",
          "Wajib — mengikuti jumlah panel dan tata letak atap",
        ],
        [
          "Proteksi (MCB DC, SPD, grounding)",
          "Melindungi sistem dari beban lebih dan gangguan surja",
          "Wajib — satu set per sistem",
        ],
        [
          "Survei, desain, instalasi, commissioning",
          "Dari survei lokasi sampai sistem dinyalakan dan teruji",
          "Sekali di awal — menentukan performa jangka panjang",
        ],
      ],
    },
    {
      type: "p",
      text: "Semua paket PLTS rumah tangga di situs kami sudah memasukkan seluruh komponen di atas termasuk PPN 11%, sehingga angka yang Anda lihat adalah angka final — tidak ada biaya tambahan yang muncul di tengah pengerjaan.",
    },
    { type: "h2", text: "Langkah 1: Hitung Konsumsi Listrik Rumah" },
    {
      type: "p",
      text: "Biaya paling akurat selalu berawal dari audit beban: daftarkan seluruh perangkat listrik, dayanya, dan estimasi jam pemakaian per hari. Contoh untuk rumah dengan daya langganan 900 VA:",
    },
    {
      type: "table",
      caption: "Contoh audit beban rumah 900 VA",
      headers: ["Perangkat", "Daya Khas", "Pemakaian", "Perkiraan kWh/Hari"],
      rows: [
        ["AC split 1 PK", "±750 W", "4 jam", "3,0 kWh"],
        ["Kulkas", "±100–150 W", "24 jam (kompresor siklik)", "±1,5 kWh"],
        ["TV dan lampu LED", "±100–200 W total", "5 jam", "±0,8 kWh"],
        ["Pompa air", "±250–500 W", "0,5 jam", "±0,2 kWh"],
      ],
    },
    {
      type: "p",
      text: "Totalnya sekitar 5,5 kWh per hari. Panduan lengkap audit beban — termasuk daftar daya khas perangkat lain seperti mesin cuci dan setrika — kami bahas tuntas di artikel Berapa kWp Panel Surya untuk Rumah.",
    },
    { type: "h2", text: "Langkah 2: Konversi Kebutuhan menjadi Kapasitas (kWp)" },
    {
      type: "p",
      text: "Di Jambi, 1 kWp panel menghasilkan sekitar 3 kWh per hari — dari parameter desain PSH 3,75 jam dikali efisiensi sistem 80%. Maka kapasitas yang dibutuhkan = kebutuhan harian dibagi 3. Dari contoh di atas: 5,5 kWh ÷ 3 ≈ 1,83 kWp, dibulatkan ke paket terdekat di atasnya yaitu 2,6 kWp (4 panel 650 Wp). Sebagai patokan umum: rumah 900 VA cukup dengan paket 1,3–3,25 kWp, sementara 1300–2200 VA umumnya cocok dengan 3,25–5,2 kWp.",
    },
    { type: "h2", text: "Langkah 3: Putuskan Kebutuhan Baterai" },
    {
      type: "p",
      text: "Baterai adalah komponen dengan pengaruh biaya terbesar setelah panel — Rp 15,1 juta per unit 4,8 kWh. Pada sistem hybrid, Anda bebas memilih: tanpa baterai (surya memasok siang hari, PLN mengambil alih malam hari), atau dengan baterai untuk menikmati listrik surya di malam hari sekaligus backup saat PLN padam. Kapasitas dihitung per unit 4,8 kWh (LiFePO4 48V 100Ah); sebagai acuan, kebutuhan baterai pada sistem hybrid umumnya sekitar kWp × 3,75 jam, dibulatkan ke kelipatan 4,8 kWh. Karena baterai LiFePO4 aman digunakan hingga kedalaman pelepasan (DoD) 80–90%, kapasitas terpakai per unit sekitar 3,8–4,3 kWh.",
    },
    {
      type: "note",
      title: "Bisa mulai tanpa baterai?",
      text: "Bisa. Sistem hybrid dirancang moduler — pasang panel dan inverter lebih dulu, lalu tambahkan unit baterai 4,8 kWh (Rp 15,1 juta per unit) kapan pun anggaran tersedia tanpa membongkar instalasi utama.",
    },
    { type: "h2", text: "Simulasi Biaya untuk Tiga Profil Rumah" },
    {
      type: "p",
      text: "Supaya struktur biaya terasa nyata, berikut simulasi untuk tiga profil rumah yang paling sering kami temui — estimasi produksi memakai parameter desain 1 kWp ± 3 kWh/hari (angka simulasi):",
    },
    {
      type: "table",
      caption: "Simulasi biaya pasang PLTS untuk tiga profil rumah (harga sudah termasuk PPN dan instalasi)",
      headers: ["Profil Rumah", "Konsumsi Listrik", "Paket Terdekat", "Harga Terpasang", "Estimasi Produksi/Hari"],
      rows: [
        ["Rumah 900 VA — satu AC (contoh audit di atas)", "± 5,5 kWh/hari", "2,96 kWp (4 panel)", "Rp 43,6 juta", "± 8,9 kWh"],
        ["Rumah 1300 VA — dua AC", "± 9 kWh/hari", "3,25 kWp (5 panel)", "Rp 50,2 juta", "± 9,8 kWh"],
        ["Rumah 2200 VA — keluarga besar, pompa air", "± 14 kWh/hari", "5,92 kWp (8 panel)", "Rp 77,6 juta", "± 17,8 kWh"],
      ],
    },
    {
      type: "p",
      text: "Pada ketiganya estimasi produksi melebihi konsumsi harian — pembulatan ke atas memang disengaja. Berapa yang menjadi penghematan dihitung dengan rumus kami: min(produksi surya, pemakaian) × tingkat pemanfaatan (50–90% sesuai profil beban) × tarif listrik. Contoh rumah 900 VA di atas dengan profil campuran (pemanfaatan 80%) dan tarif acuan Rp 1.444,7/kWh: min(7,8; 5,5) × 0,8 × Rp 1.444,7 ≈ Rp 6.357 per hari atau ± Rp 190 ribu per bulan — simulasi yang bisa Anda cek ulang sendiri.",
    },
    { type: "h2", text: "Estimasi Penghematan dan Balik Modal" },
    {
      type: "p",
      text: "Pada tarif acuan Rp 1.444,7/kWh (R-1 1300 VA ke atas, non-subsidi), rumah 2200 VA pada profil yang sama menghemat lebih besar: min(14; 15,6) × 0,8 × Rp 1.444,7 ≈ Rp 485 ribu per bulan. Simulasi internal kami menunjukkan balik modal PLTS rumah tangga 2,6–5,2 kWp tercapai dalam ± 9–11 tahun pada profil beban campuran plus baterai — sementara panelnya sendiri bergaransi performa 25 tahun. Artinya, lebih dari separuh masa garansi panel menghasilkan listrik dengan biaya operasional sangat rendah — perawatan berkala seperti pembersihan panel tetap perlu dianggarkan. Untuk usaha dengan beban siang hari besar (pemanfaatan hingga 90%), simulasi balik modalnya sekitar 8–9 tahun.",
    },
    {
      type: "note",
      title: "Angka bersifat estimasi",
      text: "Penghematan aktual bergantung pada pola pemakaian, cuaca, arah atap, dan kebersihan panel. Gunakan angka di atas sebagai kerangka berpikir, bukan janji hasil.",
    },
    { type: "h2", text: "Biaya Setelah Pemasangan" },
    {
      type: "p",
      text: "PLTS nyaris tanpa biaya operasional: tidak ada bahan bakar dan sedikit komponen bergerak. Yang perlu dianggarkan hanyalah pembersihan panel secara berkala — terutama di musim hujan Jambi saat debu dan lumut lebih cepat menempel — serta pemeriksaan berkala untuk memastikan produksi tetap optimal. Pekerjaan semacam ini bisa Anda lakukan sendiri atau memanfaatkan layanan maintenance khusus PLTS.",
    },
    { type: "h2", text: "Kalau Anggaran Belum Cukup: Mulai Tanpa Baterai atau Sewa" },
    {
      type: "p",
      text: "Tidak semua pemilik rumah siap mengeluarkan Rp 43,6 juta sekaligus — dan itu tidak harus menjadi penghalang. Ada dua jalan yang tetap masuk akal. Pertama, mulai hybrid tanpa baterai: panel dan inverter dipasang lebih dulu, lalu unit baterai 4,8 kWh (Rp 15,1 juta) ditambahkan belakangan sesuai anggaran — tanpa membongkar instalasi utama. Kedua, sewa: tersedia mulai Rp 850 ribu per bulan untuk 1 kWp (harga paket cash ÷ 36) dengan biaya instalasi awal Rp 2 juta (tier 1–3 kWp) yang bisa dicicil dua bulan, kontrak minimum 12 bulan, maintenance ditanggung penyedia, dan opsi dual-mode sewa-ke-beli — dibahas tuntas di artikel Sewa PLTS Jambi.",
    },
    { type: "h2", text: "Cara Mendapatkan Angka Akurat untuk Rumah Anda" },
    {
      type: "p",
      text: "Semua perhitungan di atas adalah kerangka. Angka final ditentukan oleh survei: kondisi atap, arah hadap, bayangan, dan posisi panel distribusi di rumah Anda. Karena itu setiap paket kami sudah mencakup survei dan desain — bukan sekadar jual komponen — sehingga kapasitas yang terpasang benar-benar sesuai kebutuhan, tidak kurang dan tidak berlebihan.",
    },
    {
      type: "cta",
      text: "Lihat daftar paket PLTS rumah tangga beserta kapasitas dan rincian harganya — semuanya sudah termasuk PPN, survei, instalasi, dan garansi resmi.",
      href: "/harga-panel-surya-jambi",
      label: "Lihat Harga Paket PLTS Jambi",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal Biaya Pasang PLTS Rumah",
      items: [
        {
          q: "Berapa total biaya pasang PLTS untuk rumah di Jambi?",
          a: "Paket rumah tangga berkisar Rp 30,3 juta (1,48 kWp / 2 panel) hingga Rp 77,6 juta (5,92 kWp / 8 panel) — sudah termasuk PPN 11%, survei, instalasi, commissioning, dan garansi. Kapasitas yang tepat ditentukan konsumsi kWh harian rumah Anda, bukan daya langganan semata.",
        },
        {
          q: "Apakah saya harus membeli baterai sejak awal?",
          a: "Tidak, bila memilih sistem hybrid. Baterai bisa ditambah belakangan per unit 4,8 kWh (Rp 15,1 juta per unit, garansi 5–10 tahun) tanpa membongkar instalasi utama. Sebaliknya, pada sistem off-grid baterai wajib sejak awal karena tidak ada jaringan PLN sebagai cadangan.",
        },
        {
          q: "Berapa penghematan bulanan yang realistis?",
          a: "Rumus kami: min(produksi surya, pemakaian) × tingkat pemanfaatan (50–90% sesuai profil beban) × tarif. Untuk rumah 900 VA dengan profil campuran, simulasi menunjukkan ± Rp 190 ribu per bulan. Angka aktual bergantung pola pemakaian dan kondisi atap Anda — survei memberi angka yang spesifik.",
        },
        {
          q: "Apakah tagihan PLN bisa nol setelah PLTS terpasang?",
          a: "Pada sistem hybrid, PLN tetap terhubung sebagai cadangan, jadi tagihan biasanya tinggal menutup kebutuhan malam hari dan sisa pemakaian. Sejak Permen ESDM No. 2/2024, kelebihan energi yang dikirim ke jaringan juga tidak lagi diperhitungkan untuk pelanggan PLTS atap baru — detailnya kami bahas di artikel Net Metering PLN.",
        },
        {
          q: "Berapa lama investasi balik modal?",
          a: "Simulasi internal menunjukkan ± 9–11 tahun untuk rumah 2,6–5,2 kWp pada profil beban campuran plus baterai. Karena panel bergaransi performa 25 tahun, sebagian besar masa pakai setelah balik modal menghasilkan listrik dengan biaya operasional sangat rendah.",
        },
        {
          q: "Apakah ada biaya tersembunyi setelah pemasangan?",
          a: "Tidak ada bahan bakar dan biaya operasional rutin. Yang perlu dianggarkan hanya perawatan — utamanya pembersihan panel, khususnya di musim hujan. Instalasi kami sendiri digaransi pekerjaan 2 tahun, dan panel, inverter, serta baterai punya garansi produk masing-masing.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "Berapa kWp Panel Surya untuk Rumah?",
          href: "/artikel/berapa-kwp-panel-surya-untuk-rumah",
          desc: "Panduan lengkap audit beban untuk menentukan kapasitas PLTS",
        },
        {
          label: "Harga Panel Surya di Jambi: Faktor-Faktor yang Mempengaruhi Biaya",
          href: "/artikel/harga-panel-surya-jambi-faktor-biaya",
          desc: "Mengapa harga PLTS berbeda-beda dan cara membaca penawaran",
        },
        {
          label: "Sewa PLTS Jambi: Listrik Surya Tanpa Investasi Awal Besar",
          href: "/artikel/sewa-plts-jambi",
          desc: "Alternatif bila beli di depan belum memungkinkan",
        },
        {
          label: "Cara Kerja PLTS: Panduan Pemula",
          href: "/artikel/cara-kerja-plts-panduan-pemula",
          desc: "Pahami alur energi PLTS sebelum berinvestasi",
        },
        {
          label: "Layanan Maintenance PLTS",
          href: "/maintenance",
          desc: "Perawatan berkala agar produksi panel tetap optimal",
        },
      ],
    },
  ],
  relatedSlugs: [
    "harga-panel-surya-jambi-faktor-biaya",
    "berapa-kwp-panel-surya-untuk-rumah",
    "plts-hybrid-vs-off-grid",
    "sewa-plts-jambi",
  ],
};
