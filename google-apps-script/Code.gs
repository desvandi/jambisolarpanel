/**
 * ================================================================
 *   JMSE PRICING API v2.4.0 — Google Apps Script Backend
 *   PT. Jaya Mandiri Smart Energy — jambisolarpanel.vercel.app
 *
 *   APA BARU DI v2.4 (sinkronisasi revisi harga + keandalan tulis):
 *   - API KEY TIDAK LAGI DI-HARDCODE DI SOURCE. Key dibaca dari
 *     Script Properties (nama: PRICING_API_KEY). Jalankan SEKALI
 *     dari editor: setupApiKey('key-anda') SEBELUM deploy versi ini.
 *     Alasan: repositori bersifat publik — key default lama yang
 *     tertanam di source terhitung terekspos dan wajib dirotasi.
 *   - doGet: sel KOSONG / non-numerik di tab Pricing TIDAK lagi
 *     diteruskan sebagai 0 (dulu Number(v) || 0). Nilai 0 yang sah
 *     tetap dikirim sebagai 0; sel kosong dihilangkan sehingga
 *     konsumen fail-closed (katalog PDF) MENOLAK generasi, bukan
 *     diam-diam menghitung dengan komponen gratis.
 *   - doPost: validasi penuh sebelum menulis (tipe angka berhingga
 *     + batas kewajaran per kelas field), LockService untuk
 *     mencegah race condition tulis bersamaan, dan JEJAK AUDIT ke
 *     tab tersembunyi _AuditLog (waktu, aktor, sumber, old -> new).
 *     Payload invalid ditolak UTUH (tidak ada tulis parsial).
 *   - doPost menerima metadata aktor via JSON body (field `actor`
 *     dan `source`) — Apps Script tidak bisa membaca header kustom;
 *     Next.js /api/pricing menyematkannya secara otomatis.
 *   - DEFAULT_PRICING diperbarui ke snapshot revisi harga owner
 *     Des 2026 (panel 650 Wp Rp2,3jt; baterai Rp2,5jt/kWh; margin
 *     25%; PPN 11%) — hanya untuk pembuatan sheet BARU.
 *
 *   MIGRASI v2.3.x -> v2.4 (wajib berurutan, lihat docs/deployment).
 *   PENTING: setupApiKey() TIDAK ADA di v2.3.x — fungsi ini baru ada
 *   setelah Code.gs v2.4 dipaste & disimpan. Editor Apps Script
 *   menjalankan kode yang SUDAH DISIMPAN (bukan versi ter-deploy),
 *   sehingga aman menyimpan dulu tanpa deploy — deployment produksi
 *   tetap melayani v2.3.x sampai langkah deploy New version.
 *   1. Backup Code.gs produksi lama (salin dari editor).
 *   2. Paste Code.gs v2.4 -> SIMPAN (Ctrl+S). JANGAN deploy dulu.
 *   3. Jalankan setupApiKey('<key baru >= 24 karakter>') di editor
 *      (simpan ke Script Properties). Rotasi key karena nilai default
 *      lama pernah tertanam di repo publik (git history) = terekspos.
 *   4. Verifikasi Script Properties: Project Settings -> Script
 *      Properties -> PRICING_API_KEY ada (atau jalankan
 *      verifyApiKeySetup() — mencatat keberadaan + panjang key,
 *      TIDAK mencetak nilainya).
 *   5. Deploy -> Manage deployments -> Edit -> Version: New version
 *      (URL Web App TIDAK berubah).
 *   6. Perbarui GOOGLE_SCRIPT_API_KEY di Vercel dengan key baru
 *      (segera setelah deploy — sampai env diperbarui, situs masih
 *      mengirim key lama dan dilayani stale-fallback di /api/pricing).
 *   7. Smoke test GET (key benar & key salah).
 *
 *   APA BARU DI v2.3 (aturan harga sewa + sinkron BOM pompa):
 *   - ATURAN HARGA SEWA BARU (keputusan owner, 17 Des 2026):
 *     sewa BULANAN = HPP beli tunai (rentBuyHpp*) ÷ 36, dibulatkan
 *     KE ATAS ke kelipatan Rp 50.000. Sewa tahunan tetap turunan:
 *     bulanan final × 12 × (1 - diskon tahunan). Situs (jambisolarpanel)
 *     menerapkan aturan yang sama persis di package-prices.ts — ubah
 *     harga cash, seluruh harga sewa ikut otomatis di kedua sisi.
 *   - Fungsi BARU applyRentalMonthlyRule36(): pasang rumus
 *     =CEILING(rentBuyHpp/36, 50000) pada sel rentHppMonthly* di tab
 *     Pricing + bersihkan Harga Manual baris sewa bulanan/tahunan di
 *     tab Packages. Jalankan SEKALI setelah paste file ini.
 *   - BOM SOLAR PUMP DISINKRONKAN dengan setting spreadsheet terbaru:
 *     1 HP = 2 panel, 1,5 HP = 3, 2 HP = 4, 3 HP = 6 (sebelumnya
 *     1/2/3/4). Kapasitas paket pompa (kWp) & jumlah panel di situs
 *     kini cocok dengan tab BOM. Harga final paket pompa pada baris
 *     PACKAGES juga disesuaikan dengan nilai live terbaru.
 *   - Baris PACKAGES kini mendukung elemen ke-8 opsional = Harga
 *     Manual (kolom K) — dipakai paket pompa agar harga final fresh
 *     setup identik dengan situs produksi.
 *
 *   APA BARU DI v2.2.1 (bugfix):
 *   - FIX ERROR FREEZE: setupPackages v2.2 gagal di langkah terakhir —
 *     "Maaf, Anda tidak dapat membekukan kolom yang berisi hanya
 *     sebagian dari sel gabungan" — karena baris judul/instruksi/ringkasan
 *     di tab Packages dibuat sebagai SEL GABUNGAN (merge) selebar A–Q,
 *     lalu kolom A–C dibekukan (merge terpotong batas freeze). Kini
 *     baris-baris tersebut TANPA sel gabungan: teks ditulis di kolom A
 *     (otomatis tumpah ke kanan), latar tetap diberikan ke seluruh
 *     lebar baris — tampilan sama, freeze baris 3 + kolom A–C aman.
 *   - Fungsi BARU fixFreeze(): perbaiki tab Packages yang SUDAH terbentuk
 *     (gagal di langkah freeze saja) TANPA rebuild & tanpa menimpa data —
 *     lepas sel gabungan -> rapikan wrap -> bekukan 3 baris + 3 kolom.
 *     CATATAN: selama error itu terjadi di langkah terakhir, data/harga
 *     di tab Packages & BOM sebenarnya sudah lengkap dan API tetap
 *     berjalan normal — fixFreeze hanya merapikan tampilan editor.
 *
 *   APA BARU DI v2.2:
 *   - KAPASITAS DINAMIS: kolom O/P/Q di tab Packages. Kapasitas
 *     (kWp) tiap paket = jumlah panel di BOM × "Wattase Panel (Wp)"
 *     (key panelWattage di tab Pricing). Ubah panelWattage 650 → 740,
 *     seluruh kapasitas & nama paket di situs ikut berubah
 *     (Paket 1.3 kWp → Paket 1.48 kWp, dst.) tanpa menyentuh kode.
 *     Kolom "Kapasitas Manual (kWp)" meng-override bila diisi.
 *   - SOLAR PUMP HYBRID: 4 paket baru (pump-1hp-hybrid dst.) — pompa
 *     + inverter hybrid (solar + PLN), operasi 24 jam; harga berbeda
 *     dari varian Non-Hybrid. Key baru: pumpHybridInverter,
 *     pumpHybridInstallDelta.
 *   - doGet kini juga mengembalikan { capacities: { key: kWp } }.
 *   - FIX: merge baris-2 tab Packages (v2.1 salah mencakup header).
 *   - Fungsi BARU upgradeV22(): upgrade AMAN untuk sheet yang sudah
 *     menjalankan setupPackages v2.1 (TIDAK menimpa edit manual — hanya
 *     menambah baris/kolom/kunci yang belum ada).
 *
 *   APA BARU DI v2:
 *   - Tab "Packages" : satu baris per paket (semua segmen situs).
 *     Kolom "Harga Manual" (kuning) -> jika diisi, itu harga final.
 *     Jika dibiarkan kosong -> harga final = "Harga Auto" (rumus).
 *   - Tab "BOM"      : rincian komponen & jasa per paket — SEMUA paket
 *     terisi (PLTS, EV, Sewa, IoT, Pompa, PJUTS, Maintenance) tanpa
 *     biaya tersembunyi. Harga auto dikalibrasi == harga situs (zero drift).
 *   - doGet juga mengembalikan { packages: { key: harga_final } }
 *     yang dipakai seluruh halaman harga di situs.
 *
 *   CARA UPGRADE DARI VERSI LAMA (penting, ± 5 menit):
 *   1. Buka Spreadsheet -> Extensions -> Apps Script.
 *   2. Backup: salin isi Code.gs LAMA ke file lokal. DI FILE LAMA,
 *      periksa nilai API key (mulai v2.4 key tidak lagi berada di
 *      source; bila file lama masih memakai const API_KEY = '...').
 *      Nilai DEFAULT lama pernah tertanam di repo publik (git history
 *      sebelum v2.4) -> statusnya TEREKSPOS dan WAJIB dirotasi ke key
 *      baru acak >= 24 karakter. Key lama kustom yang tidak pernah
 *      di-commit boleh dipakai ulang, namun rotasi tetap disarankan.
 *   3. Hapus semua isi Code.gs, paste file ini -> SIMPAN (Ctrl+S)
 *      dulu TANPA deploy (setupApiKey baru tersedia setelah disimpan;
 *      deployment produksi masih melayani versi lama sampai langkah 7).
 *   4. Jalankan SEKALI dari editor: setupApiKey('<key baru >= 24
 *      karakter>') -> key tersimpan di Script Properties. Pastikan
 *      nilai yang sama dipakai sebagai env GOOGLE_SCRIPT_API_KEY di
 *      Vercel (update + redeploy bila rotasi).
 *   5. Verifikasi: Project Settings -> Script Properties ->
 *      PRICING_API_KEY ada, atau jalankan verifyApiKeySetup()
 *      (mencatat keberadaan + panjang key, TANPA mencetak nilainya).
 *   6. Jalankan fungsi setup di bawah (pilih di dropdown fungsi ->
 *      klik Run -> authorize):
 *      - BELUM pernah setup sebelumnya -> jalankan "setupPackages"
 *        (tab Packages & BOM dibuat lengkap dari awal, termasuk kolom
 *        kapasitas & 4 paket pompa Hybrid).
 *      - SUDAH pernah menjalankan setupPackages v2.1 -> jalankan
 *        "upgradeV22" (AMAN: hanya MENAMBAH paket Hybrid & kolom
 *        kapasitas; edit manual Anda tidak tertimpa).
 *      - LALU (WAJIB, aturan sewa baru 17 Des 2026): jalankan
 *        "applyRentalMonthlyRule36" SEKALI — memasang rumus
 *        sewa bulanan = CEILING(harga beli tunai / 36, 50000) pada
 *        seluruh key rentHppMonthly* + membersihkan Harga Manual
 *        lama baris sewa bulanan/tahunan di tab Packages.
 *   7. Deploy ULANG versi baru TANPA mengubah URL:
 *      Deploy -> Manage deployments -> (ikon pensil) ->
 *      Version: New version -> Deploy. JANGAN buat "New deployment"
 *      baru, karena URLnya berubah dan situs tidak akan bisa akses.
 *      (Setelah deploy, segera update GOOGLE_SCRIPT_API_KEY di Vercel
 *      bila key dirotasi — sampai env diperbarui, /api/pricing
 *      dilayani stale-fallback.)
 *   8. Selesai. Ke depan cukup edit Spreadsheet:
 *      - Harga komponen/jasa -> tab "Pricing"
 *      - Harga per paket manual -> tab "Packages" kolom "Harga Manual"
 *      - Kapasitas (nama paket X kWp) -> tab "Pricing", key
 *        "panelWattage" (Wattase Panel) — seluruh paket ikut otomatis
 *      - Rincian paket -> tab "BOM" (qty & item)
 *      Situs ikut berubah otomatis (cache ± 1 menit).
 *
 *   CATATAN setupPackages():
 *   - Menjalankan ulang setupPackages() akan MENIMPA tab Packages & BOM
 *     (edit manual pada kedua tab tersebut hilang). Jalankan SEKALI saja;
 *     untuk pembaruan berikutnya pakai upgradeV22().
 *   - setupPackages() TIDAK menyentuh nilai harga di tab "Pricing";
 *     hanya MENAMBAH key baru yang belum ada (mis. rentalAnnualDiscountPct,
 *     jasaMarginPct, key BOM EV/IoT/Pompa/PJUTS/Sewa/Maintenance,
 *     pumpHybridInverter, pumpHybridInstallDelta).
 *   - Model harga per segmen: 'bom' = HPP x marginPct x ppnPct;
 *     'jasa' & 'rental-monthly' = jasaMarginPct/jasaPpnPct (default 0 ->
 *     final = penjumlahan item); 'rental-annual' = turunan harga bulanan.
 *
 *   Struktur tab Packages (baris 3 = header, data mulai baris 4):
 *     A key | B segmen | C nama | D satuan | E HPP BOM | F Margin%
 *     G Subtotal+Margin | H PPN% | I Harga Auto | J Harga Situs Saat Ini
 *     K Harga Manual (ISI) | L HARGA FINAL | M Sumber | N Catatan
 *     O Jumlah Panel (auto) | P KAPASITAS (kWp) KE SITUS | Q Kapasitas Manual
 * ================================================================
 */

// ==================== CONFIG ====================

// API key disimpan di Script Properties (BUKAN di source code — repo
// publik). Nama property: PRICING_API_KEY. Set SEKALI via editor:
//   setupApiKey('key-rahasia-minimal-24-karakter')
// Nilai HARUS sama dengan env GOOGLE_SCRIPT_API_KEY di Vercel.
var API_KEY_PROPERTY = 'PRICING_API_KEY';

/** Panjang minimum API key — konsisten dengan runbook deployment (>= 24). */
var API_KEY_MIN_LENGTH = 24;

/** Baca API key dari Script Properties (null bila belum diset). */
function getApiKey() {
  try {
    return PropertiesService.getScriptProperties().getProperty(API_KEY_PROPERTY);
  } catch (err) {
    Logger.log('Gagal membaca Script Properties: ' + err);
    return null;
  }
}

/**
 * Set API key ke Script Properties. Jalankan SEKALI dari editor Apps
 * Script SETELAH Code.gs v2.4 disimpan (fungsi ini tidak ada di
 * v2.3.x) dan SEBELUM deploy New version. Setelah itu key tidak pernah
 * muncul di source code / log. Ganti key = jalankan ulang fungsi ini +
 * update env GOOGLE_SCRIPT_API_KEY di Vercel + redeploy.
 * Panjang minimum 24 karakter (sesuai runbook deployment).
 */
function setupApiKey(newKey) {
  if (!newKey || typeof newKey !== 'string' || newKey.trim().length < API_KEY_MIN_LENGTH) {
    throw new Error('API key wajib string minimal ' + API_KEY_MIN_LENGTH + ' karakter (lihat docs/deployment).');
  }
  PropertiesService.getScriptProperties().setProperty(API_KEY_PROPERTY, newKey.trim());
  Logger.log('API key tersimpan di Script Properties: ' + API_KEY_PROPERTY +
    ' (panjang ' + newKey.trim().length + ' karakter)');
}

/**
 * Verifikasi tanpa membocorkan nilai key: catat keberadaan + panjang
 * property PRICING_API_KEY ke log eksekusi. Jalankan setelah
 * setupApiKey() sebagai langkah verifikasi runbook (hasil ada di
 * tampilan Eksekusi / log Apps Script).
 */
function verifyApiKeySetup() {
  var key = getApiKey();
  if (!key) {
    Logger.log('BELUM TERKONFIGURASI: property ' + API_KEY_PROPERTY +
      ' tidak ditemukan. Jalankan setupApiKey(key) terlebih dahulu.');
    return;
  }
  var okLen = key.length >= API_KEY_MIN_LENGTH;
  Logger.log('Property ' + API_KEY_PROPERTY + ' ADA (panjang ' + key.length +
    ' karakter, minimum ' + API_KEY_MIN_LENGTH + ' -> ' + (okLen ? 'MEMENUHI' : 'KURANG — jalankan ulang setupApiKey dengan key lebih panjang') +
    '). Nilai key sengaja tidak dicetak.');
}

/** Validasi key request; kembalikan response error bila gagal. */
function checkApiKey(e) {
  var apiKey = getApiKey();
  if (!apiKey) {
    return jsonResponse({
      error: 'API key belum dikonfigurasi. Jalankan setupApiKey(key) sekali dari editor Apps Script (lihat docs/deployment di repo).',
      code: 'api_key_not_configured'
    });
  }
  if (e.parameter.key !== apiKey) {
    return jsonResponse({ error: 'API key tidak valid' });
  }
  return null; // lolos
}

// Default pricing data (hanya dipakai initializeSheet untuk sheet baru)
const DEFAULT_PRICING = {
  // Snapshot REVISED pricing (revisi harga owner Des 2026 — workbook
  // Competitive Pricing): panel LONGi 650 Wp Rp2,3jt/unit, baterai
  // LiFePO4 Rp2,5jt/kWh, margin 25%, PPN 11%. Komponen lain = nilai
  // live produksi per 2026-12-20. Sheet produksi LAMA TIDAK tersentuh
  // (ensurePricingKeys hanya menambah key baru, tidak menimpa nilai).
  panelWattage: 650,
  panelPerUnit: 2300000,
  mountingPerPanel: 150000,
  carportPerKwp: 9000000,
  bosPerPanel: 100000,
  spdGroundingPerSystem: 1200000,
  laborPerPanel: 300000,
  laborInverterPerUnit: 500000,
  laborBatteryPerKwh: 250000,
  batteryPerKwh: 2500000,
  bosBatteryPerKwh: 350000,
  surveyDesignFee: 1500000,
  commissioningFee: 1000000,
  logisticsPerPanel: 200000,
  monitoringBasic: 1500000,
  monitoringStandard: 4000000,
  monitoringIndustrial: 8000000,
  inv3k6: 4920000,
  inv6k: 6600000,
  inv8k: 10373000,
  inv10k: 19361000,
  inv3p10k: 26000000,
  inv3p15k: 38000000,
  inv3p20k: 52000000,
  marginPct: 25,
  ppnPct: 11,
  pshHours: 3.75,
  efficiency: 0.98,
};

const LABELS = {
  panelWattage: 'Wattase Panel (Wp)',
  panelPerUnit: 'Harga Panel per Unit (Rp)',
  mountingPerPanel: 'Mounting per Panel (Rp)',
  carportPerKwp: 'Carport per kWp (Rp)',
  bosPerPanel: 'BOS per Panel (Rp)',
  spdGroundingPerSystem: 'SPD + Grounding per Sistem (Rp)',
  laborPerPanel: 'Labor Pasang Panel (Rp)',
  laborInverterPerUnit: 'Labor Pasang Inverter (Rp)',
  laborBatteryPerKwh: 'Labor Baterai per kWh (Rp)',
  batteryPerKwh: 'Harga Baterai per kWh (Rp)',
  bosBatteryPerKwh: 'BOS Baterai per kWh (Rp)',
  surveyDesignFee: 'Biaya Survei & Desain (Rp)',
  commissioningFee: 'Biaya Commissioning (Rp)',
  logisticsPerPanel: 'Logistik per Panel (Rp)',
  monitoringBasic: 'Monitoring Basic (Rp)',
  monitoringStandard: 'Monitoring Standard (Rp)',
  monitoringIndustrial: 'Monitoring Industrial (Rp)',
  inv3k6: 'Inverter Hybrid 3.600W (Rp)',
  inv6k: 'Inverter Hybrid 6.000W (Rp)',
  inv8k: 'Inverter Hybrid 8.000W (Rp)',
  inv10k: 'Inverter Hybrid 10.000W (Rp)',
  inv3p10k: 'Inverter Hybrid 10kW 3-Fase (Rp)',
  inv3p15k: 'Inverter Hybrid 15kW 3-Fase (Rp)',
  inv3p20k: 'Inverter Hybrid 20kW 3-Fase (Rp)',
  marginPct: 'Margin (%)',
  ppnPct: 'PPN (%)',
  pshHours: 'PSH Jambi (jam)',
  efficiency: 'Efisiensi Sistem',
  rentalAnnualDiscountPct: 'Diskon Sewa Tahunan (%)',
  evChargerAcUnit: 'Charger EV AC 7,2 kW (unit)',
  evChargerInstall: 'Instalasi charger + panel listrik khusus EV',
  evCommissioning: 'Komisioning & sertifikat instalasi EV',
  evIntegration52: 'Engineering & integrasi sistem EV — paket 5,2 kWp',
  evIntegration78: 'Engineering & integrasi sistem EV — paket 7,8 kWp',
  evIntegration104: 'Engineering & integrasi sistem EV — paket 10,4 kWp',
  iotSetupBasic: 'Instalasi & konfigurasi monitoring (basic)',
  iotSetupStandard: 'Instalasi & konfigurasi monitoring (standard)',
  iotSetupIndustrial: 'Instalasi, konfigurasi SCADA & training (industrial)',
  cctv4mpUnit: 'Kamera solar CCTV 4MP (panel+baterai terintegrasi)',
  cctv8mpUnit: 'Kamera solar CCTV 8MP 4K (panel+baterai terintegrasi)',
  cctvInstallPerTitik: 'Instalasi CCTV solar per titik',
  nvrCameraUnit: 'Kamera kit 4MP utk paket NVR (harga volume)',
  nvrRecorderUnit: 'NVR 1TB + rekam 30 hari',
  nvrPowerKit: 'Panel 100Wp + baterai kit NVR',
  nvrInstallKit: 'Instalasi 4 titik + konfigurasi NVR',
  pump1hpUnit: 'Pompa submersible 1 HP (unit)',
  pump15Unit: 'Pompa submersible 1,5 HP (unit)',
  pump2Unit: 'Pompa submersible 2 HP (unit)',
  pump3Unit: 'Pompa submersible 3 HP (unit)',
  mpptPumpController: 'MPPT solar pump controller',
  pumpInstall1hp: 'Instalasi pompa, perpipaan & pengujian (1 HP)',
  pumpInstall15: 'Instalasi pompa, perpipaan & pengujian (1,5 HP)',
  pumpInstall2: 'Instalasi pompa, perpipaan & pengujian (2 HP)',
  pumpInstall3: 'Instalasi pompa, perpipaan & pengujian (3 HP)',
  pjutsUnit30w: 'Lampu PJU all-in-one 30W (panel+baterai+LED)',
  pjutsUnit40w: 'Lampu PJU all-in-one 40W (panel+baterai+LED)',
  pjutsUnit60w: 'Lampu PJU all-in-one 60W (panel+baterai+LED)',
  pjutsUnit80w: 'Lampu PJU all-in-one 80W (panel+baterai+LED)',
  pjutsUnit100w: 'Lampu PJU all-in-one 100W (panel+baterai+LED)',
  pjutsUnit150w: 'Lampu PJU all-in-one 150W (panel+baterai+LED)',
  pjutsTiangStandar: 'Tiang & dudukan PJUTS (30–40W)',
  pjutsTiangMedium: 'Tiang & dudukan PJUTS (60–80W)',
  pjutsTiangHeavy: 'Tiang & dudukan PJUTS (100W)',
  pjutsTiangXL: 'Tiang & dudukan PJUTS (150W)',
  pjutsPasangStandar: 'Pemasangan PJUTS — pondasi+kabel (30W)',
  pjutsPasangMedium: 'Pemasangan PJUTS — pondasi+kabel (40–60W)',
  pjutsPasangBesar: 'Pemasangan PJUTS — pondasi+kabel (80W)',
  pjutsPasangHeavy: 'Pemasangan PJUTS — pondasi+kabel (100W)',
  pjutsPasangXL: 'Pemasangan PJUTS — pondasi+kabel (150W)',
  rentHppMonthlyStarter: 'Biaya bulanan paket sewa Starter (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)',
  rentBuyHppStarter: 'HPP paket beli tunai Starter (perangkat + instalasi — harga khusus program sewa)',
  rentHppMonthlyHome: 'Biaya bulanan paket sewa Home (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)',
  rentBuyHppHome: 'HPP paket beli tunai Home (perangkat + instalasi — harga khusus program sewa)',
  rentHppMonthlyFamily: 'Biaya bulanan paket sewa Family (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)',
  rentBuyHppFamily: 'HPP paket beli tunai Family (perangkat + instalasi — harga khusus program sewa)',
  rentHppMonthlyPremium: 'Biaya bulanan paket sewa Premium (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)',
  rentBuyHppPremium: 'HPP paket beli tunai Premium (perangkat + instalasi — harga khusus program sewa)',
  rentHppMonthlyBusiness: 'Biaya bulanan paket sewa Business (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)',
  rentBuyHppBusiness: 'HPP paket beli tunai Business (perangkat + instalasi — harga khusus program sewa)',
  rentHppMonthlyEstate: 'Biaya bulanan paket sewa Estate (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)',
  rentBuyHppEstate: 'HPP paket beli tunai Estate (perangkat + instalasi — harga khusus program sewa)',
  rentHppMonthlyVilla: 'Biaya bulanan paket sewa Villa (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)',
  rentBuyHppVilla: 'HPP paket beli tunai Villa (perangkat + instalasi — harga khusus program sewa)',
  rentHppMonthlyCommercial: 'Biaya bulanan paket sewa Commercial (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)',
  rentBuyHppCommercial: 'HPP paket beli tunai Commercial (perangkat + instalasi — harga khusus program sewa)',
  rentHppMonthlyIndustrial: 'Biaya bulanan paket sewa Industrial (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)',
  rentBuyHppIndustrial: 'HPP paket beli tunai Industrial (perangkat + instalasi — harga khusus program sewa)',
  rentHppMonthlyEnterprise: 'Biaya bulanan paket sewa Enterprise (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)',
  rentBuyHppEnterprise: 'HPP paket beli tunai Enterprise (perangkat + instalasi — harga khusus program sewa)',
  rentalInstall1to3: 'Biaya survei & instalasi awal sewa (tier 1–3 kWp)',
  rentalInstall4to7: 'Biaya survei & instalasi awal sewa (tier 4–7 kWp)',
  rentalInstall8to10: 'Biaya survei & instalasi awal sewa (tier 8–10 kWp)',
  jasaMarginPct: 'Margin paket jasa/program (%) — 0 = harga final = penjumlahan item',
  jasaPpnPct: 'PPN paket jasa/program (%)',
  jasaTeknisiPerKunjungan: 'Jasa teknisi lapangan (per teknisi per kunjungan)',
  transportPerKunjungan: 'Transport & mobilisasi per kunjungan',
  emergencyCalloutFee: 'Call-out layanan darurat',
  auditLayananFee: 'Metodologi & instrumen audit sistem',
  pengujianThermalScan: 'Pengujian performa & thermal scan',
  laporanTeknis: 'Laporan teknis & rekomendasi',
};

const CATEGORIES = {
  panelWattage: 'Komponen',
  panelPerUnit: 'Komponen',
  mountingPerPanel: 'Komponen',
  carportPerKwp: 'Komponen',
  bosPerPanel: 'Komponen',
  spdGroundingPerSystem: 'Komponen',
  laborPerPanel: 'Komponen',
  laborInverterPerUnit: 'Komponen',
  laborBatteryPerKwh: 'Komponen',
  batteryPerKwh: 'Komponen',
  bosBatteryPerKwh: 'Komponen',
  surveyDesignFee: 'Komponen',
  commissioningFee: 'Komponen',
  logisticsPerPanel: 'Komponen',
  monitoringBasic: 'Komponen',
  monitoringStandard: 'Komponen',
  monitoringIndustrial: 'Komponen',
  inv3k6: 'Inverter',
  inv6k: 'Inverter',
  inv8k: 'Inverter',
  inv10k: 'Inverter',
  inv3p10k: 'Inverter',
  inv3p15k: 'Inverter',
  inv3p20k: 'Inverter',
  marginPct: 'Pengaturan',
  ppnPct: 'Pengaturan',
  pshHours: 'Pengaturan',
  efficiency: 'Pengaturan',
  rentalAnnualDiscountPct: 'Pengaturan',
  evChargerAcUnit: 'EV Charging',
  evChargerInstall: 'EV Charging',
  evCommissioning: 'EV Charging',
  evIntegration52: 'EV Charging',
  evIntegration78: 'EV Charging',
  evIntegration104: 'EV Charging',
  iotSetupBasic: 'Smart IoT',
  iotSetupStandard: 'Smart IoT',
  iotSetupIndustrial: 'Smart IoT',
  cctv4mpUnit: 'Smart IoT',
  cctv8mpUnit: 'Smart IoT',
  cctvInstallPerTitik: 'Smart IoT',
  nvrCameraUnit: 'Smart IoT',
  nvrRecorderUnit: 'Smart IoT',
  nvrPowerKit: 'Smart IoT',
  nvrInstallKit: 'Smart IoT',
  pump1hpUnit: 'Solar Pump',
  pump15Unit: 'Solar Pump',
  pump2Unit: 'Solar Pump',
  pump3Unit: 'Solar Pump',
  mpptPumpController: 'Solar Pump',
  pumpInstall1hp: 'Solar Pump',
  pumpInstall15: 'Solar Pump',
  pumpInstall2: 'Solar Pump',
  pumpInstall3: 'Solar Pump',
  pjutsUnit30w: 'PJUTS',
  pjutsUnit40w: 'PJUTS',
  pjutsUnit60w: 'PJUTS',
  pjutsUnit80w: 'PJUTS',
  pjutsUnit100w: 'PJUTS',
  pjutsUnit150w: 'PJUTS',
  pjutsTiangStandar: 'PJUTS',
  pjutsTiangMedium: 'PJUTS',
  pjutsTiangHeavy: 'PJUTS',
  pjutsTiangXL: 'PJUTS',
  pjutsPasangStandar: 'PJUTS',
  pjutsPasangMedium: 'PJUTS',
  pjutsPasangBesar: 'PJUTS',
  pjutsPasangHeavy: 'PJUTS',
  pjutsPasangXL: 'PJUTS',
  rentHppMonthlyStarter: 'Sewa PLTS',
  rentBuyHppStarter: 'Sewa PLTS',
  rentHppMonthlyHome: 'Sewa PLTS',
  rentBuyHppHome: 'Sewa PLTS',
  rentHppMonthlyFamily: 'Sewa PLTS',
  rentBuyHppFamily: 'Sewa PLTS',
  rentHppMonthlyPremium: 'Sewa PLTS',
  rentBuyHppPremium: 'Sewa PLTS',
  rentHppMonthlyBusiness: 'Sewa PLTS',
  rentBuyHppBusiness: 'Sewa PLTS',
  rentHppMonthlyEstate: 'Sewa PLTS',
  rentBuyHppEstate: 'Sewa PLTS',
  rentHppMonthlyVilla: 'Sewa PLTS',
  rentBuyHppVilla: 'Sewa PLTS',
  rentHppMonthlyCommercial: 'Sewa PLTS',
  rentBuyHppCommercial: 'Sewa PLTS',
  rentHppMonthlyIndustrial: 'Sewa PLTS',
  rentBuyHppIndustrial: 'Sewa PLTS',
  rentHppMonthlyEnterprise: 'Sewa PLTS',
  rentBuyHppEnterprise: 'Sewa PLTS',
  rentalInstall1to3: 'Sewa PLTS',
  rentalInstall4to7: 'Sewa PLTS',
  rentalInstall8to10: 'Sewa PLTS',
  jasaMarginPct: 'Pengaturan',
  jasaPpnPct: 'Pengaturan',
  jasaTeknisiPerKunjungan: 'Jasa & Maintenance',
  transportPerKunjungan: 'Jasa & Maintenance',
  emergencyCalloutFee: 'Jasa & Maintenance',
  auditLayananFee: 'Jasa & Maintenance',
  pengujianThermalScan: 'Jasa & Maintenance',
  laporanTeknis: 'Jasa & Maintenance',
};
