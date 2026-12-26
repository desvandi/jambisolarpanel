import type { Article } from "./types";

export const article: Article = {
  slug: "cara-kerja-plts-panduan-pemula",
  title: "Cara Kerja Panel Surya: Panduan Pemula dari Cahaya ke Listrik",
  description:
    "Cara kerja panel surya untuk pemula: efek fotovoltaik, komponen PLTS (panel, inverter, baterai), alur energi hybrid, dan angka penting produksi di Jambi.",
  category: "Panduan Teknis",
  date: "2026-12-10",
  readingMinutes: 10,
  keyTakeaways: [
    "Panel surya mengubah cahaya menjadi listrik DC lewat efek fotovoltaik di sel silikon — tanpa bagian bergerak dan tanpa bahan bakar.",
    "Komponen inti sistem: panel (produksi), inverter hybrid (ubah DC jadi AC dan atur aliran), baterai (simpan untuk malam/backup), mounting dan proteksi (keamanan).",
    "Angka desain penting di Jambi: 1 kWp panel memproduksi sekitar 3 kWh per hari (PSH 3,75 jam × efisiensi sistem 80%).",
    "Sistem hybrid bekerja berdampingan dengan PLN: produksi siang dipakai beban, kelebihan masuk baterai, PLN jadi cadangan — bukan mengganti total.",
    "Umur komponen berjenjang: panel bergaransi performa 25 tahun, inverter 5-10 tahun, baterai LiFePO4 5-10 tahun, instalasi 2 tahun.",
  ],
  blocks: [
    {
      type: "p",
      text: "Panel surya sering dijelaskan terlalu teknis — padahal idenya sederhana dan bisa dipahami siapa saja dalam sepuluh menit. Artikel ini menuntun pemula dari cahaya matahari sampai ke colokan dinding rumah Anda: komponen apa saja yang terpasang di atap, bagaimana listrik mengalir dari jam 8 pagi ke lampu malam hari, dan angka-angka yang perlu Anda kenal agar tak salah paham saat menerima penawaran.",
    },
    { type: "h2", text: "Dari Cahaya ke Listrik: Efek Fotovoltaik" },
    {
      type: "p",
      text: "Inti teknologi ini bernama efek fotovoltaik: ketika cahaya jatuh ke lembar silikon dalam sel panel, foton melepaskan elektron di material itu dan menciptakan arus listrik searah (DC). Panel yang kami pasang bertipe monokristalin 650 Wp per unit — sel silikon potong dari satu kristal, efisiensinya tertinggi di kelas panel komersial. Satu panel tidak ada gerakan, tidak ada bahan bakar, tidak ada suara; yang terpaksa bekerja hanya foton matahari.",
    },
    {
      type: "p",
      text: "Kapasitas total panel dinyatakan dalam kWp (kilowatt-peak) — daya puncak saat matahari ideal. Untuk mencapai kapasitas 1 kWp, butuh kombinasi panel dengan total 1.000 Wp — misalnya dua panel 500 Wp; sedangkan di katalog kami yang memakai panel 650 Wp, 1,3 kWp berarti 2 panel, 5,2 kWp berarti 8 panel, 20,8 kWp berarti 32 panel.",
    },
    { type: "h2", text: "Empat Komponen Inti Sistem PLTS" },
    {
      type: "table",
      caption: "Komponen sistem PLTS dan tugasnya",
      headers: ["Komponen", "Fungsinya", "Catatan untuk Pemula"],
      rows: [
        ["Panel surya 650 Wp", "Produksi listrik DC dari cahaya", "Monokristalin, garansi performa 25 tahun"],
        ["Inverter hybrid", "Mengubah DC ke AC, mengatur aliran daya antara panel, baterai, beban, dan PLN", "Kelas 3,6-20 kW, 1 atau 3 fase sesuai sistem"],
        ["Baterai LiFePO4", "Menyimpan energi untuk malam hari dan saat PLN padam", "4,8 kWh per unit 48V 100Ah, DoD 80-90%"],
        ["Mounting & proteksi", "Merangkai panel di atap, kabel, MCB, penangkal petir/grounding", "Standar keamanan instalasi dan pembumian"],
      ],
    },
    {
      type: "note",
      title: "Kenapa butuh inverter?",
      text: "Listrik dari panel berbentuk DC (searah), sedangkan peralatan rumah memakai AC bolak-balik 220 V. Inverter adalah penerjemahnya — dan versi hybrid sekaligus bertindak sebagai manajer lalu lintas energi yang memutuskan kapan beban dipasok panel, kapan baterai diisi, dan kapan mengambil dari PLN.",
    },
    { type: "h2", text: "Bagaimana Listrik Mengalir Sehari Penuh" },
    {
      type: "ol",
      items: [
        "Pagi (± 07.00-09.00): produksi mulai naik. Inverter memasok beban rumah yang menyala — lampu kamar mandi, TV, pengecasan perangkat.",
        "Siang puncak (± 09.00-15.00): produksi maksimal. Kebutuhan beban dipasok penuh dari panel; kelebihannya mengisi baterai hingga penuh.",
        "Sore (± 15.00-17.00): produksi menurun. Baterai penuh tadi mulai melayani beban lewat inverter.",
        "Malam (setelah 17.00): panel diam. Beban dilayani baterai; bila baterai mencapai batas yang ditetapkan, PLN mengambil alih secara mulus.",
        "Saat PLN padam: kapan pun itu terjadi, inverter hybrid memindahkan beban ke baterai otomatis dalam hitungan detik — selama baterai punya simpanan.",
      ],
    },
    {
      type: "p",
      text: "Pola inilah yang membedakan sistem hybrid dari sekadar panel di atap: sistem hybrid tidak memutus PLN, melainkan menyerahkan kepadanya hanya peran cadangan. Perbandingan lengkap dua pendekatan sistem kami rangkum di artikel PLTS Hybrid vs Off-Grid.",
    },
    { type: "h2", text: "Angka yang Perlu Anda Kenal" },
    {
      type: "ul",
      items: [
        "kWp vs kWh: kWp adalah kapasitas puncak panel; kWh adalah energi yang benar-benar dihasilkan atau terpakai — inilah yang menentukan tagihan.",
        "Produksi per kWp di Jambi: parameter desain kami memakai PSH 3,75 jam dan efisiensi sistem 80%, sehingga 1 kWp ± 3 kWh per hari. Paket 3,25 kWp misalnya ± 9,75 kWh/hari.",
        "Penghematan tidak otomatis 100% produksi: nilainya dihitung min(produksi, pemakaian) × tingkat pemanfaatan profil beban (50-90%) × tarif — produksi siang yang tidak terpakai tidak menjadi rupiah.",
        "Efek cuaca: saat mendung produksi turun ± 10-25% (bisa lebih saat hujan lebat) — sistem hybrid menutup selisihnya dari PLN atau baterai sehingga beban rumah tetap normal.",
        "Tarif acuan energi yang dihemat: Rp 1.444,7 per kWh (golongan R-1 1300 VA+ non-subsidi) — dasar seluruh simulasi situs ini.",
      ],
    },
    { type: "h2", text: "Berapa Lama Komponen Bertahan?" },
    {
      type: "p",
      text: "Panel adalah komponen paling awet: garansi performa 25 tahun dengan batas penurunan output yang dijamin minimal. Inverter bertahan 5-10 tahun tergantung merek dan model; baterai LiFePO4 5-10 tahun; pekerjaan instalasi bergaransi 2 tahun. Artinya dalam satu horizon 25 tahun, komponen yang paling mungkin perlu penggantian di tengah jalan adalah inverter dan baterai — dua-duanya modular dan terganti tanpa membongkar sistem. Perawatan rutinnya sederhana: menjaga permukaan panel bersih dari debu dan kotoran, memeriksa koneksi, dan memantau angka produksi lewat aplikasi — panduan lengkapnya ada di artikel Cara Merawat Panel Surya.",
    },
    { type: "h2", text: "Mitos yang Sering Dipercaya" },
    {
      type: "ul",
      items: [
        "Mitos: panel tidak menghasilkan apa pun saat mendung. Fakta: produksi turun tetapi tidak berhenti — radiasi difus tetap menghasilkan listrik dalam skala lebih kecil.",
        "Mitos: pasang panel berarti lepas dari PLN total. Fakta: sistem hybrid justru menurunkan ketergantungan; putus total adalah sistem off-grid yang kapasitas baterainya jauh lebih besar.",
        "Mitos: panel surya membuat tagihan naik karena biaya alat. Fakta: penghematan dihitung dari kWh PLN yang tergantikan; biaya sistem dibayar sekali di depan atau lewat sewa — keduanya dihitung dalam simulasi balik modal, bukan tagihan bulanan.",
        "Mitos: hujan merusak panel. Fakta: panel dirancang tahan cuaca bertahun-tahun; risiko lebih besar justru datang dari pemasangan kurang rapat atau mounting yang salah hitung beban angin — alasan instalasi profesional diperlukan.",
      ],
    },
    {
      type: "cta",
      text: "Sudah paham cara kerjanya? Langkah berikutnya yang paling berguna: hitung berapa kWp yang Anda butuhkan dari tagihan listrik bulanan — kalkulator PLTS kami memakai parameter desain yang sama dengan artikel ini.",
      href: "/kalkulator-plts",
      label: "Hitung Kebutuhan PLTS Anda",
    },
    {
      type: "faq",
      intro: "Pertanyaan Pemula yang Paling Sering Muncul",
      items: [
        {
          q: "Apakah listrik dari panel surya bisa langsung dipakai alat rumah?",
          a: "Bisa — setelah melewati inverter yang mengubahnya menjadi AC 220 V dengan bentuk gelombang yang aman bagi peralatan rumah tangga. Anda tidak perlu mengubah peralatan apa pun di rumah.",
        },
        {
          q: "Kalau matahari terus bersinar tapi rumah tidak memakai listrik, ke mana energinya?",
          a: "Pada sistem hybrid, kelebihan itu mengisi baterai; bila baterai penuh, sisanya tidak dipakai. Aturan ekspor-impor terkini tidak memberi nilai bagi energi yang masuk ke jaringan untuk pelanggan baru — karena itu desain yang benar menyesuaikan kapasitas dengan beban, dan memindahkan beban ke siang hari (pompa, mesin cuci, charging) memaksimalkan nilainya.",
        },
        {
          q: "Apakah semua jenis atap bisa dipasang panel?",
          a: "Hampir semua: genteng, atap datar beton, metal, hingga carport. Yang dinilai saat survei adalah arah hadap, kemiringan, kekuatan struktur menahan beban tambahan, dan bayangan — bukan jenis bahannya semata.",
        },
        {
          q: "Apakah satu panel rusak menghentikan seluruh sistem?",
          a: "Tidak. Panel dirangkai dalam string; satu panel bermasalah menurunkan produksi string itu, tetapi inverter dan panel lain tetap bekerja. Panel juga dapat diganti satuan tanpa membongkar keseluruhan sistem.",
        },
        {
          q: "Apakah saya perlu ganti meteran atau minta izin ke PLN?",
          a: "Untuk sistem yang terhubung ke jaringan PLN, pemasangan PLTS atap tetap melewati pendaftaran dan persetujuan paralel lewat kanal PLN terkait — tim kami membantu proses ini saat pemasangan. Meteran Anda akan tetap dipakai untuk menghitung kWh impor yang tersisa.",
        },
        {
          q: "Dari mana saya mulai bila tertarik memasang?",
          a: "Dari data, bukan katalog: catat tagihan listrik 3 bulan terakhir (lebih baik lagi kWh dari meteran), lalu ikuti panduan Berapa kWp untuk Rumah — atau langsung minta survei gratis agar insinyur kami mengaudit beban dan atap Anda.",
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
          desc: "Pilih konfigurasi sesuai lokasi dan pola pemakaian",
        },
        {
          label: "Berapa kWp Panel Surya untuk Rumah?",
          href: "/artikel/berapa-kwp-panel-surya-untuk-rumah",
          desc: "Tiga langkah menghitung kebutuhan kapasitas",
        },
        {
          label: "Cara Merawat Panel Surya",
          href: "/artikel/cara-merawat-panel-surya",
          desc: "Perawatan sederhana agar produksi stabil 25 tahun",
        },
      ],
    },
  ],
  relatedSlugs: [
    "instalasi-panel-surya-atap-rumah-dokumentasi",
    "plts-hybrid-vs-off-grid",
    "berapa-kwp-panel-surya-untuk-rumah",
    "cara-merawat-panel-surya",
  ],
};
