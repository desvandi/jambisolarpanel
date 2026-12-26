import type { Article } from "./types";

/**
 * Artikel dokumentasi lapangan — instalasi PLTS atap rumah tinggal.
 *
 * ATURAN KEJUJURAN DATA (E-E-A-T):
 * - Semua foto adalah dokumentasi asli pemasangan (bukan ilustrasi stok).
 * - Tidak ada klaim kapasitas (kWp), lokasi, nama pelanggan, atau tanggal
 *   proyek — data tersebut tidak terverifikasi dari dokumentasi foto dan
 *   tidak dikarang.
 * - Pembacaan angka pada layar perangkat sengaja tidak dikutip (tidak dapat
 *   diverifikasi dari foto); yang dijelaskan adalah fungsi perangkatnya.
 */
export const article: Article = {
  slug: "instalasi-panel-surya-atap-rumah-dokumentasi",
  title: "Instalasi Panel Surya Atap Rumah: Dokumentasi Proyek Nyata",
  description:
    "Dokumentasi nyata instalasi PLTS atap rumah — pemasangan panel surya, inverter hybrid, baterai lithium, dan panel kontrol dari proyek tim Jambi Solar Panel.",
  category: "Panduan Teknis",
  date: "2026-12-26",
  readingMinutes: 7,
  ogImage: "/pemasangan-panel-surya-atap-rumah.jpg",
  keyTakeaways: [
    "Artikel ini mendokumentasikan instalasi PLTS atap rumah tinggal apa adanya — dari pengerjaan di atap sampai panel kontrol, lewat foto lapangan asli.",
    "Tahapan inti instalasi panel surya: survei & rangka atap, pemasangan modul, instalasi inverter hybrid dan baterai, wiring panel kontrol, lalu commissioning.",
    "Atap seng gelombang tetap bisa dipasangi panel surya — kuncinya rangka menempel ke struktur atap dan pengecekan usia atap saat survei.",
    "Inverter hybrid mengelola tiga sumber: panel surya siang hari, baterai untuk malam, dan PLN sebagai cadangan.",
    "Time switch programmable pada panel kontrol membantu menjadwalkan beban di jam produksi surya terbesar.",
  ],
  blocks: [
    {
      type: "p",
      text: "Artikel tentang panel surya biasanya berhenti di teori: skema, rumus kapasitas, dan daftar komponen. Kali ini beda — halaman ini mendokumentasikan instalasi panel surya atap rumah tinggal apa adanya, langsung dari lapangan. Anda akan melihat foto asli tiap tahapan: pengerjaan di atap, inverter hybrid, unit baterai lithium, sampai panel kontrol dengan time switch programmable. Tujuannya sederhana: setelah membaca, Anda tahu benar seperti apa pemasangan PLTS di rumah nyata — bukan sekadar seperti apa di brosur.",
    },
    {
      type: "image",
      src: "/pemasangan-panel-surya-atap-rumah.jpg",
      alt: "Proses pemasangan panel surya di atap rumah tinggal — dokumentasi lapangan tim Jambi Solar Panel",
      width: 720,
      height: 1280,
      caption:
        "Dokumentasi lapangan: pengerjaan pemasangan panel surya di atap rumah tinggal.",
    },
    { type: "h2", text: "Gambaran Proyek: PLTS Atap untuk Rumah Tinggal" },
    {
      type: "p",
      text: "Objek dokumentasi ini adalah rumah tinggal satu lantai dengan atap seng gelombang merah — profil atap yang sangat umum di perumahan dan kawasan rural Sumatera. Sistem yang dipasang adalah PLTS tipe hybrid: panel surya di atap menghasilkan listrik siang hari, energi disimpan ke baterai lithium, dan inverter hybrid mengelola aliran energi ke beban rumah. Dari foto dokumentasi, empat bagian utama sistem terlihat jelas: modul panel di atap, inverter hybrid, unit baterai lithium, dan panel kontrol dengan time switch programmable.",
    },
    {
      type: "note",
      title: "Catatan dokumentasi",
      text: "Seluruh foto pada artikel ini adalah dokumentasi asli pemasangan PLTS — bukan ilustrasi. Kapasitas sistem dan identitas pemilik rumah sengaja tidak dicantumkan karena bukan bagian dari dokumentasi teknis.",
    },
    { type: "h2", text: "Tahapan Instalasi Panel Surya di Atap" },
    {
      type: "p",
      text: "Dalam praktiknya, instalasi PLTS rumah berjalan melalui urutan yang hampir selalu sama: survei lokasi dan struktur atap, pemasangan rangka (mounting), pemasangan modul panel, penarikan kabel DC ke inverter, instalasi inverter dan baterai, lalu wiring panel kontrol sebelum sistem dinyalakan dan diuji. Dokumentasi di bawah memperlihatkan bagian-bagian tahap pengerjaan di atap.",
    },
    { type: "h3", text: "Pengangkutan dan Penempatan Panel di Atap" },
    {
      type: "p",
      text: "Modul panel diangkat dan ditempatkan bertahap ke atap memakai tangga — pada dokumentasi ini terlihat lebih dari satu teknisi bekerja bersamaan: sebagian menyiapkan panel di atap, sebagian menopang dari sisi tangga. Untuk atap seng gelombang, kekuatan rangka dan titik kait justru menjadi perhatian utama: rangka harus menahan beban modul sekaligus angin, dan pemasangannya menempel pada struktur atap — bukan hanya pada lembaran sengnya. Karena itu pengecekan kondisi atap selalu dilakukan di tahap survei, jauh sebelum panel dinaikkan.",
    },
    {
      type: "image",
      src: "/tim-pemasangan-panel-surya-atap.jpg",
      alt: "Tim teknisi memasang panel surya di atap seng rumah — pengangkutan modul dan pengerjaan bertahap",
      width: 720,
      height: 1280,
      caption:
        "Tim teknisi bekerja bersamaan: modul panel dinaikkan bertahap lalu dirakit di posisi akhirnya.",
    },
    { type: "h3", text: "Perakitan Modul pada Posisi Akhir" },
    {
      type: "p",
      text: "Setelah berada di atap, modul panel dirapatkan pada rangka mengikuti tata letak yang sudah dirancang saat survei — menghadap arah dengan paparan matahari paling lama dan bebas dari bayangan pohon atau bangunan tetangga. Jalur kabel DC dari tiap string lalu diturunkan menuju inverter; pada tahap pengerjaan yang terdokumentasi, sebagian jalur kabel masih berupa penghubung sementara sebelum difinalkan ke dalam konduit. Hasil akhirnya: deretan panel terpasang rapi di atas atap seperti pada foto berikut.",
    },
    {
      type: "image",
      src: "/hasil-instalasi-plts-atap-rumah.jpg",
      alt: "Hasil instalasi PLTS atap rumah tinggal — panel surya terpasang rapi di atap seng gelombang",
      width: 720,
      height: 1280,
      caption:
        "Hasil pemasangan panel surya pada atap rumah tinggal — modul berada di posisi akhirnya.",
    },
    { type: "h2", text: "Komponen Utama Sistem yang Terpasang" },
    {
      type: "p",
      text: "Panel di atap hanyalah bagian yang terlihat dari jauh. Di bawahnya ada empat komponen yang bekerja bersama — ringkasan fungsinya sebagai berikut:",
    },
    {
      type: "table",
      caption: "Komponen utama PLTS hybrid rumah tangga dan fungsinya",
      headers: ["Komponen", "Fungsi", "Terlihat pada Dokumentasi"],
      rows: [
        [
          "Panel surya (modul)",
          "Mengubah cahaya matahari menjadi listrik DC",
          "Terpasang berjajar di atap rumah",
        ],
        [
          "Inverter hybrid",
          "Mengubah DC jadi AC, mengisi baterai, dan mengelola sumber energi",
          "Unit dengan indikator AC/INV/CHG/FAULT",
        ],
        [
          "Baterai lithium",
          "Menyimpan energi untuk pemakaian malam dan cadangan",
          "Unit baterai dengan label peringatan keselamatan",
        ],
        [
          "Panel kontrol (time switch)",
          "Menjadwalkan beban pada jam produksi surya",
          "Time switch programmable di dinding",
        ],
      ],
    },
    { type: "h3", text: "Inverter Hybrid — Otak Sistem" },
    {
      type: "p",
      text: "Inverter hybrid adalah otak sistem: komponen ini mengubah listrik DC dari panel menjadi AC untuk peralatan rumah, mengisi baterai, dan pada sistem hybrid tetap mengizinkan listrik PLN masuk sebagai cadangan. Pada unit yang terdokumentasi, empat indikator status terpasang: AC, INV, CHG, dan FAULT — masing-masing menunjukkan kehadiran listrik PLN, kerja inverter, proses pengisian baterai, dan indikasi gangguan. Layar monitoringnya menampilkan input dari string PV dan status sistem secara real-time, sehingga pemilik rumah bisa memantau sendiri kesehatan instalasinya tanpa alat tambahan.",
    },
    {
      type: "image",
      src: "/inverter-hybrid-layar-monitoring.jpg",
      alt: "Layar monitoring inverter hybrid PLTS dengan indikator status AC, INV, CHG, dan FAULT",
      width: 900,
      height: 1600,
      caption:
        "Layar monitoring inverter hybrid — indikator status AC, INV, CHG, FAULT dan pembacaan input PV.",
    },
    { type: "h3", text: "Baterai Lithium — Simpanan Energi Malam Hari" },
    {
      type: "p",
      text: "Energi yang tidak terpakai siang hari disimpan ke unit baterai lithium untuk dipakai kembali pada malam hari atau saat pasokan utama terganggu. Pada dokumentasi, unit baterai terpasang kokoh pada rangka besi dengan label peringatan keselamatan berbahasa Indonesia: baterai lithium sudah terpasang dan dilarang dipindahkan tanpa izin. Label semacam ini bagian dari praktik keselamatan instalasi — modul baterai lithium bertegangan dan berbobot, serta penempatannya diputuskan saat perancangan, bukan dipindah-pindah sesudahnya.",
    },
    {
      type: "image",
      src: "/baterai-lithium-plts-rumah.jpg",
      alt: "Unit baterai lithium PLTS rumah tangga terpasang di rangka besi dengan label peringatan keselamatan",
      width: 720,
      height: 1280,
      caption:
        "Unit baterai lithium terpasang dengan label peringatan keselamatan — dilarang dipindahkan tanpa izin.",
    },
    { type: "h3", text: "Panel Kontrol: Time Switch Programmable" },
    {
      type: "p",
      text: "Di dekat area instalasi, panel kontrol rumah dilengkapi time switch programmable — perangkat yang sering luput dari pembicaraan PLTS padahal pengaruhnya besar. Timer ini mengatur jadwal nyala beban tertentu agar berjalan pada jam produksi surya terbesar: pompa air, pemanas, atau pencahayaan taman yang dijadwalkan siang hari akan langsung memakai energi dari panel, bukan mengambil dari baterai atau PLN pada malam hari. Ini cara sederhana tapi efektif memaksimalkan pemanfaatan energi surya tanpa menambah kapasitas panel.",
    },
    {
      type: "image",
      src: "/timer-listrik-plts-rumah.jpg",
      alt: "Time switch programmable pada panel kontrol listrik PLTS rumah tangga",
      width: 720,
      height: 1280,
      caption:
        "Time switch programmable pada panel kontrol — penjadwal beban di jam produksi surya.",
    },
    { type: "h2", text: "Setelah Pemasangan: Commissioning dan Pemeliharaan" },
    {
      type: "p",
      text: "Pekerjaan di atap dan panel kontrol selesai bukan berarti sistem langsung diserahkan. Tahap commissioning memastikan proteksi bekerja — mulai MCB DC, surge protection, sampai grounding — lalu sistem dinyalakan, diuji beban, dan pembacaannya diverifikasi sebelum diserahkan ke pemilik rumah. Setelah itu, perawatan PLTS jauh lebih ringan daripada genset: yang utama adalah membersihkan panel secara berkala, utamanya di musim hujan Jambi saat debu dan lumut lebih cepat menempel — panduan lengkapnya kami bahas di artikel cara merawat panel surya.",
    },
    { type: "h2", text: "Berapa Kapasitas yang Cocok untuk Rumah Anda?" },
    {
      type: "p",
      text: "Dokumentasi ini memperlihatkan bagaimana instalasi dilakukan — tapi berapa kWp yang dibutuhkan rumah Anda adalah pertanyaan berbeda, dan jawabannya selalu berawal dari audit beban: daftar peralatan, dayanya, dan jam pemakaian. Sebagai patokan wilayah Jambi, 1 kWp panel menghasilkan sekitar 3 kWh per hari (parameter desain PSH 3,75 jam dikali efisiensi sistem 80%). Untuk menghitungnya, gunakan kalkulator kebutuhan PLTS kami, atau mulai dari panduan menentukan kapasitas PLTS dan artikel berapa kWp panel surya untuk rumah — keduanya sudah dilengkapi contoh audit beban rumah 900 VA hingga 2200 VA.",
    },
    {
      type: "cta",
      text: "Ingin proses seperti ini berlangsung di atap rumah Anda? Survei dan konsultasi kebutuhan PLTS rumah tangga tersedia gratis — tim kami datang meninjau atap, beban, dan menyusun kapasitas yang tepat.",
      href: "/solar-home",
      label: "Konsultasi Instalasi Panel Surya",
    },
    {
      type: "faq",
      intro: "Pertanyaan yang Sering Diajukan soal Instalasi Panel Surya",
      items: [
        {
          q: "Berapa lama proses instalasi panel surya di atap rumah?",
          a: "Untuk rumah tangga, pengerjaan di lokasi umumnya berkisar 2–3 hari kerja setelah survei dan desain selesai. Proyek komersial dan industri dengan kapasitas besar bisa memakan waktu 1–2 minggu. Durasi pasti baru bisa dikunci setelah survei melihat kompleksitas atap dan titik instalasi.",
        },
        {
          q: "Apakah atap seng bisa dipasangi panel surya?",
          a: "Bisa — dokumentasi pada artikel ini justru memperlihatkan pemasangan pada atap seng gelombang. Kuncinya pada rangka (mounting) yang menempel ke struktur atap, bukan hanya pada lembaran seng, dan pada pengecekan usia serta kekuatan struktur atap saat survei. Atap yang sudah rapuh disarankan diperbaiki atau diganti dulu sebelum pemasangan.",
        },
        {
          q: "Apa fungsi time switch pada instalasi PLTS?",
          a: "Time switch programmable seperti yang terlihat di dokumentasi mengatur jadwal beban — misalnya pompa air atau pemanas — agar berjalan pada jam produksi surya terbesar. Dengan begitu energi dimanfaatkan langsung saat dihasilkan, bukan diambil dari baterai atau PLN pada malam hari.",
        },
        {
          q: "Apa arti indikator AC, INV, CHG, dan FAULT pada inverter hybrid?",
          a: "AC menandakan listrik PLN hadir, INV menandakan inverter sedang bekerja mengubah DC ke AC, CHG berarti baterai sedang diisi, dan FAULT menandakan gangguan yang perlu diperiksa. Empat indikator ini adalah cara tercepat memantau kesehatan sistem tanpa alat tambahan.",
        },
        {
          q: "Apakah PLTS hybrid tetap menyuplai listrik saat PLN padam?",
          a: "Ya, untuk beban yang terhubung ke output inverter hybrid. Sistem hybrid mengatur prioritas energi — surya saat siang, baterai saat dibutuhkan — dan PLN tetap terhubung sebagai cadangan. Berapa lama baterai bertahan saat padam tergantung kapasitasnya dan besar beban yang diambil.",
        },
      ],
    },
    {
      type: "links",
      intro: "Bacaan terkait:",
      items: [
        {
          label: "Cara Kerja PLTS: Panduan Pemula",
          href: "/artikel/cara-kerja-plts-panduan-pemula",
          desc: "Pahami alur energi PLTS sebelum memasang",
        },
        {
          label: "PLTS Hybrid vs Off-Grid: Mana yang Tepat?",
          href: "/artikel/plts-hybrid-vs-off-grid",
          desc: "Perbedaan dua jenis sistem dan cara memilihnya",
        },
        {
          label: "Berapa kWp Panel Surya untuk Rumah?",
          href: "/artikel/berapa-kwp-panel-surya-untuk-rumah",
          desc: "Audit beban untuk menentukan kapasitas",
        },
        {
          label: "Biaya Pasang PLTS Rumah di Jambi",
          href: "/artikel/biaya-pasang-plts-rumah-jambi",
          desc: "Rincian komponen biaya dan simulasi tiga profil rumah",
        },
        {
          label: "Cara Merawat Panel Surya",
          href: "/artikel/cara-merawat-panel-surya",
          desc: "Jaga produksi tetap optimal setelah pemasangan",
        },
        {
          label: "Layanan Panel Surya Rumah",
          href: "/solar-home",
          desc: "Paket PLTS rumah tangga dari survei hingga garansi",
        },
      ],
    },
  ],
  relatedSlugs: [
    "cara-kerja-plts-panduan-pemula",
    "plts-hybrid-vs-off-grid",
    "berapa-kwp-panel-surya-untuk-rumah",
    "biaya-pasang-plts-rumah-jambi",
  ],
};
