import type { Article } from "./types";

export const article: Article = {
  slug: "net-metering-pln",
  title: "Net Metering PLN untuk PLTS Atap: Status Terkini dan Dampaknya",
  description:
    "Net metering PLTS atap terkini: Permen ESDM 2/2024 hapus ekspor-impor listrik pelanggan baru, grand-fathering 10 tahun, dan dampaknya ke desain PLTS.",
  category: "Panduan Teknis",
  date: "2026-12-10",
  readingMinutes: 10,
  keyTakeaways: [
    "Sejak 31 Januari 2024, Permen ESDM No. 2/2024 menggantikan Permen ESDM 26/2021 — skema ekspor-impor listrik (net metering) tidak lagi berlaku untuk pelanggan PLTS atap baru.",
    "Pasal 13 Permen 2/2024: kelebihan energi listrik yang masuk ke jaringan PLN tidak diperhitungkan dalam penentuan tagihan pelanggan — kelebihan produksi tidak dijual ke PLN.",
    "Pelanggan lama tetap dilindungi: sistem PLTS atap yang telah beroperasi dengan persetujuan sebelum Permen berlaku tetap menikmati ekspor-impor selama 10 tahun sejak persetujuan (Pasal 47).",
    "Dampak terbesar ada di profil beban: PLTS untuk beban siang (bisnis, industri) nyaris tak terpengaruh; rumah tangga dominan malam perlu baterai agar produksi siang tidak terbuang.",
    "Desain yang benar pasca-2024: fokus self-consumption — kapasitas disesuaikan beban, jangan over-capacity, gunakan timer beban dan baterai.",
  ],
  blocks: [
    {
      type: "p",
      text: "Banyak pemilik rumah yang tertarik panel surya karena pernah mendengar cerita lama: kelebihan listrik surya bisa dijual atau dititipkan ke PLN dan diperhitungkan di tagihan. Aturan itu pernah benar-benar ada — tetapi sudah berubah sejak awal 2024. Artikel ini merangkum status terkini net metering untuk PLTS atap di Indonesia, apa artinya bagi pemilik sistem baru, dan bagaimana desain PLTS yang benar pasca aturan berubah. Pemahaman ini penting agar Anda tidak membeli kapasitas berlebih yang produksinya sia-sia.",
    },
    { type: "h2", text: "Kilas Balik: Bagaimana Aturannya Berevolusi" },
    {
      type: "ol",
      items: [
        "Era 2018-2019: kebijakan awal PLTS atap memberlakukan skema net metering penuh — listrik surya yang diekspor ke jaringan mengoffset kWh yang diimpor dari PLN dengan hitungan hampir satu banding satu.",
        "2021: Permen ESDM No. 26/2021 merapikan tata kelola PLTS atap (kapasitas hingga 500 kW tanpa izin usaha bagi pelanggan tertentu) dan mengatur mekanisme ekspor-impor energi dengan imbal energi berbasis kWh.",
        "31 Januari 2024: Permen ESDM No. 2/2024 berlaku, mencabut Permen 26/2021 — menghapus batasan kapasitas sekaligus skema ekspor-impor untuk pelanggan baru, dan menggantinya dengan sistem kuota pengembangan plus insentif pembebasan sebagian biaya.",
      ],
    },
    { type: "h2", text: "Isi Kunci Permen ESDM No. 2/2024" },
    {
      type: "p",
      text: "Tiga ketentuan yang paling relevan untuk pemilik atau calon pemilik PLTS atap:",
    },
    {
      type: "ul",
      items: [
        "Ekspor-impor dihapus untuk pelanggan baru (Pasal 13): kelebihan energi listrik dari sistem PLTS atap yang masuk ke jaringan pemegang IUPTLU (di praktiknya PLN) tidak diperhitungkan ke dalam penentuan jumlah tagihan listrik pelanggan. Artinya energi yang diekspor tidak dibayar dan tidak menutup kWh impor Anda.",
        "Grand-fathering 10 tahun (Pasal 47): pelanggan PLTS atap yang sistemnya sudah beroperasi dan terhubung sebelum Permen berlaku — atau yang sudah mendapat persetujuan namun belum beroperasi — tetap menikmati mekanisme ekspor-impor serta ketentuan biaya kapasitasnya selama 10 tahun sejak persetujuan diberikan.",
        "Kuota pengembangan (Pasal 7-11): jumlah PLTS atap yang bisa terhubung ke jaringan kini diatur lewat kuota yang disusun pemegang IUPTLU (PLN) untuk periode 5 tahun dan dirinci per tahun, lalu dievaluasi dan ditetapkan Direktur Jenderal Ketenagalistrikan — mempertimbangkan keandalan sistem tenaga listrik.",
      ],
    },
    {
      type: "note",
      title: "Insentif yang tetap ada",
      text: "Menghapus ekspor-impor bukan berarti semua manfaat hilang. Pemerintah membebaskan pelanggan PLTS atap dari sejumlah komponen biaya — di antaranya tidak dikenakan biaya sandar (capacity charge) seperti dijelaskan Kementerian ESDM saat peluncuran Permen ini. Regulasi dapat berubah lagi kapan saja; rujukan resmi terbarunya adalah dokumen Permen ESDM di JDIH Kementerian ESDM dan informasi resmi PLN untuk area layanan Anda.",
    },
    { type: "h2", text: "Apa Artinya bagi Pemilik PLTS Baru?" },
    {
      type: "p",
      text: "Praktisnya: setiap kWh yang panel Anda hasilkan hanya bernilai rupiah jika dipakai sendiri (self-consumption) atau disimpan di baterai untuk dipakai malam hari. kWh yang mengalir ke jaringan PLN tidak menghasilkan apa-apa. Karena itu kata kunci desain PLTS masa kini adalah pemakaian sendiri — dan inilah mengapa model simulasi di seluruh situs kami sejak awal memakai rumus penghematan = min(produksi surya, pemakaian listrik) × tingkat pemanfaatan × tarif, tanpa kompensasi ekspor. Rumus itu konsisten dengan regulasi terkini.",
    },
    {
      type: "p",
      text: "Dampaknya berbeda antar segmen pengguna. Bisnis dan industri dengan beban siang hampir tidak kehilangan apa pun: produksi surya terpakai langsung oleh beban yang menyala saat itu juga. Sebaliknya rumah tangga yang kosong seharian dan memakai listriknya di malam hari paling terdampak — produksi siang terbuang kecuali ditampung baterai. Kementerian ESDM sendiri mengakui dinamika ini saat meluncurkan Permen: PLTS atap untuk profil beban siang lebih cocok didorong.",
    },
    {
      type: "table",
      caption: "Dampak penghapusan ekspor-impor per profil pemakaian (tanpa baterai)",
      headers: ["Profil Pemakaian", "Pemanfaatan Produksi Surya", "Strategi yang Tepat"],
      rows: [
        ["Bisnis/industri siang (08-17)", "Tinggi (± 70-90%)", "PLTS sangat layak; kapasitas disesuaikan beban siang"],
        ["Rumah campuran siang-malam", "Sedang (± 60-80%)", "PLTS + beberapa unit baterai untuk malam hari"],
        ["Rumah dominan malam (kosong siang)", "Rendah (± 50%)", "Baterai lebih banyak, atau kapasitas kecil dulu"],
        ["Lokasi tanpa PLN", "Tidak terpengaruh (off-grid)", "Sistem off-grid tidak terkena aturan ekspor-impor"],
      ],
    },
    { type: "h2", text: "Strategi Desain yang Benar Pasca-2024" },
    {
      type: "ol",
      items: [
        "Audit beban dulu, baru kapasitas: hitung kWh harian dan pola jam pemakaian. Kapasitas panel mengikuti kebutuhan siang hari, bukan sekadar mengejar angka kWp besar — over-capacity berarti produksi mengalir ke jaringan tanpa nilai.",
        "Sesuaikan kapasitas dengan puncak siang: kebutuhan kWp yang menutup beban siang biasanya lebih kecil dari total kWh harian dibagi produksi per kWp. Contoh: rumah 12 kWh/hari yang 8 kWh-nya terpakai siang cukup sekitar 2,6-3,25 kWp (8 ÷ 3), bukan 4 kWp (12 ÷ 3).",
        "Pindahkan beban ke siang hari bila bisa: pompa air, mesin cuci, water heater, dan charging perangkat sebaiknya berjalan saat matahari bekerja — timer otomatis membuatnya disiplin tanpa Anda harus mengatur manual.",
        "Tambah baterai untuk malam hari: unit LiFePO4 4,8 kWh per unitnya menampung kelebihan siang untuk dipakai malam — inilah mekanisme pengganti titipan energi ke PLN yang tidak lagi tersedia untuk pelanggan baru.",
        "Pantau lewat smart monitoring: lihat berapa persen produksi benar-benar terpakai sendiri — data ini dasar keputusan menambah panel atau baterai berikutnya.",
      ],
    },
    { type: "h2", text: "Bagaimana dengan Yang Sudah Pasang Sebelum 2024?" },
    {
      type: "p",
      text: "Bila sistem PLTS atap Anda sudah beroperasi terhubung ke jaringan PLN sebelum 31 Januari 2024 — atau persetujuan paralelnya terbit sebelum itu — mekanisme ekspor-impor pada kontrak Anda tetap berlaku selama 10 tahun sejak persetujuan diberikan. Tidak ada tindakan khusus yang perlu Anda ambil; cukup pastikan dokumen persetujuan paralel tersimpan rapi. Pelanggan pada tahap ini sebaiknya memantau kebijakan lanjutan mengingat masa 10 tahun akan berakhir bertahap mulai sekitar 2034, dan perubahan regulasi berikutnya bisa saja datang lebih awal.",
    },
    {
      type: "cta",
      text: "Ingin tahu berapa kapasitas PLTS yang benar untuk pola pemakaian Anda — tanpa bergantung pada ekspor ke PLN? Kalkulator PLTS kami memodelkan penghematan dengan rumus self-consumption sesuai regulasi terkini: masukkan tagihan dan profil pemakaian, dapatkan estimasi kapasitas, produksi, dan balik modal.",
      href: "/kalkulator-plts",
      label: "Coba Kalkulator PLTS",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal Net Metering",
      items: [
        {
          q: "Apakah saya bisa menjual kelebihan listrik surya ke PLN sekarang?",
          a: "Untuk pelanggan PLTS atap baru (setelah 31 Januari 2024), tidak — kelebihan energi yang masuk ke jaringan tidak diperhitungkan dalam tagihan sesuai Permen ESDM 2/2024. Pelanggan lama yang sudah beroperasi sebelum aturan itu tetap menikmati ekspor-impor selama 10 tahun sejak persetujuan paralelnya.",
        },
        {
          q: "Kalau tidak ada ekspor-impor, apakah panel surya masih layak dipasang?",
          a: "Masih sangat layak bila desainnya benar. Nilai PLTS sekarang ada di self-consumption: setiap kWh surya yang Anda pakai sendiri menghemat pembelian kWh PLN pada tarif acuan kami Rp 1.444,7/kWh. Bisnis berbeban siang justru hampir tidak terdampak penghapusan ekspor-impor ini.",
        },
        {
          q: "Apakah pasang PLTS atap sekarang tetap butuh izin atau persetujuan PLN?",
          a: "Ya, pemasangan PLTS atap yang terhubung ke jaringan tetap melewati proses pendaftaran dan persetujuan paralel dari pemegang IUPTLU (di wilayah PLN: melalui kanal PLN terkait PLTS atap), termasuk mengikuti kuota pengembangan yang berlaku per wilayah. Pada pemasangan lewat kami, tim kami membantu proses pendaftaran ini.",
        },
        {
          q: "Apakah aturan ini berlaku juga untuk sistem off-grid?",
          a: "Tidak — aturan ekspor-impor berlaku bagi PLTS atap yang terhubung ke jaringan. Sistem off-grid yang berdiri sendiri (kebun, pondok, lokasi tanpa PLN) tidak mengekspor apa pun ke jaringan sehingga tidak tersentuh peraturan ini.",
        },
        {
          q: "Kalau tarif atau regulasi berubah lagi, bagaimana nasib sistem saya?",
          a: "Perangkat Anda tetap milik Anda dan tetap memproduksi listrik; yang bisa berubah hanyalah kerangka kompensasi (jika kelak kebijakan ekspor diberlakukan kembali). Karena itu kami merancang agar nilai ekonomi sistem tidak bergantung pada ekspor: penghematan dihitung dari energi yang Anda pakai sendiri, profil beban, dan tarif — bukan dari menjual ke jaringan.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "PLTS Hybrid vs Off-Grid",
          href: "/artikel/plts-hybrid-vs-off-grid",
          desc: "Pilih konfigurasi yang tepat di era tanpa ekspor-impor",
        },
        {
          label: "Cara Menghitung Kebutuhan Baterai",
          href: "/artikel/cara-menghitung-kebutuhan-baterai",
          desc: "Baterai menggantikan fungsi titipan energi ke PLN",
        },
        {
          label: "Panel Surya untuk Bisnis & UMKM",
          href: "/artikel/plts-untuk-bisnis-dan-umkm",
          desc: "Profil siang hari nyaris tak terdampak aturan baru",
        },
      ],
    },
  ],
  relatedSlugs: [
    "plts-hybrid-vs-off-grid",
    "cara-menghitung-kebutuhan-baterai",
    "plts-untuk-bisnis-dan-umkm",
  ],
};
