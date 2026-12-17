import type { Article } from "./types";

export const article: Article = {
  slug: "plts-untuk-masjid",
  title: "Panel Surya untuk Masjid: Panduan Biaya dan Pendanaan Bertahap",
  description:
    "PLTS untuk masjid: pola beban (lampu, sound system, pompa wudu, AC), paket sesuai dana kas, simulasi penghematan, dan pendanaan bertahap dari infaq.",
  category: "Biaya & Harga",
  date: "2026-12-10",
  readingMinutes: 8,
  keyTakeaways: [
    "Beban listrik masjid bergelombang: puncak siang saat Jumat dan kajian, puncak malam saat teras dan taman menyala — pola ini pas dengan PLTS hybrid plus baterai.",
    "Masjid kecil (± 5-8 kWh/hari) cukup dengan paket 1,3-2,6 kWp; masjid sedang (± 10-15 kWh/hari) dengan 3,25 kWp; masjid besar ber-AC (± 20-30 kWh/hari) dengan 5,2 kWp atau lebih.",
    "Strategi yang paling ramah kas: pasang panel dulu untuk beban siang (hemat ± Rp 380 ribu/bulan simulasi), lalu tambah unit baterai Rp 15,1 juta per unit dari infaq bertahap untuk beban malam.",
    "Atap masjid umumnya luas dan minim bayangan — aset struktural ideal untuk panel; kanopi carport jamaah juga bisa jadi titik pemasangan.",
    "Tagihan listrik yang tertekan artinya kas masjid bebas dialihkan ke program sosial, honor imam, dan perawatan gedung.",
  ],
  blocks: [
    {
      type: "p",
      text: "Listrik adalah pengeluaran tetap masjid yang jarang dihitung orang: lampu teras menyala setiap malam, pengeras suara lima waktu ditambah kajian, kipas dan AC saat jamaah membludak, pompa air wudu, kadang ditambah penerangan taman dan banner. Tagihan itu dibayar dari kas — dana jamaah yang sejatinya bisa dipakai untuk program yang lebih bernilai. Panel surya menekan tagihan itu secara permanen selama 25 tahun atau lebih, dan bentuk pendanaannya bisa bertahap mengikuti ritme infaq. Artikel ini panduan lengkapnya — dari audit beban hingga strategi pendanaan.",
    },
    { type: "h2", text: "Pola Beban Khas Masjid" },
    {
      type: "p",
      text: "Sebelum bicara kapasitas, pahami dulu pola pemakaian listrik masjid — karena dua puncaknya berbeda jam, dan keduanya bisa ditangani cara berbeda:",
    },
    {
      type: "ul",
      items: [
        "Puncak siang: sound system kajian, kipas dan AC ruang utama saat dhuhur, Jumatan, dan majelis taklim — jatuh pas di jam produksi surya maksimal.",
        "Puncak malam: lampu teras, taman, dan penerangan halaman menyala 10-12 jam tiap malam, ditambah adzan subuh dan isya lewat pengeras suara — dilayani paling efisien dari baterai yang diisi produksi siang.",
        "Beban harian kecil: kulkas kecil keperluan takjil atau kantor takmir, charger perangkat, pompa air wudu.",
      ],
    },
    {
      type: "table",
      caption: "Estimasi beban khas masjid (per hari, angka perkiraan audit lapangan)",
      headers: ["Perangkat", "Daya Khas", "Pemakaian", "Estimasi kWh/Hari"],
      rows: [
        ["Lampu teras & taman (20 titik LED)", "± 10-20 W/titik", "10-12 jam/malam", "± 2,5-4,5 kWh"],
        ["Pengeras suara (amplifier)", "± 300-1.000 W", "3-5 jam (adzan + kajian)", "± 1-4 kWh"],
        ["Kipas ruang utama (4 unit)", "± 75 W/unit", "8-10 jam", "± 2,5-3 kWh"],
        ["AC split (2 unit, saat ramai)", "± 750 W/unit", "3-5 jam Jumat/kajian", "± 4,5-7,5 kWh"],
        ["Pompa air wudu", "± 250-750 W", "1-2 jam", "± 0,5-1 kWh"],
        ["Kulkas kecil / kantor takmir", "± 100-200 W", "24 jam siklik", "± 1,2-2,4 kWh"],
      ],
    },
    {
      type: "p",
      text: "Totalnya masjid kecil umumnya 5-8 kWh per hari, masjid sedang 10-15 kWh, dan masjid besar dengan AC 20-30 kWh per hari. Seperti biasa, angka label perangkat Anda yang paling akurat — takmir bisa mengambil foto meteran listrik masjid selama beberapa minggu untuk melihat kWh nyata sebelum memutuskan kapasitas.",
    },
    { type: "h2", text: "Paket yang Sesuai dan Harganya" },
    {
      type: "table",
      caption: "Padanan paket untuk masjid — harga termasuk PPN 11%, panel 740 Wp, inverter hybrid, instalasi",
      headers: ["Ukuran Masjid", "Pemakaian kWh/Hari", "Paket", "Harga", "Estimasi Produksi/Hari"],
      rows: [
        ["Kecil (mushala/langgar)", "5-8 kWh", "1,48-2,96 kWp", "Rp 30,3-43,6 juta", "± 4,4-8,9 kWh"],
        ["Sedang", "10-15 kWh", "3,25 kWp", "Rp 50,2 juta", "± 9,75 kWh"],
        ["Besar ber-AC", "20-30 kWh", "5,92 kWp", "Rp 77,6 juta", "± 17,8 kWh"],
        ["Masjid jami besar/raya", "30 kWh+", "8,14 kWp+", "Rp 103,4 juta+", "± 24,4 kWh+"],
      ],
    },
    {
      type: "note",
      title: "Atap masjid adalah aset terbaiknya",
      text: "Atap masjid hampir selalu luas, relatif datar atau berkemiringan landai, dan minim bayangan pohon — kondisi pemasangan panel yang jauh lebih ideal dari kebanyakan rumah tinggal. Bila atap utama penuh, kanopi parkir jamaah adalah lokasi alternatif yang sekalian memberi kenyamanan saat berjalan ke pintu utama.",
    },
    { type: "h2", text: "Strategi Pendanaan Bertahap dari Kas dan Infaq" },
    {
      type: "p",
      text: "Kekhawatiran takmir yang paling wajar: dana masjid jarang tersedia Rp 50-100 juta sekaligus, dan mengumpulkan donasi besar butuh waktu. Karena itu pendekatan bertahap biasanya paling masuk akal — dan secara teknis sepenuhnya dimungkinkan karena sistem dirancang modular:",
    },
    {
      type: "ol",
      items: [
        "Fase 1 — panel untuk beban siang: pasang paket sesuai tabel di atas (tanpa baterai dulu). Produksi siang langsung menutup sound system, kipas, AC Jumatan, dan pompa wudu. Simulasi masjid sedang 3,25 kWp dengan profil siang 90%: ± Rp 380 ribu penghematan per bulan — balik modal simulasi sekitar 9-11 tahun, selanjutnya 14 tahun masa garansi performa panel menghasilkan listrik untuk kas masjid.",
        "Fase 2 — baterai untuk beban malam: tambahkan baterai LiFePO4 4,8 kWh (Rp 15,1 juta per unit) dari infaq yang terkumpul, satu per satu. Tiap unit mengalihkan sebagian lampu malam dan adzan subuh dari PLN ke energi siang yang tersimpan.",
        "Fase 3 — tambah panel bila beban bertumbuh: unit panel ditambah saat masjid memasang AC baru, memperluas taman, atau membuka kelas mengaji yang menambah pemakaian siang.",
      ],
    },
    {
      type: "p",
      text: "Angka penghematan di atas memakai parameter desain internal situs ini (1 kWp ± 3 kWh/hari, tarif acuan Rp 1.444,7/kWh) dan merupakan simulasi — bukan janji. Survei gratis kami mengaudit pemakaian nyata masjid Anda dulu, termasuk membaca riwayat kWh dari meteran, sehingga rekomendasi paketnya tepat ukuran: tidak lebih kecil dari beban, tidak lebih besar dari dana.",
    },
    { type: "h2", text: "Simulasi Kas: Masjid Sedang dengan Tagihan Rp 500 Ribu" },
    {
      type: "p",
      text: "Ambil masjid sedang dengan pemakaian ± 10,5 kWh per hari (tagihan PLN sekitar Rp 455-500 ribu per bulan di tarif non-subsidi). Fase 1: paket 3,7 kWp Rp 50,2 juta menutup seluruh beban siang (kajian, Jumatan, pompa) — simulasi penghematan ± Rp 430 ribu per bulan berarti hampir seluruh tagihan rutin terpangkas. Fase 2: satu unit baterai Rp 15,1 juta menampung produksi sisa untuk lampu teras dan adzan subuh — menambah penghematan malam hari secara bertahap. Total investasi dua fase Rp 65,3 juta; bagi kas masjid yang biasa mengeluarkan Rp 500 ribu tiap bulan untuk listrik, aliran dana yang bebas itu bisa dialihkan ke honor guru mengaji, santunan dhuafa, dan perawatan gedung — nilai yang jauh lebih terasa jamaah.",
    },
    { type: "h2", text: "Hal yang Perlu Disepakati Takmir Sebelum Memasang" },
    {
      type: "ul",
      items: [
        "Data dulu, bukan asumsi: simpan rekap kWh 1-3 bulan terakhir dari meteran masjid — bahan desain paling jujur.",
        "Beban prioritas: sepakati perangkat mana yang harus tetap menyala saat PLN padam (lampu teras, sound) — ini menentukan jumlah baterai, bukan sebaliknya.",
        "Lokasi panel: atap utama atau kanopi; pastikan tidak mengganggu estetika kubah dan arah hadap bangunan tetap sopan.",
        "Dokumen aset: faktur resmi PT atas nama masjid untuk kelengkapan pembukuan kas dan takmir.",
        "Perawatan: pembersihan panel berkala (area berdebu atau dekat kebun) dapat dijadwalkan bersamaan dengan kegiatan lain masjid — layanan maintenance tersedia.",
      ],
    },
    {
      type: "cta",
      text: "Takmir yang ingin menghitung simulasi untuk masjidnya bisa mengirim rekap kWh 3 bulan terakhir lewat konsultasi gratis — tim insinyur kami susun opsi paket dan skema bertahapnya, lengkap dengan survei atap tanpa biaya.",
      href: "/solar-home",
      label: "Konsultasi Gratis untuk Masjid",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal PLTS Masjid",
      items: [
        {
          q: "Apakah lampu teras masjid tetap menyala saat PLN padam?",
          a: "Ya bila sistem dipasang dengan baterai. Saat PLN padam, inverter hybrid otomatis mengalihkan beban ke baterai dalam hitungan detik — lampu teras, sound system, dan pompa wudu tetap berfungsi. Jumlah unit baterai ditentukan dari daftar beban prioritas yang disepakati takmir saat survei.",
        },
        {
          q: "Bagaimana cara mengumpulkan dana untuk fase berikutnya?",
          a: "Karena sistem modular, takmir bisa memasang fase panel dulu lalu menambah unit baterai dari infaq yang terkumpul — tiap unit baterai 4,8 kWh seharga Rp 18,7 juta berdiri sendiri. Beberapa masjid juga memilihkan kanopi carport sebagai proyek donasi yang sekaligus jadi lokasi panel.",
        },
        {
          q: "Apakah pemakaian listrik masjid berbeda tarif dengan rumah tangga?",
          a: "Golongan tarif dan kebijakannya untuk rumah ibadah sebaiknya dicek ke penyedia listrik area Anda karena berbeda-beda penanganannya. Yang kami perlukan untuk desain adalah data kWh pemakaian nyata dari meteran — survei gratis kami membantu membacanya dan menerjemahkannya menjadi rekomendasi kapasitas.",
        },
        {
          q: "Apakah bisa menyewa dulu alih-alih membeli?",
          a: "Bisa — program Sewa PLTS tersedia dari 1 hingga 10 kWp dengan pembayaran bulanan, sudah termasuk baterai dan maintenance. Untuk masjid, skema sewa biasanya paling cocok bila tagihan listriknya besar (masuk kelas Rp 2 juta lebih per bulan) atau kas belum siap untuk belanja modal; skema dual-mode memungkinkan konversi menjadi milik sendiri di kemudian hari.",
        },
        {
          q: "Siapa pemilik sistem jika dana berasal dari donasi jamaah?",
          a: "Secara administratif, pembelian lewat kami diterbitkan faktur resmi PT yang dapat ditujukan atas nama masjid atau badan legalnya — sehingga aset tercatat milik masjid, bukan penyedia jasa. Untuk skema sewa, peralatan tetap milik penyedia selama masa kontrak sesuai ketentuan kontraknya.",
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
          desc: "Metode audit beban yang sama untuk masjid dan mushala",
        },
        {
          label: "Sewa PLTS Jambi",
          href: "/artikel/sewa-plts-jambi",
          desc: "Alternatif skema bulanan bila kas belum siap belanja modal",
        },
        {
          label: "Cara Menghitung Kebutuhan Baterai",
          href: "/artikel/cara-menghitung-kebutuhan-baterai",
          desc: "Menentukan unit baterai untuk lampu malam dan adzan subuh",
        },
      ],
    },
  ],
  relatedSlugs: [
    "berapa-kwp-panel-surya-untuk-rumah",
    "sewa-plts-jambi",
    "cara-menghitung-kebutuhan-baterai",
  ],
};
