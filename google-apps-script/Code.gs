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
 *   - DEFAULT_PRICING = snapshot LIVE produksi 2026-12-20 (panel 650 Wp
 *     Rp2,6jt; baterai Rp1,3jt/kWh; margin 35%; PPN 11%) — hanya untuk
 *     pembuatan sheet BARU. Keputusan owner 23 Des 2026: revisi harga
 *     (2,3jt / 2,5jt / 25) DITUNDA ke fase migrasi harga terpisah.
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
  // Snapshot LIVE produksi per 2026-12-20 (panel LONGi 650 Wp Rp2,6jt/unit,
  // baterai LiFePO4 Rp1,3jt/kWh, margin 35%, PPN 11%). Keputusan owner
  // 23 Des 2026: revisi harga (2,3jt / 2,5jt / 25) ditunda ke fase migrasi
  // harga terpisah — nilai default tidak boleh memakai harga usulan baru
  // selama sheet produksi masih memakai harga lama. Sheet produksi LAMA
  // TIDAK tersentuh (ensurePricingKeys hanya menambah key baru, tidak
  // menimpa nilai).
  panelWattage: 650,
  panelPerUnit: 2600000,
  mountingPerPanel: 150000,
  carportPerKwp: 9000000,
  bosPerPanel: 100000,
  spdGroundingPerSystem: 1200000,
  laborPerPanel: 300000,
  laborInverterPerUnit: 500000,
  laborBatteryPerKwh: 250000,
  batteryPerKwh: 1300000,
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
  marginPct: 35,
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

// Key baru yang ditambahkan ke tab Pricing bila belum ada (tidak menimpa nilai lama)
const NEW_PRICING_KEYS = [
  // Ditambahkan otomatis ke tab Pricing bila belum ada (tidak menimpa nilai lama).
  { key: "rentalAnnualDiscountPct", value: 5, label: "Diskon Sewa Tahunan (%)", category: "Pengaturan" },
  { key: "evChargerAcUnit", value: 13000000, label: "Charger EV AC 7,2 kW (unit)", category: "EV Charging" },
  { key: "evChargerInstall", value: 2500000, label: "Instalasi charger + panel listrik khusus EV", category: "EV Charging" },
  { key: "evCommissioning", value: 1200000, label: "Komisioning & sertifikat instalasi EV", category: "EV Charging" },
  { key: "evIntegration52", value: 11300000, label: "Engineering & integrasi sistem EV — paket 5,2 kWp", category: "EV Charging" },
  { key: "evIntegration78", value: 17800000, label: "Engineering & integrasi sistem EV — paket 7,8 kWp", category: "EV Charging" },
  { key: "evIntegration104", value: 21650000, label: "Engineering & integrasi sistem EV — paket 10,4 kWp", category: "EV Charging" },
  { key: "iotSetupBasic", value: 1600000, label: "Instalasi & konfigurasi monitoring (basic)", category: "Smart IoT" },
  { key: "iotSetupStandard", value: 4200000, label: "Instalasi & konfigurasi monitoring (standard)", category: "Smart IoT" },
  { key: "iotSetupIndustrial", value: 13000000, label: "Instalasi, konfigurasi SCADA & training (industrial)", category: "Smart IoT" },
  { key: "cctv4mpUnit", value: 6900000, label: "Kamera solar CCTV 4MP (panel+baterai terintegrasi)", category: "Smart IoT" },
  { key: "cctv8mpUnit", value: 10400000, label: "Kamera solar CCTV 8MP 4K (panel+baterai terintegrasi)", category: "Smart IoT" },
  { key: "cctvInstallPerTitik", value: 1600000, label: "Instalasi CCTV solar per titik", category: "Smart IoT" },
  { key: "nvrCameraUnit", value: 4000000, label: "Kamera kit 4MP utk paket NVR (harga volume)", category: "Smart IoT" },
  { key: "nvrRecorderUnit", value: 2500000, label: "NVR 1TB + rekam 30 hari", category: "Smart IoT" },
  { key: "nvrPowerKit", value: 1000000, label: "Panel 100Wp + baterai kit NVR", category: "Smart IoT" },
  { key: "nvrInstallKit", value: 5500000, label: "Instalasi 4 titik + konfigurasi NVR", category: "Smart IoT" },
  { key: "pump1hpUnit", value: 5000000, label: "Pompa submersible 1 HP (unit)", category: "Solar Pump" },
  { key: "pump15Unit", value: 7000000, label: "Pompa submersible 1,5 HP (unit)", category: "Solar Pump" },
  { key: "pump2Unit", value: 10000000, label: "Pompa submersible 2 HP (unit)", category: "Solar Pump" },
  { key: "pump3Unit", value: 16000000, label: "Pompa submersible 3 HP (unit)", category: "Solar Pump" },
  { key: "mpptPumpController", value: 1500000, label: "MPPT solar pump controller", category: "Solar Pump" },
  { key: "pumpInstall1hp", value: 6000000, label: "Instalasi pompa, perpipaan & pengujian (1 HP)", category: "Solar Pump" },
  { key: "pumpInstall15", value: 5500000, label: "Instalasi pompa, perpipaan & pengujian (1,5 HP)", category: "Solar Pump" },
  { key: "pumpInstall2", value: 3900000, label: "Instalasi pompa, perpipaan & pengujian (2 HP)", category: "Solar Pump" },
  { key: "pumpInstall3", value: 5400000, label: "Instalasi pompa, perpipaan & pengujian (3 HP)", category: "Solar Pump" },
  { key: "pumpHybridInverter", value: 4500000, label: "Inverter hybrid pompa (solar + PLN 220V) — unit", category: "Solar Pump" },
  { key: "pumpHybridInstallDelta", value: 1500000, label: "Tambahan instalasi pompa hybrid (panel AC + setelan mode 24 jam)", category: "Solar Pump" },
  { key: "pjutsUnit30w", value: 2200000, label: "Lampu PJU all-in-one 30W (panel+baterai+LED)", category: "PJUTS" },
  { key: "pjutsUnit40w", value: 2700000, label: "Lampu PJU all-in-one 40W (panel+baterai+LED)", category: "PJUTS" },
  { key: "pjutsUnit60w", value: 3900000, label: "Lampu PJU all-in-one 60W (panel+baterai+LED)", category: "PJUTS" },
  { key: "pjutsUnit80w", value: 5500000, label: "Lampu PJU all-in-one 80W (panel+baterai+LED)", category: "PJUTS" },
  { key: "pjutsUnit100w", value: 7300000, label: "Lampu PJU all-in-one 100W (panel+baterai+LED)", category: "PJUTS" },
  { key: "pjutsUnit150w", value: 10000000, label: "Lampu PJU all-in-one 150W (panel+baterai+LED)", category: "PJUTS" },
  { key: "pjutsTiangStandar", value: 500000, label: "Tiang & dudukan PJUTS (30–40W)", category: "PJUTS" },
  { key: "pjutsTiangMedium", value: 600000, label: "Tiang & dudukan PJUTS (60–80W)", category: "PJUTS" },
  { key: "pjutsTiangHeavy", value: 700000, label: "Tiang & dudukan PJUTS (100W)", category: "PJUTS" },
  { key: "pjutsTiangXL", value: 800000, label: "Tiang & dudukan PJUTS (150W)", category: "PJUTS" },
  { key: "pjutsPasangStandar", value: 300000, label: "Pemasangan PJUTS — pondasi+kabel (30W)", category: "PJUTS" },
  { key: "pjutsPasangMedium", value: 500000, label: "Pemasangan PJUTS — pondasi+kabel (40–60W)", category: "PJUTS" },
  { key: "pjutsPasangBesar", value: 600000, label: "Pemasangan PJUTS — pondasi+kabel (80W)", category: "PJUTS" },
  { key: "pjutsPasangHeavy", value: 700000, label: "Pemasangan PJUTS — pondasi+kabel (100W)", category: "PJUTS" },
  { key: "pjutsPasangXL", value: 1200000, label: "Pemasangan PJUTS — pondasi+kabel (150W)", category: "PJUTS" },
  { key: "rentHppMonthlyStarter", value: 700000, label: "Biaya bulanan paket sewa Starter (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)", category: "Sewa PLTS" },
  { key: "rentBuyHppStarter", value: 25000000, label: "HPP paket beli tunai Starter (perangkat + instalasi — harga khusus program sewa)", category: "Sewa PLTS" },
  { key: "rentHppMonthlyHome", value: 1250000, label: "Biaya bulanan paket sewa Home (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)", category: "Sewa PLTS" },
  { key: "rentBuyHppHome", value: 45000000, label: "HPP paket beli tunai Home (perangkat + instalasi — harga khusus program sewa)", category: "Sewa PLTS" },
  { key: "rentHppMonthlyFamily", value: 1750000, label: "Biaya bulanan paket sewa Family (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)", category: "Sewa PLTS" },
  { key: "rentBuyHppFamily", value: 63000000, label: "HPP paket beli tunai Family (perangkat + instalasi — harga khusus program sewa)", category: "Sewa PLTS" },
  { key: "rentHppMonthlyPremium", value: 2250000, label: "Biaya bulanan paket sewa Premium (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)", category: "Sewa PLTS" },
  { key: "rentBuyHppPremium", value: 81000000, label: "HPP paket beli tunai Premium (perangkat + instalasi — harga khusus program sewa)", category: "Sewa PLTS" },
  { key: "rentHppMonthlyBusiness", value: 2750000, label: "Biaya bulanan paket sewa Business (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)", category: "Sewa PLTS" },
  { key: "rentBuyHppBusiness", value: 98000000, label: "HPP paket beli tunai Business (perangkat + instalasi — harga khusus program sewa)", category: "Sewa PLTS" },
  { key: "rentHppMonthlyEstate", value: 3200000, label: "Biaya bulanan paket sewa Estate (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)", category: "Sewa PLTS" },
  { key: "rentBuyHppEstate", value: 114000000, label: "HPP paket beli tunai Estate (perangkat + instalasi — harga khusus program sewa)", category: "Sewa PLTS" },
  { key: "rentHppMonthlyVilla", value: 3600000, label: "Biaya bulanan paket sewa Villa (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)", category: "Sewa PLTS" },
  { key: "rentBuyHppVilla", value: 129000000, label: "HPP paket beli tunai Villa (perangkat + instalasi — harga khusus program sewa)", category: "Sewa PLTS" },
  { key: "rentHppMonthlyCommercial", value: 4000000, label: "Biaya bulanan paket sewa Commercial (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)", category: "Sewa PLTS" },
  { key: "rentBuyHppCommercial", value: 143000000, label: "HPP paket beli tunai Commercial (perangkat + instalasi — harga khusus program sewa)", category: "Sewa PLTS" },
  { key: "rentHppMonthlyIndustrial", value: 4350000, label: "Biaya bulanan paket sewa Industrial (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)", category: "Sewa PLTS" },
  { key: "rentBuyHppIndustrial", value: 156000000, label: "HPP paket beli tunai Industrial (perangkat + instalasi — harga khusus program sewa)", category: "Sewa PLTS" },
  { key: "rentHppMonthlyEnterprise", value: 5000000, label: "Biaya bulanan paket sewa Enterprise (= HPP beli tunai ÷ 36, dibulatkan ke atas ke Rp50.000)", category: "Sewa PLTS" },
  { key: "rentBuyHppEnterprise", value: 180000000, label: "HPP paket beli tunai Enterprise (perangkat + instalasi — harga khusus program sewa)", category: "Sewa PLTS" },
  { key: "rentalInstall1to3", value: 2000000, label: "Biaya survei & instalasi awal sewa (tier 1–3 kWp)", category: "Sewa PLTS" },
  { key: "rentalInstall4to7", value: 5000000, label: "Biaya survei & instalasi awal sewa (tier 4–7 kWp)", category: "Sewa PLTS" },
  { key: "rentalInstall8to10", value: 8000000, label: "Biaya survei & instalasi awal sewa (tier 8–10 kWp)", category: "Sewa PLTS" },
  { key: "jasaMarginPct", value: 0, label: "Margin paket jasa/program (%) — 0 = harga final = penjumlahan item", category: "Pengaturan" },
  { key: "jasaPpnPct", value: 0, label: "PPN paket jasa/program (%)", category: "Pengaturan" },
  { key: "jasaTeknisiPerKunjungan", value: 600000, label: "Jasa teknisi lapangan (per teknisi per kunjungan)", category: "Jasa & Maintenance" },
  { key: "transportPerKunjungan", value: 300000, label: "Transport & mobilisasi per kunjungan", category: "Jasa & Maintenance" },
  { key: "emergencyCalloutFee", value: 1000000, label: "Call-out layanan darurat", category: "Jasa & Maintenance" },
  { key: "auditLayananFee", value: 500000, label: "Metodologi & instrumen audit sistem", category: "Jasa & Maintenance" },
  { key: "pengujianThermalScan", value: 1000000, label: "Pengujian performa & thermal scan", category: "Jasa & Maintenance" },
  { key: "laporanTeknis", value: 1000000, label: "Laporan teknis & rekomendasi", category: "Jasa & Maintenance" },
];

// ==================== DATA PAKET (66 baris) ====================
// Format: [key, segmen, nama, satuan, hargaSitusSaatIni, jenis, catatan]
//         + elemen ke-8 OPSIONAL: harga manual (kolom K tab Packages)
// jenis: 'bom' = harga auto dari BOM; 'rental-annual' = auto dari bulanan x diskon;
//        'statik' = fallback ke harga situs saat ini sampai BOM diisi.
const PACKAGES = [
  ["plts-1.3", "PLTS Hybrid — Rumah", "Paket 1.3 kWp", "paket (sekali bayar)", 35900000, "bom", "BOM lengkap — auto = HPP komponen x margin x PPN, pembulatan Rp100rb (rumus identik situs)."],
  ["plts-2.6", "PLTS Hybrid — Rumah", "Paket 2.6 kWp", "paket (sekali bayar)", 53000000, "bom", "BOM lengkap — auto = HPP komponen x margin x PPN, pembulatan Rp100rb (rumus identik situs)."],
  ["plts-3.25", "PLTS Hybrid — Rumah", "Paket 3.25 kWp", "paket (sekali bayar)", 61600000, "bom", "BOM lengkap — auto = HPP komponen x margin x PPN, pembulatan Rp100rb (rumus identik situs)."],
  ["plts-5.2", "PLTS Hybrid — Rumah", "Paket 5.2 kWp", "paket (sekali bayar)", 94800000, "bom", "BOM lengkap — auto = HPP komponen x margin x PPN, pembulatan Rp100rb (rumus identik situs)."],
  ["plts-7.15", "PLTS Hybrid — Bisnis", "Paket 7.15 kWp", "paket (sekali bayar)", 126500000, "bom", "BOM lengkap — auto = HPP komponen x margin x PPN, pembulatan Rp100rb (rumus identik situs)."],
  ["plts-10.4", "PLTS Hybrid — Bisnis", "Paket 10.4 kWp", "paket (sekali bayar)", 172400000, "bom", "BOM lengkap — auto = HPP komponen x margin x PPN, pembulatan Rp100rb (rumus identik situs)."],
  ["plts-11.7", "PLTS Hybrid — Industri", "Paket 11.7 kWp", "paket (sekali bayar)", 201500000, "bom", "BOM lengkap — auto = HPP komponen x margin x PPN, pembulatan Rp100rb (rumus identik situs)."],
  ["plts-20.8", "PLTS Hybrid — Industri", "Paket 20.8 kWp", "paket (sekali bayar)", 360400000, "bom", "BOM lengkap — auto = HPP komponen x margin x PPN, pembulatan Rp100rb (rumus identik situs)."],
  ["ev-charger-only", "EV Charging", "EV Home Charger Only", "paket", 25000000, "bom", "BOM lengkap. Auto = (charger + instalasi + komisioning) x margin x PPN."],
  ["ev-solar-5.2", "EV Charging", "EV Solar 5.2 kWp + Charger", "paket", 135000000, "bom", "BOM lengkap: panel + inverter hybrid + charger EV + BOS + jasa + engineering EV."],
  ["ev-solar-7.8", "EV Charging", "EV Solar 7.8 kWp + Charger", "paket", 185000000, "bom", "BOM lengkap: panel + inverter hybrid + charger EV + BOS + jasa + engineering EV."],
  ["ev-solar-10.4", "EV Charging", "EV Solar 10.4 kWp + Charger", "paket", 240000000, "bom", "BOM lengkap: panel + inverter 3-fase + charger EV + BOS + jasa + engineering EV."],
  ["rental-starter-monthly", "Sewa PLTS", "Starter — Sewa Bulanan", "per bulan", 700000, "rental-monthly", "ATURAN RESMI: sewa bulanan = HPP beli tunai (rentBuyHpp) ÷ 36, dibulatkan ke atas ke kelipatan Rp50rb — rumus otomatis via applyRentalMonthlyRule36(). Ubah harga beli tunai, bulanan ikut."],
  ["rental-starter-annual", "Sewa PLTS", "Starter — Sewa Tahunan", "per tahun (di muka)", 7980000, "rental-annual", "Auto = bulanan final x 12 x (1 - diskon tahunan). Diskon diatur di Pricing: rentalAnnualDiscountPct."],
  ["rental-starter-buy", "Sewa PLTS", "Starter — Harga Beli", "sekali bayar", 25000000, "jasa", "Program sewa: HPP beli tunai di Pricing (key rentBuyHpp). Model jasa (margin 0)."],
  ["rental-home-monthly", "Sewa PLTS", "Home — Sewa Bulanan", "per bulan", 1250000, "rental-monthly", "ATURAN RESMI: sewa bulanan = HPP beli tunai (rentBuyHpp) ÷ 36, dibulatkan ke atas ke kelipatan Rp50rb — rumus otomatis via applyRentalMonthlyRule36(). Ubah harga beli tunai, bulanan ikut."],
  ["rental-home-annual", "Sewa PLTS", "Home — Sewa Tahunan", "per tahun (di muka)", 14250000, "rental-annual", "Auto = bulanan final x 12 x (1 - diskon tahunan). Diskon diatur di Pricing: rentalAnnualDiscountPct."],
  ["rental-home-buy", "Sewa PLTS", "Home — Harga Beli", "sekali bayar", 45000000, "jasa", "Program sewa: HPP beli tunai di Pricing (key rentBuyHpp). Model jasa (margin 0)."],
  ["rental-family-monthly", "Sewa PLTS", "Family — Sewa Bulanan", "per bulan", 1750000, "rental-monthly", "ATURAN RESMI: sewa bulanan = HPP beli tunai (rentBuyHpp) ÷ 36, dibulatkan ke atas ke kelipatan Rp50rb — rumus otomatis via applyRentalMonthlyRule36(). Ubah harga beli tunai, bulanan ikut."],
  ["rental-family-annual", "Sewa PLTS", "Family — Sewa Tahunan", "per tahun (di muka)", 19950000, "rental-annual", "Auto = bulanan final x 12 x (1 - diskon tahunan). Diskon diatur di Pricing: rentalAnnualDiscountPct."],
  ["rental-family-buy", "Sewa PLTS", "Family — Harga Beli", "sekali bayar", 63000000, "jasa", "Program sewa: HPP beli tunai di Pricing (key rentBuyHpp). Model jasa (margin 0)."],
  ["rental-premium-monthly", "Sewa PLTS", "Premium — Sewa Bulanan", "per bulan", 2250000, "rental-monthly", "ATURAN RESMI: sewa bulanan = HPP beli tunai (rentBuyHpp) ÷ 36, dibulatkan ke atas ke kelipatan Rp50rb — rumus otomatis via applyRentalMonthlyRule36(). Ubah harga beli tunai, bulanan ikut."],
  ["rental-premium-annual", "Sewa PLTS", "Premium — Sewa Tahunan", "per tahun (di muka)", 25650000, "rental-annual", "Auto = bulanan final x 12 x (1 - diskon tahunan). Diskon diatur di Pricing: rentalAnnualDiscountPct."],
  ["rental-premium-buy", "Sewa PLTS", "Premium — Harga Beli", "sekali bayar", 81000000, "jasa", "Program sewa: HPP beli tunai di Pricing (key rentBuyHpp). Model jasa (margin 0)."],
  ["rental-business-monthly", "Sewa PLTS", "Business — Sewa Bulanan", "per bulan", 2750000, "rental-monthly", "ATURAN RESMI: sewa bulanan = HPP beli tunai (rentBuyHpp) ÷ 36, dibulatkan ke atas ke kelipatan Rp50rb — rumus otomatis via applyRentalMonthlyRule36(). Ubah harga beli tunai, bulanan ikut."],
  ["rental-business-annual", "Sewa PLTS", "Business — Sewa Tahunan", "per tahun (di muka)", 31350000, "rental-annual", "Auto = bulanan final x 12 x (1 - diskon tahunan). Diskon diatur di Pricing: rentalAnnualDiscountPct."],
  ["rental-business-buy", "Sewa PLTS", "Business — Harga Beli", "sekali bayar", 98000000, "jasa", "Program sewa: HPP beli tunai di Pricing (key rentBuyHpp). Model jasa (margin 0)."],
  ["rental-estate-monthly", "Sewa PLTS", "Estate — Sewa Bulanan", "per bulan", 3200000, "rental-monthly", "ATURAN RESMI: sewa bulanan = HPP beli tunai (rentBuyHpp) ÷ 36, dibulatkan ke atas ke kelipatan Rp50rb — rumus otomatis via applyRentalMonthlyRule36(). Ubah harga beli tunai, bulanan ikut."],
  ["rental-estate-annual", "Sewa PLTS", "Estate — Sewa Tahunan", "per tahun (di muka)", 36480000, "rental-annual", "Auto = bulanan final x 12 x (1 - diskon tahunan). Diskon diatur di Pricing: rentalAnnualDiscountPct."],
  ["rental-estate-buy", "Sewa PLTS", "Estate — Harga Beli", "sekali bayar", 114000000, "jasa", "Program sewa: HPP beli tunai di Pricing (key rentBuyHpp). Model jasa (margin 0)."],
  ["rental-villa-monthly", "Sewa PLTS", "Villa — Sewa Bulanan", "per bulan", 3600000, "rental-monthly", "ATURAN RESMI: sewa bulanan = HPP beli tunai (rentBuyHpp) ÷ 36, dibulatkan ke atas ke kelipatan Rp50rb — rumus otomatis via applyRentalMonthlyRule36(). Ubah harga beli tunai, bulanan ikut."],
  ["rental-villa-annual", "Sewa PLTS", "Villa — Sewa Tahunan", "per tahun (di muka)", 41040000, "rental-annual", "Auto = bulanan final x 12 x (1 - diskon tahunan). Diskon diatur di Pricing: rentalAnnualDiscountPct."],
  ["rental-villa-buy", "Sewa PLTS", "Villa — Harga Beli", "sekali bayar", 129000000, "jasa", "Program sewa: HPP beli tunai di Pricing (key rentBuyHpp). Model jasa (margin 0)."],
  ["rental-commercial-monthly", "Sewa PLTS", "Commercial — Sewa Bulanan", "per bulan", 4000000, "rental-monthly", "ATURAN RESMI: sewa bulanan = HPP beli tunai (rentBuyHpp) ÷ 36, dibulatkan ke atas ke kelipatan Rp50rb — rumus otomatis via applyRentalMonthlyRule36(). Ubah harga beli tunai, bulanan ikut."],
  ["rental-commercial-annual", "Sewa PLTS", "Commercial — Sewa Tahunan", "per tahun (di muka)", 45600000, "rental-annual", "Auto = bulanan final x 12 x (1 - diskon tahunan). Diskon diatur di Pricing: rentalAnnualDiscountPct."],
  ["rental-commercial-buy", "Sewa PLTS", "Commercial — Harga Beli", "sekali bayar", 143000000, "jasa", "Program sewa: HPP beli tunai di Pricing (key rentBuyHpp). Model jasa (margin 0)."],
  ["rental-industrial-monthly", "Sewa PLTS", "Industrial — Sewa Bulanan", "per bulan", 4350000, "rental-monthly", "ATURAN RESMI: sewa bulanan = HPP beli tunai (rentBuyHpp) ÷ 36, dibulatkan ke atas ke kelipatan Rp50rb — rumus otomatis via applyRentalMonthlyRule36(). Ubah harga beli tunai, bulanan ikut."],
  ["rental-industrial-annual", "Sewa PLTS", "Industrial — Sewa Tahunan", "per tahun (di muka)", 49590000, "rental-annual", "Auto = bulanan final x 12 x (1 - diskon tahunan). Diskon diatur di Pricing: rentalAnnualDiscountPct."],
  ["rental-industrial-buy", "Sewa PLTS", "Industrial — Harga Beli", "sekali bayar", 156000000, "jasa", "Program sewa: HPP beli tunai di Pricing (key rentBuyHpp). Model jasa (margin 0)."],
  ["rental-enterprise-monthly", "Sewa PLTS", "Enterprise — Sewa Bulanan", "per bulan", 5000000, "rental-monthly", "ATURAN RESMI: sewa bulanan = HPP beli tunai (rentBuyHpp) ÷ 36, dibulatkan ke atas ke kelipatan Rp50rb — rumus otomatis via applyRentalMonthlyRule36(). Ubah harga beli tunai, bulanan ikut."],
  ["rental-enterprise-annual", "Sewa PLTS", "Enterprise — Sewa Tahunan", "per tahun (di muka)", 57000000, "rental-annual", "Auto = bulanan final x 12 x (1 - diskon tahunan). Diskon diatur di Pricing: rentalAnnualDiscountPct."],
  ["rental-enterprise-buy", "Sewa PLTS", "Enterprise — Harga Beli", "sekali bayar", 180000000, "jasa", "Program sewa: HPP beli tunai di Pricing (key rentBuyHpp). Model jasa (margin 0)."],
  ["rental-install-1-3", "Sewa PLTS — Instalasi", "Paket 1 – 3 kWp", "sekali bayar (tier kWp)", 2000000, "jasa", "Jasa survei & instalasi awal sewa. Model jasa: final = penjumlahan item (margin jasa di Pengaturan: jasaMarginPct)."],
  ["rental-install-4-7", "Sewa PLTS — Instalasi", "Paket 4 – 7 kWp", "sekali bayar (tier kWp)", 5000000, "jasa", "Jasa survei & instalasi awal sewa. Model jasa: final = penjumlahan item (margin jasa di Pengaturan: jasaMarginPct)."],
  ["rental-install-8-10", "Sewa PLTS — Instalasi", "Paket 8 – 10 kWp", "sekali bayar (tier kWp)", 8000000, "jasa", "Jasa survei & instalasi awal sewa. Model jasa: final = penjumlahan item (margin jasa di Pengaturan: jasaMarginPct)."],
  ["iot-monitoring-basic", "Smart IoT", "Smart Monitoring Basic", "per sistem", 4600000, "jasa", "Model jasa: modul (Pricing: monitoringBasic) + instalasi & konfigurasi. Beda tipis dgn add-on PLTS (add-on pakai margin 35%+PPN)."],
  ["iot-monitoring-standard", "Smart IoT", "Smart Monitoring Standard", "per sistem", 12200000, "jasa", "Model jasa: modul (Pricing: monitoringStandard) + instalasi & konfigurasi. Beda tipis dgn add-on PLTS."],
  ["iot-monitoring-industrial", "Smart IoT", "Smart Monitoring Industrial", "per sistem", 38000000, "jasa", "Model jasa: modul (Pricing: monitoringIndustrial) + instalasi SCADA + training. Beda tipis dgn add-on PLTS."],
  ["iot-cctv-4mp", "Smart IoT", "Solar CCTV 4MP", "per titik", 8500000, "jasa", "Model jasa: kamera solar 4MP + instalasi per titik (panel & baterai terintegrasi di unit)."],
  ["iot-cctv-8mp", "Smart IoT", "Solar CCTV 8MP", "per titik", 12000000, "jasa", "Model jasa: kamera solar 8MP 4K + instalasi per titik (panel & baterai terintegrasi di unit)."],
  ["iot-cctv-4ch-nvr", "Smart IoT", "Solar CCTV 4CH NVR Kit", "per sistem", 25000000, "jasa", "Model jasa: 4 kamera kit + NVR 1TB + power kit + instalasi 4 titik."],
  ["pump-1hp", "Solar Pump", "Solar Pump 1 HP — Non-Hybrid", "per unit", 19200000, "jasa", "Model jasa: pompa + panel + MPPT controller + mounting/BOS + instalasi & perpipaan (final = penjumlahan). Hanya siang hari.", 19200000],
  ["pump-1.5hp", "Solar Pump", "Solar Pump 1.5 HP — Non-Hybrid", "per unit", 24900000, "jasa", "Model jasa: pompa + 2 panel + MPPT controller + mounting/BOS + instalasi & perpipaan. Hanya siang hari.", 24900000],
  ["pump-2hp", "Solar Pump", "Solar Pump 2 HP — Non-Hybrid", "per unit", 30600000, "jasa", "Model jasa: pompa + 3 panel + MPPT controller + mounting/BOS + instalasi & perpipaan. Hanya siang hari.", 30600000],
  ["pump-3hp", "Solar Pump", "Solar Pump 3 HP — Non-Hybrid", "per unit", 44800000, "jasa", "Model jasa: pompa + 4 panel + MPPT controller + mounting/BOS + instalasi & perpipaan. Hanya siang hari.", 44800000],
  ["pump-1hp-hybrid", "Solar Pump", "Solar Pump 1 HP — Hybrid", "per unit", 23700000, "jasa", "Model jasa: pompa + panel + inverter hybrid (solar + PLN) + mounting/BOS + instalasi hybrid. Operasi 24 jam — malam via PLN; baterai opsional.", 23700000],
  ["pump-1.5hp-hybrid", "Solar Pump", "Solar Pump 1.5 HP — Hybrid", "per unit", 29400000, "jasa", "Model jasa: pompa + 2 panel + inverter hybrid + mounting/BOS + instalasi hybrid. Operasi 24 jam.", 29400000],
  ["pump-2hp-hybrid", "Solar Pump", "Solar Pump 2 HP — Hybrid", "per unit", 35100000, "jasa", "Model jasa: pompa + 3 panel + inverter hybrid + mounting/BOS + instalasi hybrid. Operasi 24 jam.", 35100000],
  ["pump-3hp-hybrid", "Solar Pump", "Solar Pump 3 HP — Hybrid", "per unit", 49300000, "jasa", "Model jasa: pompa + 4 panel + inverter hybrid + mounting/BOS + instalasi hybrid. Operasi 24 jam.", 49300000],
  ["pjuts-30w", "PJUTS", "PJUTS 30W", "per titik lampu", 4500000, "bom", "BOM lengkap: lampu all-in-one + tiang + pemasangan. Auto = HPP x margin x PPN."],
  ["pjuts-40w", "PJUTS", "PJUTS 40W", "per titik lampu", 5500000, "bom", "BOM lengkap: lampu all-in-one + tiang + pemasangan. Auto = HPP x margin x PPN."],
  ["pjuts-60w", "PJUTS", "PJUTS 60W", "per titik lampu", 7500000, "bom", "BOM lengkap: lampu all-in-one + tiang + pemasangan. Auto = HPP x margin x PPN."],
  ["pjuts-80w", "PJUTS", "PJUTS 80W", "per titik lampu", 10000000, "bom", "BOM lengkap: lampu all-in-one + tiang + pemasangan. Auto = HPP x margin x PPN."],
  ["pjuts-100w", "PJUTS", "PJUTS 100W", "per titik lampu", 13000000, "bom", "BOM lengkap: lampu all-in-one + tiang + pemasangan. Auto = HPP x margin x PPN."],
  ["pjuts-150w", "PJUTS", "PJUTS 150W", "per titik lampu", 18000000, "bom", "BOM lengkap: lampu all-in-one + tiang + pemasangan. Auto = HPP x margin x PPN."],
  ["maint-rutin", "Maintenance", "Maintenance Rutin (6 Bulanan)", "/kunjungan", 1500000, "jasa", "Jasa 2 teknisi + transport. Komponen pengganti ditagih terpisah."],
  ["maint-tahunan", "Maintenance", "Maintenance Tahunan Komprehensif", "/tahun", 5000000, "jasa", "Jasa 4 kunjungan teknisi + 2 mobilisasi + pengujian + laporan. Komponen pengganti terpisah."],
  ["maint-emergency", "Maintenance", "Emergency Repair", "mulai (per case)", 2500000, "jasa", "Call-out + 2 teknisi + transport. Komponen pengganti ditagih terpisah."],
  ["maint-audit", "Maintenance", "Audit Sistem PLTS", "/audit", 3000000, "jasa", "Jasa 2 teknisi + metodologi audit + laporan + transport."],
  ["maint-retrofit", "Maintenance", "Retrofit & Upgrade", "konsultasi (Rp 0)", 0, "statik", "Rp 0 by design — konsultasi dulu, penawaran per proyek. Tanpa BOM."],
];

// ==================== DATA BOM (rincian komponen per paket) ====================
// Format: [paket_key, item_kode (key di tab Pricing), qty, satuan]
const BOM_DATA = [
  ["plts-1.3", "panelPerUnit", 2, "panel"],
  ["plts-1.3", "mountingPerPanel", 2, "panel"],
  ["plts-1.3", "bosPerPanel", 2, "panel"],
  ["plts-1.3", "laborPerPanel", 2, "panel"],
  ["plts-1.3", "logisticsPerPanel", 2, "panel"],
  ["plts-1.3", "inv3k6", 1, "unit"],
  ["plts-1.3", "laborInverterPerUnit", 1, "unit"],
  ["plts-1.3", "spdGroundingPerSystem", 1, "sistem"],
  ["plts-1.3", "surveyDesignFee", 1, "sistem"],
  ["plts-1.3", "commissioningFee", 1, "sistem"],
  ["plts-2.6", "panelPerUnit", 4, "panel"],
  ["plts-2.6", "mountingPerPanel", 4, "panel"],
  ["plts-2.6", "bosPerPanel", 4, "panel"],
  ["plts-2.6", "laborPerPanel", 4, "panel"],
  ["plts-2.6", "logisticsPerPanel", 4, "panel"],
  ["plts-2.6", "inv3k6", 1, "unit"],
  ["plts-2.6", "laborInverterPerUnit", 1, "unit"],
  ["plts-2.6", "spdGroundingPerSystem", 1, "sistem"],
  ["plts-2.6", "surveyDesignFee", 1, "sistem"],
  ["plts-2.6", "commissioningFee", 1, "sistem"],
  ["plts-3.25", "panelPerUnit", 5, "panel"],
  ["plts-3.25", "mountingPerPanel", 5, "panel"],
  ["plts-3.25", "bosPerPanel", 5, "panel"],
  ["plts-3.25", "laborPerPanel", 5, "panel"],
  ["plts-3.25", "logisticsPerPanel", 5, "panel"],
  ["plts-3.25", "inv3k6", 1, "unit"],
  ["plts-3.25", "laborInverterPerUnit", 1, "unit"],
  ["plts-3.25", "spdGroundingPerSystem", 1, "sistem"],
  ["plts-3.25", "surveyDesignFee", 1, "sistem"],
  ["plts-3.25", "commissioningFee", 1, "sistem"],
  ["plts-5.2", "panelPerUnit", 8, "panel"],
  ["plts-5.2", "mountingPerPanel", 8, "panel"],
  ["plts-5.2", "bosPerPanel", 8, "panel"],
  ["plts-5.2", "laborPerPanel", 8, "panel"],
  ["plts-5.2", "logisticsPerPanel", 8, "panel"],
  ["plts-5.2", "inv6k", 1, "unit"],
  ["plts-5.2", "laborInverterPerUnit", 1, "unit"],
  ["plts-5.2", "spdGroundingPerSystem", 1, "sistem"],
  ["plts-5.2", "surveyDesignFee", 1, "sistem"],
  ["plts-5.2", "commissioningFee", 1, "sistem"],
  ["plts-7.15", "panelPerUnit", 11, "panel"],
  ["plts-7.15", "mountingPerPanel", 11, "panel"],
  ["plts-7.15", "bosPerPanel", 11, "panel"],
  ["plts-7.15", "laborPerPanel", 11, "panel"],
  ["plts-7.15", "logisticsPerPanel", 11, "panel"],
  ["plts-7.15", "inv8k", 1, "unit"],
  ["plts-7.15", "laborInverterPerUnit", 1, "unit"],
  ["plts-7.15", "spdGroundingPerSystem", 1, "sistem"],
  ["plts-7.15", "surveyDesignFee", 1, "sistem"],
  ["plts-7.15", "commissioningFee", 1, "sistem"],
  ["plts-10.4", "panelPerUnit", 16, "panel"],
  ["plts-10.4", "mountingPerPanel", 16, "panel"],
  ["plts-10.4", "bosPerPanel", 16, "panel"],
  ["plts-10.4", "laborPerPanel", 16, "panel"],
  ["plts-10.4", "logisticsPerPanel", 16, "panel"],
  ["plts-10.4", "inv10k", 1, "unit"],
  ["plts-10.4", "laborInverterPerUnit", 1, "unit"],
  ["plts-10.4", "spdGroundingPerSystem", 1, "sistem"],
  ["plts-10.4", "surveyDesignFee", 1, "sistem"],
  ["plts-10.4", "commissioningFee", 1, "sistem"],
  ["plts-11.7", "panelPerUnit", 18, "panel"],
  ["plts-11.7", "mountingPerPanel", 18, "panel"],
  ["plts-11.7", "bosPerPanel", 18, "panel"],
  ["plts-11.7", "laborPerPanel", 18, "panel"],
  ["plts-11.7", "logisticsPerPanel", 18, "panel"],
  ["plts-11.7", "inv3p10k", 1, "unit"],
  ["plts-11.7", "laborInverterPerUnit", 1, "unit"],
  ["plts-11.7", "spdGroundingPerSystem", 1, "sistem"],
  ["plts-11.7", "surveyDesignFee", 1, "sistem"],
  ["plts-11.7", "commissioningFee", 1, "sistem"],
  ["plts-20.8", "panelPerUnit", 32, "panel"],
  ["plts-20.8", "mountingPerPanel", 32, "panel"],
  ["plts-20.8", "bosPerPanel", 32, "panel"],
  ["plts-20.8", "laborPerPanel", 32, "panel"],
  ["plts-20.8", "logisticsPerPanel", 32, "panel"],
  ["plts-20.8", "inv3p20k", 1, "unit"],
  ["plts-20.8", "laborInverterPerUnit", 1, "unit"],
  ["plts-20.8", "spdGroundingPerSystem", 1, "sistem"],
  ["plts-20.8", "surveyDesignFee", 1, "sistem"],
  ["plts-20.8", "commissioningFee", 1, "sistem"],
  ["ev-charger-only", "evChargerAcUnit", 1, "unit"],
  ["ev-charger-only", "evChargerInstall", 1, "sistem"],
  ["ev-charger-only", "evCommissioning", 1, "sistem"],
  ["ev-solar-5.2", "panelPerUnit", 8, "panel"],
  ["ev-solar-5.2", "mountingPerPanel", 8, "panel"],
  ["ev-solar-5.2", "bosPerPanel", 8, "panel"],
  ["ev-solar-5.2", "laborPerPanel", 8, "panel"],
  ["ev-solar-5.2", "logisticsPerPanel", 8, "panel"],
  ["ev-solar-5.2", "inv6k", 1, "unit"],
  ["ev-solar-5.2", "laborInverterPerUnit", 1, "unit"],
  ["ev-solar-5.2", "spdGroundingPerSystem", 1, "sistem"],
  ["ev-solar-5.2", "surveyDesignFee", 1, "sistem"],
  ["ev-solar-5.2", "commissioningFee", 1, "sistem"],
  ["ev-solar-5.2", "evChargerAcUnit", 1, "unit"],
  ["ev-solar-5.2", "evChargerInstall", 1, "sistem"],
  ["ev-solar-5.2", "evIntegration52", 1, "sistem (5,2 kWp)"],
  ["ev-solar-7.8", "panelPerUnit", 12, "panel"],
  ["ev-solar-7.8", "mountingPerPanel", 12, "panel"],
  ["ev-solar-7.8", "bosPerPanel", 12, "panel"],
  ["ev-solar-7.8", "laborPerPanel", 12, "panel"],
  ["ev-solar-7.8", "logisticsPerPanel", 12, "panel"],
  ["ev-solar-7.8", "inv8k", 1, "unit"],
  ["ev-solar-7.8", "laborInverterPerUnit", 1, "unit"],
  ["ev-solar-7.8", "spdGroundingPerSystem", 1, "sistem"],
  ["ev-solar-7.8", "surveyDesignFee", 1, "sistem"],
  ["ev-solar-7.8", "commissioningFee", 1, "sistem"],
  ["ev-solar-7.8", "evChargerAcUnit", 1, "unit"],
  ["ev-solar-7.8", "evChargerInstall", 1, "sistem"],
  ["ev-solar-7.8", "evIntegration78", 1, "sistem (7,8 kWp)"],
  ["ev-solar-10.4", "panelPerUnit", 16, "panel"],
  ["ev-solar-10.4", "mountingPerPanel", 16, "panel"],
  ["ev-solar-10.4", "bosPerPanel", 16, "panel"],
  ["ev-solar-10.4", "laborPerPanel", 16, "panel"],
  ["ev-solar-10.4", "logisticsPerPanel", 16, "panel"],
  ["ev-solar-10.4", "inv3p10k", 1, "unit"],
  ["ev-solar-10.4", "laborInverterPerUnit", 1, "unit"],
  ["ev-solar-10.4", "spdGroundingPerSystem", 1, "sistem"],
  ["ev-solar-10.4", "surveyDesignFee", 1, "sistem"],
  ["ev-solar-10.4", "commissioningFee", 1, "sistem"],
  ["ev-solar-10.4", "evChargerAcUnit", 1, "unit"],
  ["ev-solar-10.4", "evChargerInstall", 1, "sistem"],
  ["ev-solar-10.4", "evIntegration104", 1, "sistem (10,4 kWp)"],
  ["iot-monitoring-basic", "monitoringBasic", 1, "sistem"],
  ["iot-monitoring-basic", "iotSetupBasic", 1, "sistem"],
  ["iot-monitoring-standard", "monitoringStandard", 1, "sistem"],
  ["iot-monitoring-standard", "iotSetupStandard", 1, "sistem"],
  ["iot-monitoring-industrial", "monitoringIndustrial", 1, "sistem"],
  ["iot-monitoring-industrial", "iotSetupIndustrial", 1, "sistem"],
  ["iot-cctv-4mp", "cctv4mpUnit", 1, "titik"],
  ["iot-cctv-4mp", "cctvInstallPerTitik", 1, "titik"],
  ["iot-cctv-8mp", "cctv8mpUnit", 1, "titik"],
  ["iot-cctv-8mp", "cctvInstallPerTitik", 1, "titik"],
  ["iot-cctv-4ch-nvr", "nvrCameraUnit", 4, "kamera"],
  ["iot-cctv-4ch-nvr", "nvrRecorderUnit", 1, "unit"],
  ["iot-cctv-4ch-nvr", "nvrPowerKit", 1, "unit"],
  ["iot-cctv-4ch-nvr", "nvrInstallKit", 1, "sistem"],
  ["pump-1hp", "pump1hpUnit", 1, "unit"],
  ["pump-1hp", "panelPerUnit", 2, "panel"],
  ["pump-1hp", "mpptPumpController", 1, "unit"],
  ["pump-1hp", "mountingPerPanel", 2, "panel"],
  ["pump-1hp", "bosPerPanel", 2, "panel"],
  ["pump-1hp", "laborPerPanel", 2, "panel"],
  ["pump-1hp", "pumpInstall1hp", 1, "sistem (1 HP)"],
  ["pump-1.5hp", "pump15Unit", 1, "unit"],
  ["pump-1.5hp", "panelPerUnit", 3, "panel"],
  ["pump-1.5hp", "mpptPumpController", 1, "unit"],
  ["pump-1.5hp", "mountingPerPanel", 3, "panel"],
  ["pump-1.5hp", "bosPerPanel", 3, "panel"],
  ["pump-1.5hp", "laborPerPanel", 3, "panel"],
  ["pump-1.5hp", "pumpInstall15", 1, "sistem (1,5 HP)"],
  ["pump-2hp", "pump2Unit", 1, "unit"],
  ["pump-2hp", "panelPerUnit", 4, "panel"],
  ["pump-2hp", "mpptPumpController", 1, "unit"],
  ["pump-2hp", "mountingPerPanel", 4, "panel"],
  ["pump-2hp", "bosPerPanel", 4, "panel"],
  ["pump-2hp", "laborPerPanel", 4, "panel"],
  ["pump-2hp", "pumpInstall2", 1, "sistem (2 HP)"],
  ["pump-3hp", "pump3Unit", 1, "unit"],
  ["pump-3hp", "panelPerUnit", 6, "panel"],
  ["pump-3hp", "mpptPumpController", 1, "unit"],
  ["pump-3hp", "mountingPerPanel", 6, "panel"],
  ["pump-3hp", "bosPerPanel", 6, "panel"],
  ["pump-3hp", "laborPerPanel", 6, "panel"],
  ["pump-3hp", "pumpInstall3", 1, "sistem (3 HP)"],
  ["pump-1hp-hybrid", "pump1hpUnit", 1, "unit"],
  ["pump-1hp-hybrid", "panelPerUnit", 2, "panel"],
  ["pump-1hp-hybrid", "pumpHybridInverter", 1, "unit"],
  ["pump-1hp-hybrid", "mountingPerPanel", 2, "panel"],
  ["pump-1hp-hybrid", "bosPerPanel", 2, "panel"],
  ["pump-1hp-hybrid", "laborPerPanel", 2, "panel"],
  ["pump-1hp-hybrid", "pumpInstall1hp", 1, "sistem (1 HP)"],
  ["pump-1hp-hybrid", "pumpHybridInstallDelta", 1, "sistem (hybrid)"],
  ["pump-1.5hp-hybrid", "pump15Unit", 1, "unit"],
  ["pump-1.5hp-hybrid", "panelPerUnit", 3, "panel"],
  ["pump-1.5hp-hybrid", "pumpHybridInverter", 1, "unit"],
  ["pump-1.5hp-hybrid", "mountingPerPanel", 3, "panel"],
  ["pump-1.5hp-hybrid", "bosPerPanel", 3, "panel"],
  ["pump-1.5hp-hybrid", "laborPerPanel", 3, "panel"],
  ["pump-1.5hp-hybrid", "pumpInstall15", 1, "sistem (1,5 HP)"],
  ["pump-1.5hp-hybrid", "pumpHybridInstallDelta", 1, "sistem (hybrid)"],
  ["pump-2hp-hybrid", "pump2Unit", 1, "unit"],
  ["pump-2hp-hybrid", "panelPerUnit", 4, "panel"],
  ["pump-2hp-hybrid", "pumpHybridInverter", 1, "unit"],
  ["pump-2hp-hybrid", "mountingPerPanel", 4, "panel"],
  ["pump-2hp-hybrid", "bosPerPanel", 4, "panel"],
  ["pump-2hp-hybrid", "laborPerPanel", 4, "panel"],
  ["pump-2hp-hybrid", "pumpInstall2", 1, "sistem (2 HP)"],
  ["pump-2hp-hybrid", "pumpHybridInstallDelta", 1, "sistem (hybrid)"],
  ["pump-3hp-hybrid", "pump3Unit", 1, "unit"],
  ["pump-3hp-hybrid", "panelPerUnit", 6, "panel"],
  ["pump-3hp-hybrid", "pumpHybridInverter", 1, "unit"],
  ["pump-3hp-hybrid", "mountingPerPanel", 6, "panel"],
  ["pump-3hp-hybrid", "bosPerPanel", 6, "panel"],
  ["pump-3hp-hybrid", "laborPerPanel", 6, "panel"],
  ["pump-3hp-hybrid", "pumpInstall3", 1, "sistem (3 HP)"],
  ["pump-3hp-hybrid", "pumpHybridInstallDelta", 1, "sistem (hybrid)"],
  ["pjuts-30w", "pjutsUnit30w", 1, "unit"],
  ["pjuts-30w", "pjutsTiangStandar", 1, "unit"],
  ["pjuts-30w", "pjutsPasangStandar", 1, "titik"],
  ["pjuts-40w", "pjutsUnit40w", 1, "unit"],
  ["pjuts-40w", "pjutsTiangStandar", 1, "unit"],
  ["pjuts-40w", "pjutsPasangMedium", 1, "titik"],
  ["pjuts-60w", "pjutsUnit60w", 1, "unit"],
  ["pjuts-60w", "pjutsTiangMedium", 1, "unit"],
  ["pjuts-60w", "pjutsPasangMedium", 1, "titik"],
  ["pjuts-80w", "pjutsUnit80w", 1, "unit"],
  ["pjuts-80w", "pjutsTiangMedium", 1, "unit"],
  ["pjuts-80w", "pjutsPasangBesar", 1, "titik"],
  ["pjuts-100w", "pjutsUnit100w", 1, "unit"],
  ["pjuts-100w", "pjutsTiangHeavy", 1, "unit"],
  ["pjuts-100w", "pjutsPasangHeavy", 1, "titik"],
  ["pjuts-150w", "pjutsUnit150w", 1, "unit"],
  ["pjuts-150w", "pjutsTiangXL", 1, "unit"],
  ["pjuts-150w", "pjutsPasangXL", 1, "titik"],
  ["rental-starter-monthly", "rentHppMonthlyStarter", 1, "bulan"],
  ["rental-starter-buy", "rentBuyHppStarter", 1, "paket"],
  ["rental-home-monthly", "rentHppMonthlyHome", 1, "bulan"],
  ["rental-home-buy", "rentBuyHppHome", 1, "paket"],
  ["rental-family-monthly", "rentHppMonthlyFamily", 1, "bulan"],
  ["rental-family-buy", "rentBuyHppFamily", 1, "paket"],
  ["rental-premium-monthly", "rentHppMonthlyPremium", 1, "bulan"],
  ["rental-premium-buy", "rentBuyHppPremium", 1, "paket"],
  ["rental-business-monthly", "rentHppMonthlyBusiness", 1, "bulan"],
  ["rental-business-buy", "rentBuyHppBusiness", 1, "paket"],
  ["rental-estate-monthly", "rentHppMonthlyEstate", 1, "bulan"],
  ["rental-estate-buy", "rentBuyHppEstate", 1, "paket"],
  ["rental-villa-monthly", "rentHppMonthlyVilla", 1, "bulan"],
  ["rental-villa-buy", "rentBuyHppVilla", 1, "paket"],
  ["rental-commercial-monthly", "rentHppMonthlyCommercial", 1, "bulan"],
  ["rental-commercial-buy", "rentBuyHppCommercial", 1, "paket"],
  ["rental-industrial-monthly", "rentHppMonthlyIndustrial", 1, "bulan"],
  ["rental-industrial-buy", "rentBuyHppIndustrial", 1, "paket"],
  ["rental-enterprise-monthly", "rentHppMonthlyEnterprise", 1, "bulan"],
  ["rental-enterprise-buy", "rentBuyHppEnterprise", 1, "paket"],
  ["rental-install-1-3", "rentalInstall1to3", 1, "paket"],
  ["rental-install-4-7", "rentalInstall4to7", 1, "paket"],
  ["rental-install-8-10", "rentalInstall8to10", 1, "paket"],
  ["maint-rutin", "jasaTeknisiPerKunjungan", 2, "teknisi"],
  ["maint-rutin", "transportPerKunjungan", 1, "kunjungan"],
  ["maint-tahunan", "jasaTeknisiPerKunjungan", 4, "teknisi-kunjungan"],
  ["maint-tahunan", "transportPerKunjungan", 2, "kunjungan"],
  ["maint-tahunan", "pengujianThermalScan", 1, "sistem"],
  ["maint-tahunan", "laporanTeknis", 1, "sistem"],
  ["maint-emergency", "emergencyCalloutFee", 1, "case"],
  ["maint-emergency", "jasaTeknisiPerKunjungan", 2, "teknisi"],
  ["maint-emergency", "transportPerKunjungan", 1, "kunjungan"],
  ["maint-audit", "jasaTeknisiPerKunjungan", 2, "teknisi"],
  ["maint-audit", "auditLayananFee", 1, "sistem"],
  ["maint-audit", "laporanTeknis", 1, "sistem"],
  ["maint-audit", "transportPerKunjungan", 1, "kunjungan"],
];

// ==================== HELPERS ====================

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function getSheet(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  return sheet;
}

// ==================== INISIALISASI TAB PRICING (v1, tetap) ====================

function initializeSheet() {
  var sheet = getSheet('Pricing');
  var data = sheet.getDataRange().getValues();
  if (data.length > 2 && data[0][0] === 'key') {
    ensurePricingKeys(sheet);
    Logger.log('Sheet sudah terinisialisasi; key baru dicek ulang.');
    return;
  }
  sheet.clear();
  sheet.getRange(1, 1).setValue('key');
  sheet.getRange(1, 2).setValue('value');
  sheet.getRange(1, 3).setValue('label');
  sheet.getRange(1, 4).setValue('category');
  var headerRange = sheet.getRange(1, 1, 1, 4);
  headerRange.setFontWeight('bold').setBackground('#4285f4').setFontColor('#ffffff');
  var row = 2;
  var keys = Object.keys(DEFAULT_PRICING);
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    sheet.getRange(row, 1).setValue(k);
    sheet.getRange(row, 2).setValue(DEFAULT_PRICING[k]);
    sheet.getRange(row, 3).setValue(LABELS[k] || k);
    sheet.getRange(row, 4).setValue(CATEGORIES[k] || 'Lainnya');
    if (typeof DEFAULT_PRICING[k] === 'number' && DEFAULT_PRICING[k] >= 1000) {
      sheet.getRange(row, 2).setNumberFormat('#,##0');
    }
    row++;
  }
  for (var c = 1; c <= 4; c++) sheet.autoResizeColumn(c);
  sheet.setFrozenRows(1);
  ensurePricingKeys(sheet);
  Logger.log('Sheet Pricing berhasil diinisialisasi.');
}

/** Tambahkan key baru yang belum ada di tab Pricing (tidak menimpa nilai lama). */
function ensurePricingKeys(sheet) {
  if (!sheet) sheet = getSheet('Pricing');
  var values = sheet.getDataRange().getValues();
  var existing = {};
  for (var i = 1; i < values.length; i++) {
    var k = String(values[i][0]).trim();
    if (k) existing[k] = true;
  }
  var nextRow = values.length + 1;
  for (var j = 0; j < NEW_PRICING_KEYS.length; j++) {
    var item = NEW_PRICING_KEYS[j];
    if (existing[item.key]) continue;
    sheet.getRange(nextRow, 1).setValue(item.key);
    sheet.getRange(nextRow, 2).setValue(item.value);
    sheet.getRange(nextRow, 3).setValue(item.label);
    sheet.getRange(nextRow, 4).setValue(item.category);
    if (item.value >= 1000) sheet.getRange(nextRow, 2).setNumberFormat('#,##0');
    Logger.log('Key baru ditambahkan: ' + item.key);
    nextRow++;
  }
}

// ==================== SETUP TAB BOM & PACKAGES ====================

/**
 * Jalankan SEKALI dari Apps Script editor (pilih "setupPackages" -> Run).
 * Membuat/menimpa tab "Packages" dan "BOM" berisi seluruh paket situs.
 * PERHATIAN: mengulang fungsi ini menimpa edit manual pada kedua tab tsb.
 */
function setupPackages() {
  ensurePricingKeys();
  buildBomSheet();
  buildPackagesSheet();
  Logger.log('SELESAI. Tab "Packages" & "BOM" siap (v2.2.1 — kapasitas dinamis, paket pompa Hybrid, freeze tanpa sel gabungan). ' +
            'Jangan lupa: Deploy -> Manage deployments -> New version -> Deploy (URL tetap).');
}

// ==================== MIGRASI ATURAN HARGA SEWA v2.3 ====================

/**
 * UPGRADE HARGA SEWA v2.3.1 — ATURAN RESMI (17 Des 2026, revisi owner):
 *   HPP beli tunai paket sewa (rentBuyHpp*) = HARGA FINAL PAKET CASH
 *   setara kapasitas di tab Packages (key plts-*), via rumus — BUKAN angka
 *   statis lama (25jt/45jt/... yang sudah tidak relevan setelah BOM 740 Wp).
 *   sewa bulanan (rentHppMonthly*) = rentBuyHpp ÷ 36,
 *   dibulatkan KE ATAS ke kelipatan Rp 50.000:
 *     =CEILING($B{buyRow}/36, 50000)
 *   sewa tahunan otomatis = bulanan final × 12 × (1 - diskon tahunan).
 *
 * Pemetaan tier sewa -> paket cash (terkecil dengan kapasitas >= tier):
 *   Starter(1)   -> plts-1.3   | Premium(4)  -> plts-5.2
 *   Home(2)      -> plts-2.6   | Business(5) -> plts-5.2
 *   Family(3)    -> plts-3.25  | Estate(6), Villa(7) -> plts-7.15
 *   Commercial(8), Industrial(9), Enterprise(10) -> plts-10.4
 *
 * Setelah dijalankan, alur harga sewa admin sepenuhnya otomatis:
 *   harga paket cash (BOM komponen / Harga Manual plts-*) ->
 *   rentBuyHpp* (rumus) -> rentHppMonthly* (rumus /36) ->
 *   Packages (harga final) -> situs.
 * Mengubah harga paket cash OTOMATIS mengubah seluruh harga sewa.
 *
 * Fungsi ini juga MEMBERSIHKAN "Harga Manual" (kolom K) pada baris
 * rental-*-buy, rental-*-monthly & rental-*-annual di tab Packages bila
 * terisi, agar harga final mengikuti aturan baru (bukan nilai manual lama).
 *
 * Cara pakai: buka Extensions -> Apps Script -> pilih fungsi
 * "applyRentalMonthlyRule36" -> Run -> authorize. Lalu:
 * Deploy -> Manage deployments -> (pensil) -> New version -> Deploy
 * (URL TETAP — jangan buat deployment baru). Situs memperbarui harga
 * ± 1 menit setelah deploy (cache ISR 60 detik).
 *
 * CATATAN: halaman /kalibrasi-harga yang menulis key rentBuyHpp* /
 * rentHppMonthly* via POST akan mengubah rumus ini menjadi angka statis —
 * jalankan ulang fungsi ini bila Anda ingin rumus otomatis dipasang kembali.
 */
var RENTAL_CASH_MAP = {
  'Starter':    'plts-1.3',
  'Home':       'plts-2.6',
  'Family':     'plts-3.25',
  'Premium':    'plts-5.2',
  'Business':   'plts-5.2',
  'Estate':     'plts-7.15',
  'Villa':      'plts-7.15',
  'Commercial': 'plts-10.4',
  'Industrial': 'plts-10.4',
  'Enterprise': 'plts-10.4'
};

function applyRentalMonthlyRule36() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = getSheet('Pricing');
  var values = sheet.getDataRange().getValues();
  var rowOf = {};
  for (var i = 1; i < values.length; i++) {
    var k = String(values[i][0]).trim();
    if (k) rowOf[k] = i + 1;
  }

  // Baris paket cash (kolom L = harga final) di tab Packages.
  var pkgs = ss.getSheetByName('Packages');
  var cashRowOf = {};
  if (pkgs) {
    var pv = pkgs.getDataRange().getValues();
    var headerRow = -1;
    for (var h = 0; h < Math.min(pv.length, 10); h++) {
      if (String(pv[h][0]).trim().toLowerCase() === 'key') { headerRow = h; break; }
    }
    if (headerRow >= 0) {
      for (var r = headerRow + 1; r < pv.length; r++) {
        var rk = String(pv[r][0]).trim();
        if (rk.indexOf('plts-') === 0) cashRowOf[rk] = r + 1;
      }
    }
  }

  var tiers = ['Starter', 'Home', 'Family', 'Premium', 'Business',
               'Estate', 'Villa', 'Commercial', 'Industrial', 'Enterprise'];
  var notes = [];
  for (var t = 0; t < tiers.length; t++) {
    var tier = tiers[t];
    var buyRow = rowOf['rentBuyHpp' + tier];
    var monthlyRow = rowOf['rentHppMonthly' + tier];
    var cashKey = RENTAL_CASH_MAP[tier];
    var cashRow = cashRowOf[cashKey];
    if (!buyRow || !monthlyRow) {
      notes.push('LEWATI ' + tier + ' (key ' + (!buyRow ? 'rentBuyHpp' : 'rentHppMonthly') + tier + ' tidak ditemukan).');
      continue;
    }
    // 1) rentBuyHpp{Tier} = harga final paket cash setara (rumus, bukan statis).
    if (pkgs && cashRow) {
      sheet.getRange(buyRow, 2).setFormula('=Packages!$L$' + cashRow);
      sheet.getRange(buyRow, 3).setValue(
        'HPP paket sewa ' + tier + ' (mengikuti harga final paket cash ' + cashKey + ' — aturan owner 2026-12-17)');
      notes.push(tier + ': rentBuyHpp = Packages!L' + cashRow + ' (' + cashKey + ').');
    } else {
      notes.push(tier + ': baris paket cash ' + cashKey + ' tidak ditemukan — rentBuyHpp dibiarkan.');
    }
    // 2) rentHppMonthly{Tier} = rentBuyHpp ÷ 36, bulat ke atas Rp50rb.
    sheet.getRange(monthlyRow, 2).setFormula('=CEILING($B' + buyRow + '/36,50000)');
    sheet.getRange(monthlyRow, 3).setValue(
      'Biaya bulanan paket sewa ' + tier + ' (= harga paket cash ÷ 36, dibulatkan ke atas ke Rp50.000)');
  }

  // Bersihkan Harga Manual (kolom K) baris sewa di tab Packages.
  if (pkgs) {
    var pv2 = pkgs.getDataRange().getValues();
    var headerRow2 = -1;
    for (var h2 = 0; h2 < Math.min(pv2.length, 10); h2++) {
      if (String(pv2[h2][0]).trim().toLowerCase() === 'key') { headerRow2 = h2; break; }
    }
    var cleared = 0;
    if (headerRow2 >= 0) {
      for (var r2 = headerRow2 + 1; r2 < pv2.length; r2++) {
        var key2 = String(pv2[r2][0]).trim();
        if (key2.indexOf('rental-') === 0 &&
            (key2.indexOf('-buy') > 0 || key2.indexOf('-monthly') > 0 || key2.indexOf('-annual') > 0) &&
            pv2[r2][10] !== '' && pv2[r2][10] !== null) {
          pkgs.getRange(r2 + 1, 11).clearContent();
          cleared++;
        }
      }
    }
    notes.push('Tab Packages: ' + cleared + ' Harga Manual (kolom K) baris sewa dibersihkan.');
  } else {
    notes.push('Tab Packages tidak ditemukan — hanya tab Pricing yang diperbarui.');
  }

  Logger.log('applyRentalMonthlyRule36 SELESAI:\n- ' + notes.join('\n- ') +
    '\n\nSelanjutnya: Deploy -> Manage deployments -> New version -> Deploy (URL tetap). ' +
    'Situs memperbarui harga ± 1 menit setelah deploy.');
}

/**
 * PERBAIKAN CEPAT untuk error setupPackages v2.2:
 *   "Maaf, Anda tidak dapat membekukan kolom yang berisi hanya sebagian
 *    dari sel gabungan..." (buildPackagesSheet gagal di setFrozenColumns
 *    terakhir — semua data sebenarnya sudah terbentuk dengan baik).
 * Penyebab: baris judul/instruksi/ringkasan v2.2 dibuat sebagai sel
 * gabungan selebar A–Q; kolom A–C lalu dibekukan sehingga terpotong.
 * Jalankan fungsi ini SATU KALI dari editor Apps Script (dropdown
 * "fixFreeze" -> Run) untuk memperbaiki tab Packages yang sudah ada —
 * TANPA menimpa data/harga apa pun:
 *   1. lepas semua sel gabungan di tab Packages;
 *   2. nonaktifkan wrap teks judul/instruksi agar tumpah penuh ke kanan;
 *   3. bekukan 3 baris teratas + 3 kolom kiri (key/segmen/nama paket).
 * (Code.gs v2.2.1 sudah bebas sel gabungan, jadi setupPackages() di
 * masa depan tidak akan mengulang error ini.)
 */
function fixFreeze() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Packages');
  if (!sh) {
    throw new Error('Tab "Packages" tidak ditemukan — jalankan setupPackages() dulu.');
  }
  var maxR = sh.getMaxRows();
  var maxC = sh.getMaxColumns();

  // 1) lepas seluruh sel gabungan (nilai & format sel TIDAK hilang)
  sh.getRange(1, 1, maxR, maxC).breakApart();

  // 2) cari baris ringkasan "SUMBER HARGA" di bawah tabel, lalu rapikan
  //    wrap agar teks panjang tumpah ke kanan, bukan terpotong
  var colA = sh.getRange(1, 1, maxR, 1).getValues();
  var infoRow = 0;
  for (var i = 0; i < colA.length; i++) {
    if (String(colA[i][0]).toUpperCase().indexOf('SUMBER HARGA') >= 0) {
      infoRow = i + 1;
      break;
    }
  }
  sh.getRange(1, 1, 1, maxC).setWrap(false);
  sh.getRange(2, 1, 1, maxC).setWrap(false);
  if (infoRow > 0) sh.getRange(infoRow, 1, 1, maxC).setWrap(false);

  // 3) bekukan header (3 baris) + kolom identitas paket (A–C)
  sh.setFrozenRows(3);
  sh.setFrozenColumns(3);

  Logger.log('fixFreeze SELESAI: sel gabungan dilepas, 3 baris + 3 kolom dibekukan. ' +
            'Teks judul/instruksi tetap terbaca (tumpah ke kanan). Data & harga tidak tersentuh.');
}

/**
 * UPGRADE AMAN v2.1 -> v2.2 — jalankan dari editor Apps Script bila Anda
 * SUDAH pernah menjalankan setupPackages versi 2.1 (tab Packages & BOM
 * sudah ada dan mungkin sudah Anda edit). Tidak menimpa edit manual:
 * - menambah key baru di tab Pricing yang belum ada (pumpHybridInverter,
 *   pumpHybridInstallDelta, dst.);
 * - MENAMBAH (bukan menimpa) baris BOM 4 paket pompa Hybrid;
 * - MENAMBAH baris paket Hybrid di tab Packages + kolom kapasitas O/P/Q
 *   (bila belum ada) — nilai manual & rumus lama tidak disentuh;
 * - menandai nama paket pompa DC dengan "— Non-Hybrid" (kosmetik).
 * Bila tab Packages/BOM BELUM ada, jalankan setupPackages() saja.
 * Setelah selesai: Deploy -> Manage deployments -> New version -> Deploy.
 */
function upgradeV22() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var notes = [];

  // ---- 1) Key Pricing baru ----
  ensurePricingKeys();
  notes.push('Tab Pricing: key baru dicek/ditambahkan (pumpHybridInverter, pumpHybridInstallDelta, dst.).');

  // ---- 2) BOM: tambah baris pompa Hybrid yang belum ada ----
  var bom = ss.getSheetByName('BOM');
  if (bom) {
    var bv = bom.getDataRange().getValues();
    var existingBom = {};
    var bomLastRow = 0;
    for (var i = 0; i < bv.length; i++) {
      var pk = String(bv[i][0]).trim();
      var ik = String(bv[i][1]).trim();
      if (pk && ik) existingBom[pk + '|' + ik] = true;
      if (pk) bomLastRow = i + 1;
    }
    var addedBom = 0;
    for (var b = 0; b < BOM_DATA.length; b++) {
      var d = BOM_DATA[b];
      if (String(d[0]).indexOf('hybrid') < 0) continue; // hanya baris Hybrid baru
      if (existingBom[d[0] + '|' + d[1]]) continue;
      var row = bomLastRow + 1 + addedBom;
      bom.getRange(row, 1).setValue(d[0]);
      bom.getRange(row, 2).setValue(d[1]);
      bom.getRange(row, 3).setFormula(
        '=IFERROR(VLOOKUP($B' + row + ',Pricing!$A:$C,3,0),$B' + row + ')');
      bom.getRange(row, 4).setValue(d[2]);
      bom.getRange(row, 5).setValue(d[3]);
      bom.getRange(row, 6).setFormula(
        '=IFERROR(VLOOKUP($B' + row + ',Pricing!$A:$B,2,0),0)');
      bom.getRange(row, 7).setFormula('=ROUND($D' + row + '*$F' + row + ',0)');
      bom.getRange(row, 6, 1, 2).setNumberFormat('#,##0');
      bom.getRange(row, 1, 1, 8).setBorder(true, true, true, true, true, true);
      addedBom++;
    }
    notes.push('Tab BOM: ' + addedBom + ' baris pompa Hybrid ditambahkan.');
  } else {
    notes.push('Tab BOM tidak ditemukan — jalankan setupPackages() sekali (bukan upgradeV22).');
  }

  // ---- 3) Packages: tambah baris Hybrid + kolom kapasitas ----
  var sh = ss.getSheetByName('Packages');
  if (!sh) {
    notes.push('Tab Packages tidak ditemukan — jalankan setupPackages() sekali (bukan upgradeV22).');
  } else {
    var sv = sh.getDataRange().getValues();
    var headerRow = -1;
    for (var h = 0; h < Math.min(sv.length, 10); h++) {
      if (String(sv[h][0]).trim().toLowerCase() === 'key') { headerRow = h; break; }
    }
    if (headerRow < 0) {
      notes.push('Header tab Packages tidak ditemukan — jalankan setupPackages().');
    } else {
      // kumpulkan key yang sudah ada + baris data terakhir
      var existingKeys = {};
      var lastPkgRow = 0;
      for (var r = headerRow + 1; r < sv.length; r++) {
        var k = String(sv[r][0]).trim();
        if (k && k.indexOf(' ') < 0 && k.toUpperCase().indexOf('SUMBER') < 0) {
          existingKeys[k] = true;
          lastPkgRow = r + 1; // baris sheet (1-based)
        }
      }

      // hapus blok ringkasan lama di bawah tabel agar baris baru tidak bertabrakan
      var infoRowIdx = -1;
      for (var r2 = lastPkgRow + 1; r2 <= sv.length; r2++) {
        if (String(sv[r2 - 1][0]).toUpperCase().indexOf('SUMBER HARGA') >= 0) { infoRowIdx = r2; break; }
      }
      if (infoRowIdx > 0) {
        try { sh.getRange(infoRowIdx, 1, 1, 20).breakApart(); } catch (e1) {}
        sh.deleteRow(infoRowIdx);
      }

      // tambah baris paket Hybrid yang belum ada
      var addedPkg = 0;
      for (var p = 0; p < PACKAGES.length; p++) {
        var pkg = PACKAGES[p];
        if (String(pkg[0]).indexOf('hybrid') < 0) continue;
        if (existingKeys[pkg[0]]) continue;
        writePackageRow(sh, lastPkgRow + 1 + addedPkg, pkg);
        addedPkg++;
      }
      if (addedPkg > 0) {
        var fStart = lastPkgRow + 1;
        var fEnd = lastPkgRow + addedPkg;
        sh.getRange(fStart, 5, fEnd - fStart + 1, 13).setBorder(true, true, true, true, true, true);
        var mc = [5, 7, 9, 10, 11, 12];
        for (var m = 0; m < mc.length; m++) {
          sh.getRange(fStart, mc[m], fEnd - fStart + 1, 1).setNumberFormat('#,##0');
        }
        sh.getRange(fStart, 6, fEnd - fStart + 1, 1).setNumberFormat('0.##');
        sh.getRange(fStart, 8, fEnd - fStart + 1, 1).setNumberFormat('0.##');
        sh.getRange(fStart, 15, fEnd - fStart + 1, 1).setHorizontalAlignment('center');
        sh.getRange(fStart, 16, fEnd - fStart + 1, 2).setNumberFormat('0.##');
        sh.getRange(fStart, 11, fEnd - fStart + 1, 1).setBackground('#FEF3C7').setFontWeight('bold');
        sh.getRange(fStart, 12, fEnd - fStart + 1, 1).setBackground('#DCFCE7').setFontWeight('bold');
        sh.getRange(fStart, 17, fEnd - fStart + 1, 1).setBackground('#FEF3C7').setFontWeight('bold');
        sh.getRange(fStart, 16, fEnd - fStart + 1, 1).setBackground('#DCFCE7').setFontWeight('bold');
      }
      notes.push('Tab Packages: ' + addedPkg + ' paket pompa Hybrid ditambahkan.');

      // kolom kapasitas (O/P/Q) bila belum ada
      var hasCapacity = false;
      var hdr = sv[headerRow];
      for (var c = 0; c < hdr.length; c++) {
        var hd = String(hdr[c]).trim().toLowerCase();
        if (hd.indexOf('kapasitas') >= 0 && hd.indexOf('kwp') >= 0 && hd.indexOf('manual') < 0) {
          hasCapacity = true; break;
        }
      }
      if (!hasCapacity) {
        var capEnd = lastPkgRow + addedPkg;
        sh.getRange(headerRow + 1, 15).setValue('Jumlah Panel (auto)');
        sh.getRange(headerRow + 1, 16).setValue('KAPASITAS (kWp) — KE SITUS');
        sh.getRange(headerRow + 1, 17).setValue('Kapasitas Manual (kWp) — opsional');
        sh.getRange(headerRow + 1, 15, 1, 3)
          .setFontWeight('bold').setBackground('#4285f4').setFontColor('#ffffff').setWrap(true);
        for (var rr = headerRow + 2; rr <= capEnd; rr++) {
          writeCapacityCells(sh, rr);
        }
        sh.getRange(headerRow + 2, 15, capEnd - headerRow - 1, 1).setHorizontalAlignment('center');
        sh.getRange(headerRow + 2, 16, capEnd - headerRow - 1, 2).setNumberFormat('0.##');
        sh.getRange(headerRow + 2, 17, capEnd - headerRow - 1, 1).setBackground('#FEF3C7').setFontWeight('bold');
        sh.getRange(headerRow + 2, 16, capEnd - headerRow - 1, 1).setBackground('#DCFCE7').setFontWeight('bold');
        sh.setColumnWidth(15, 110); sh.setColumnWidth(16, 150); sh.setColumnWidth(17, 170);
        notes.push('Kolom kapasitas O/P/Q ditambahkan (kapasitas = jumlah panel BOM x wattase panel).');
      } else {
        notes.push('Kolom kapasitas sudah ada — dilewati.');
      }

      // tandai nama paket pompa DC dengan "— Non-Hybrid" (kosmetik, hanya
      // bila nama masih polos agar edit manual tidak tertimpa)
      var renamed = 0;
      for (var r3 = headerRow + 2; r3 <= lastPkgRow + addedPkg; r3++) {
        var kk = String(sh.getRange(r3, 1).getValue()).trim();
        var nm = String(sh.getRange(r3, 3).getValue()).trim();
        if (kk.indexOf('pump-') === 0 && kk.indexOf('hybrid') < 0 &&
            nm.indexOf('Solar Pump') === 0 && nm.indexOf('—') < 0) {
          sh.getRange(r3, 3).setValue(nm + ' — Non-Hybrid');
          renamed++;
        }
      }
      if (renamed > 0) notes.push(renamed + ' nama paket pompa ditandai "— Non-Hybrid".');

      // pasang kembali blok ringkasan di bawah tabel (v2.2.1 — tanpa
      // merge: sel gabungan A–Q terpotong freeze kolom A–C)
      var newInfo = lastPkgRow + addedPkg + 2;
      sh.getRange(newInfo, 1).setValue(
        'SUMBER HARGA: MANUAL = kolom K diisi | AUTO (komponen) = dihitung dari tab BOM x margin x PPN | ' +
        'STATIK = harga situs saat ini (pakai BOM bila ingin otomatis). ' +
        'SUMBER KAPASITAS: kolom P = otomatis (jumlah panel di BOM x "Wattase Panel" di tab Pricing) ' +
        'atau kolom Q bila diisi manual. Harga & kapasitas final dipakai situs via Apps Script.');
      sh.getRange(newInfo, 1, 1, 17).setBackground('#E2E8F0')
        .setWrap(false).setFontStyle('italic');
    }
  }

  Logger.log('upgradeV22 SELESAI:\n- ' + notes.join('\n- ') +
    '\n\nJangan lupa: Deploy -> Manage deployments -> New version -> Deploy (URL tetap).');
}

function buildBomSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('BOM');
  if (sheet) ss.deleteSheet(sheet);
  sheet = ss.insertSheet('BOM');

  sheet.getRange(1, 1).setValue(
    'RINCIAN KOMPONEN PER PAKET (BOM) — qty boleh diubah; baris baru: isi paket_key sama + item (key Pricing) + qty. Harga satuan otomatis dari tab Pricing.');
  sheet.getRange(1, 1, 1, 8).merge()
    .setFontWeight('bold').setBackground('#0F766E').setFontColor('#ffffff')
    .setWrap(true).setVerticalAlignment('middle');
  sheet.setRowHeight(1, 34);

  var headers = ['paket_key', 'item (kode di tab Pricing)', 'Nama Item', 'qty',
                 'Satuan', 'Harga Satuan (Rp)', 'Subtotal (Rp)', 'Catatan'];
  for (var c = 0; c < headers.length; c++) {
    sheet.getRange(2, c + 1).setValue(headers[c]);
  }
  sheet.getRange(2, 1, 1, headers.length)
    .setFontWeight('bold').setBackground('#4285f4').setFontColor('#ffffff');

  var start = 3;
  for (var i = 0; i < BOM_DATA.length; i++) {
    var r = start + i;
    var d = BOM_DATA[i];
    sheet.getRange(r, 1).setValue(d[0]);
    sheet.getRange(r, 2).setValue(d[1]);
    sheet.getRange(r, 3).setFormula(
      '=IFERROR(VLOOKUP($B' + r + ',Pricing!$A:$C,3,0),$B' + r + ')');
    sheet.getRange(r, 4).setValue(d[2]);
    sheet.getRange(r, 5).setValue(d[3]);
    sheet.getRange(r, 6).setFormula(
      '=IFERROR(VLOOKUP($B' + r + ',Pricing!$A:$B,2,0),0)');
    sheet.getRange(r, 7).setFormula('=ROUND($D' + r + '*$F' + r + ',0)');
  }
  var last = start + BOM_DATA.length - 1;
  sheet.getRange(start, 1, last - start + 1, 8).setBorder(true, true, true, true, true, true);
  sheet.getRange(start, 6, last - start + 1, 2).setNumberFormat('#,##0');
  sheet.getRange(start, 4, last - start + 1, 1).setHorizontalAlignment('center');
  // selang-seling agar mudah dibaca
  for (var rr = start; rr <= last; rr++) {
    if ((rr - start) % 2 === 1) sheet.getRange(rr, 1, 1, 8).setBackground('#F8FAFC');
  }
  sheet.setFrozenRows(2);
  sheet.setColumnWidth(1, 140); sheet.setColumnWidth(2, 200); sheet.setColumnWidth(3, 260);
  sheet.setColumnWidth(4, 60); sheet.setColumnWidth(5, 80);
  sheet.setColumnWidth(6, 140); sheet.setColumnWidth(7, 140); sheet.setColumnWidth(8, 220);
}

function buildPackagesSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Packages');
  if (sheet) ss.deleteSheet(sheet);
  sheet = ss.insertSheet('Packages');

  // Baris 1: judul — baris 2: cara pakai.
  // PENTING: jangan buat sel gabungan (merge) selebar A–Q di sheet ini —
  // sel gabungan yang terpotong batas freeze membuat setFrozenColumns()
  // di bawah melempar error. Teks panjang cukup ditulis di kolom A
  // (otomatis "tumpah" ke kanan selama sel sebelahnya kosong); warna
  // latar tetap diberikan ke seluruh lebar baris, jadi tampilannya
  // tetap seperti banner tanpa sel gabungan.
  sheet.getRange(1, 1).setValue(
    'DAFTAR HARGA & KAPASITAS PER PAKET — situs membaca kolom "HARGA FINAL" (L) dan "KAPASITAS" (P); update ± 1 menit.');
  sheet.getRange(1, 1, 1, 17)
    .setFontWeight('bold').setFontSize(12).setBackground('#0F766E')
    .setFontColor('#ffffff').setVerticalAlignment('middle').setWrap(false);
  sheet.getRange(2, 1).setValue(
    'CARA PAKAI — HARGA: isi kolom KUNING "Harga Manual" bila ingin harga final khusus (tanpa rumus); ' +
    'kosongkan agar dihitung otomatis: HPP BOM (tab BOM) x margin x PPN, dibulatkan Rp100rb. ' +
    'KAPASITAS: ubah "Wattase Panel (Wp)" (key panelWattage) di tab Pricing — seluruh kolom KAPASITAS (kWp) ' +
    'otomatis ikut (jumlah panel BOM x wattase; contoh: panel 740 Wp -> Paket 1.48 kWp). ' +
    'Isi kolom "Kapasitas Manual" hanya bila perlu angka khusus. Jangan mengubah kolom key & formula.');
  sheet.getRange(2, 1, 1, 17)
    .setBackground('#FEF9C3').setWrap(false).setVerticalAlignment('middle');
  sheet.setRowHeight(1, 30); sheet.setRowHeight(2, 34);

  var headers = ['key', 'Segmen', 'Nama Paket', 'Satuan', 'HPP BOM (Rp)',
                 'Margin (%)', 'Subtotal+Margin (Rp)', 'PPN (%)', 'Harga Auto (Rp)',
                 'Harga Situs Saat Ini (Rp)', 'Harga Manual — ISI (Rp)',
                 'HARGA FINAL KE SITUS (Rp)', 'Sumber', 'Catatan',
                 'Jumlah Panel (auto)', 'KAPASITAS (kWp) — KE SITUS',
                 'Kapasitas Manual (kWp) — opsional'];
  for (var c = 0; c < headers.length; c++) {
    sheet.getRange(3, c + 1).setValue(headers[c]);
  }
  sheet.getRange(3, 1, 1, headers.length)
    .setFontWeight('bold').setBackground('#4285f4').setFontColor('#ffffff')
    .setWrap(true).setVerticalAlignment('middle');
  sheet.setRowHeight(3, 54);

  var start = 4;
  for (var i = 0; i < PACKAGES.length; i++) {
    writePackageRow(sheet, start + i, PACKAGES[i]);
  }
  var last = start + PACKAGES.length - 1;

  // format angka + border + selang-seling
  sheet.getRange(start, 5, last - start + 1, 13).setBorder(true, true, true, true, true, true);
  var moneyCols = [5, 7, 9, 10, 11, 12];
  for (var m = 0; m < moneyCols.length; m++) {
    sheet.getRange(start, moneyCols[m], last - start + 1, 1).setNumberFormat('#,##0');
  }
  sheet.getRange(start, 6, last - start + 1, 1).setNumberFormat('0.##');
  sheet.getRange(start, 8, last - start + 1, 1).setNumberFormat('0.##');
  sheet.getRange(start, 15, last - start + 1, 1).setHorizontalAlignment('center');
  sheet.getRange(start, 16, last - start + 1, 2).setNumberFormat('0.##');
  for (var rr = start; rr <= last; rr++) {
    if ((rr - start) % 2 === 1) {
      sheet.getRange(rr, 1, 1, 17).setBackground('#F8FAFC');
    }
  }

  // kolom input (K, Q) kuning; kolom FINAL (L) & KAPASITAS (P) hijau
  sheet.getRange(start, 11, last - start + 1, 1)
    .setBackground('#FEF3C7').setFontWeight('bold');
  sheet.getRange(start, 12, last - start + 1, 1)
    .setBackground('#DCFCE7').setFontWeight('bold');
  sheet.getRange(start, 17, last - start + 1, 1)
    .setBackground('#FEF3C7').setFontWeight('bold');
  sheet.getRange(start, 16, last - start + 1, 1)
    .setBackground('#DCFCE7').setFontWeight('bold');

  // validasi input harga manual: angka >= 0
  var rule = SpreadsheetApp.newDataValidation()
    .requireNumberGreaterThanOrEqualTo(0)
    .setAllowInvalid(true)
    .setHelpText('Isi angka Rupiah tanpa titik, mis. 35000000. Kosongkan agar dihitung otomatis.')
    .build();
  sheet.getRange(start, 11, last - start + 1, 1).setDataValidation(rule);

  // validasi input kapasitas manual: angka >= 0 (kWp)
  var ruleCap = SpreadsheetApp.newDataValidation()
    .requireNumberGreaterThanOrEqualTo(0)
    .setAllowInvalid(true)
    .setHelpText('Isi angka kWp, mis. 1.48. Kosongkan agar dihitung otomatis dari jumlah panel x wattase panel.')
    .build();
  sheet.getRange(start, 17, last - start + 1, 1).setDataValidation(ruleCap);

  // blok ringkasan segmen di bawah tabel (tanpa merge — lihat catatan
  // freeze di atas: sel gabungan A–Q terpotong freeze kolom A–C)
  var infoRow = last + 2;
  sheet.getRange(infoRow, 1).setValue(
    'SUMBER HARGA: MANUAL = kolom K diisi | AUTO (komponen) = dihitung dari tab BOM x margin x PPN | ' +
    'STATIK = harga situs saat ini (pakai BOM bila ingin otomatis). ' +
    'SUMBER KAPASITAS: kolom P = otomatis (jumlah panel di BOM x "Wattase Panel" di tab Pricing) ' +
    'atau kolom Q bila diisi manual. Harga & kapasitas final dipakai situs via Apps Script.');
  sheet.getRange(infoRow, 1, 1, 17).setBackground('#E2E8F0')
    .setWrap(false).setFontStyle('italic');

  // Aman: sheet ini kini bebas sel gabungan, sehingga freeze baris 1–3
  // + kolom A–C tidak lagi memotong sel gabungan (penyebab error di v2.2).
  sheet.setFrozenRows(3);
  sheet.setFrozenColumns(3);
  sheet.setColumnWidth(1, 150); sheet.setColumnWidth(2, 170); sheet.setColumnWidth(3, 230);
  sheet.setColumnWidth(4, 130); sheet.setColumnWidth(5, 120); sheet.setColumnWidth(6, 90);
  sheet.setColumnWidth(7, 140); sheet.setColumnWidth(8, 80); sheet.setColumnWidth(9, 140);
  sheet.setColumnWidth(10, 150); sheet.setColumnWidth(11, 150); sheet.setColumnWidth(12, 160);
  sheet.setColumnWidth(13, 140); sheet.setColumnWidth(14, 300);
  sheet.setColumnWidth(15, 110); sheet.setColumnWidth(16, 150); sheet.setColumnWidth(17, 170);
}

/**
 * Tulis satu baris paket + seluruh formula (dipakai buildPackagesSheet &
 * upgradeV22 agar strukturnya identik).
 */
function writePackageRow(sheet, r, p) {
  sheet.getRange(r, 1).setValue(p[0]);   // key
  sheet.getRange(r, 2).setValue(p[1]);   // segmen
  sheet.getRange(r, 3).setValue(p[2]);   // nama
  sheet.getRange(r, 4).setValue(p[3]);   // satuan
  sheet.getRange(r, 5).setFormula(       // E: HPP BOM
    '=SUMIF(BOM!$A:$A,$A' + r + ',BOM!$G:$G)');
  // margin/PPN: paket jasa & sewa bulanan memakai key jasa (default 0 = final = penjumlahan item)
  var mKey = (p[5] === 'jasa' || p[5] === 'rental-monthly') ? 'jasaMarginPct' : 'marginPct';
  var pKey = (p[5] === 'jasa' || p[5] === 'rental-monthly') ? 'jasaPpnPct' : 'ppnPct';
  sheet.getRange(r, 6).setFormula(       // F: margin %
    '=IFERROR(VLOOKUP("' + mKey + '",Pricing!$A:$B,2,0),0)');
  sheet.getRange(r, 7).setFormula(       // G: subtotal + margin
    '=IF($E' + r + '>0,ROUND($E' + r + '*(1+$F' + r + '/100)),"")');
  sheet.getRange(r, 8).setFormula(       // H: PPN %
    '=IFERROR(VLOOKUP("' + pKey + '",Pricing!$A:$B,2,0),0)');

  // I: Harga Auto
  if (p[5] === 'rental-annual') {
    // sewa tahunan = bulanan final x 12 x (1 - diskon tahunan)
    sheet.getRange(r, 9).setFormula(
      '=IF($E' + r + '>0,ROUND($G' + r + '*(1+$H' + r + '/100)/100000)*100000,' +
      'IFERROR(ROUND($L' + (r - 1) + '*12*(1-VLOOKUP("rentalAnnualDiscountPct",Pricing!$A:$B,2,0)/100),0),$J' + r + '))');
  } else if (p[5] === 'rental-monthly') {
    // sewa bulanan: pembulatan Rp5.000
    sheet.getRange(r, 9).setFormula(
      '=IF($E' + r + '>0,ROUND($G' + r + '*(1+$H' + r + '/100)/5000)*5000,$J' + r + ')');
  } else {
    sheet.getRange(r, 9).setFormula(
      '=IF($E' + r + '>0,ROUND($G' + r + '*(1+$H' + r + '/100)/100000)*100000,$J' + r + ')');
  }
  sheet.getRange(r, 10).setValue(p[4]);   // J: harga situs saat ini (statik)
  // K: Harga Manual — diisi bila baris paket menentukan harga final manual
  // (elemen ke-8 opsional, mis. paket pompa). Dibiarkan kosong bila tidak.
  if (p.length > 7 && typeof p[7] === 'number' && p[7] > 0) {
    sheet.getRange(r, 11).setValue(p[7]);
  }
  sheet.getRange(r, 12).setFormula(      // L: FINAL
    '=IF($K' + r + '<>"",$K' + r + ',$I' + r + ')');
  // M: sumber harga — label statis per jenis paket
  var statikLabel = (p[5] === 'rental-annual')
    ? '"TURUNAN (bulanan x 12 x diskon)"' : '"STATIK"';
  sheet.getRange(r, 13).setFormula(
    '=IF($K' + r + '<>"","MANUAL",IF($E' + r + '>0,"AUTO (komponen)",' + statikLabel + '))');
  sheet.getRange(r, 14).setValue(p[6]);  // N: catatan
  writeCapacityCells(sheet, r);
}

/**
 * Tulis kolom kapasitas (O jumlah panel, P kWp ke situs) untuk satu
 * baris paket. Kolom Q (Kapasitas Manual) dibiarkan kosong sebagai input.
 * Kapasitas = jumlah panel (item "panelPerUnit" di tab BOM) x wattase
 * panel (key "panelWattage" di tab Pricing), dibulatkan 2 desimal.
 */
function writeCapacityCells(sheet, r) {
  sheet.getRange(r, 15).setFormula(       // O: jumlah panel (auto)
    '=SUMIFS(BOM!$D:$D,BOM!$A:$A,$A' + r + ',BOM!$B:$B,"panelPerUnit")');
  sheet.getRange(r, 16).setFormula(       // P: KAPASITAS (kWp) KE SITUS
    '=IF($Q' + r + '<>"",$Q' + r +
    ',IF(AND($O' + r + '>0,ISNUMBER(VLOOKUP("panelWattage",Pricing!$A:$B,2,0))),' +
    'ROUND($O' + r + '*VLOOKUP("panelWattage",Pricing!$A:$B,2,0)/1000,2),""))');
}

// ==================== API HANDLERS ====================

/**
 * GET handler — membaca harga komponen (tab Pricing), harga final per paket
 * (tab Packages kolom L), dan kapasitas kWp per paket (kolom P). Response:
 * { success: true, data: { panelWattage: 650, ... },
 *   packages: { "plts-1.3": 35900000, ... },
 *   capacities: { "plts-1.3": 1.3, ... },
 *   updatedAt: "..." }
 */
function doGet(e) {
  try {
    var keyError = checkApiKey(e);
    if (keyError) return keyError;

    var sheet = getSheet('Pricing');
    var data = sheet.getDataRange().getValues();
    var pricing = {};
    for (var i = 1; i < data.length; i++) {
      var k = String(data[i][0]).trim();
      if (k && !k.startsWith('_')) {
        var v = data[i][1];
        if (typeof v === 'number' && isFinite(v)) {
          // Angka valid — nilai 0 yang sah tetap dikirim sebagai 0
          // (konsumen membedakan "0 sah" vs "hilang" via metadata field).
          pricing[k] = v;
        } else if (typeof v === 'string' && v.trim() !== '') {
          var n = Number(v.trim());
          if (isFinite(n)) {
            // String numerik (hasil paste manual di Sheets) dikonversi.
            pricing[k] = n;
          }
          // String non-numerik TIDAK diteruskan.
        }
        // Sel KOSONG / null / error formula TIDAK diteruskan — dulu
        // diam-diam menjadi 0 (Number('') || 0) sehingga komponen wajib
        // yang belum diisi dianggap gratis. Konsumen fail-closed
        // (katalog PDF) kini menolak field hilang; halaman publik
        // memakai fallback default statis.
      }
    }

    return jsonResponse({
      success: true,
      data: pricing,
      packages: readPackagePrices(),
      capacities: readPackageCapacities(),
      updatedAt: new Date().toISOString()
    });

  } catch (err) {
    return jsonResponse({ error: err.toString() });
  }
}

/**
 * Baca harga final per paket dari tab Packages.
 * - cari baris header (kolom A == 'key', scan 10 baris pertama)
 * - cari kolom yang mengandung kata 'final'
 * - baris valid = key terisi + harga final berupa angka > 0
 * Robust: bila tab belum ada / format berubah, kembalikan {} (situs
 * otomatis fallback ke perhitungan komponen).
 */
function readPackagePrices() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Packages');
    if (!sheet) return {};

    var values = sheet.getDataRange().getValues();
    var headerRow = -1;
    for (var i = 0; i < Math.min(values.length, 10); i++) {
      if (String(values[i][0]).trim().toLowerCase() === 'key') { headerRow = i; break; }
    }
    if (headerRow < 0) return {};

    var finalCol = -1;
    var headers = values[headerRow];
    for (var j = 0; j < headers.length; j++) {
      var h = String(headers[j]).trim().toLowerCase();
      if (h.indexOf('final') >= 0) { finalCol = j; break; }
    }
    if (finalCol < 0) return {};

    var out = {};
    for (var r = headerRow + 1; r < values.length; r++) {
      var k = String(values[r][0]).trim();
      if (!k || k.indexOf(' ') >= 0 || k.indexOf('SUMBER') >= 0) continue;
      var v = values[r][finalCol];
      var num = (typeof v === 'number') ? v : Number(String(v).replace(/[^\d.-]/g, ''));
      if (k && isFinite(num) && num > 0) out[k] = Math.round(num);
    }
    return out;
  } catch (err2) {
    return {};
  }
}

/**
 * Baca kapasitas (kWp) per paket dari tab Packages (kolom "KAPASITAS (kWp)
 * — KE SITUS"). Kapasitas dihitung rumus kolom P: jumlah panel di BOM ×
 * panelWattage (atau "Kapasitas Manual" bila diisi).
 * Robust: bila tab belum ada / kolom belum ada / nilai bukan angka
 * 0–100 kWp yang wajar -> kembalikan {} (situs otomatis fallback
 * ke hitungan kode: jumlah panel kode × panelWattage).
 */
function readPackageCapacities() {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Packages');
    if (!sheet) return {};

    var values = sheet.getDataRange().getValues();
    var headerRow = -1;
    for (var i = 0; i < Math.min(values.length, 10); i++) {
      if (String(values[i][0]).trim().toLowerCase() === 'key') { headerRow = i; break; }
    }
    if (headerRow < 0) return {};

    var capCol = -1;
    var headers = values[headerRow];
    for (var j = 0; j < headers.length; j++) {
      var h = String(headers[j]).trim().toLowerCase();
      if (h.indexOf('kapasitas') >= 0 && h.indexOf('kwp') >= 0 && h.indexOf('manual') < 0) {
        capCol = j; break;
      }
    }
    if (capCol < 0) return {};

    var out = {};
    for (var r = headerRow + 1; r < values.length; r++) {
      var k = String(values[r][0]).trim();
      if (!k || k.indexOf(' ') >= 0 || k.toUpperCase().indexOf('SUMBER') >= 0) continue;
      var v = values[r][capCol];
      var num = (typeof v === 'number') ? v : Number(String(v).replace(',', '.'));
      if (k && isFinite(num) && num > 0 && num < 100) {
        out[k] = Math.round(num * 100) / 100;
      }
    }
    return out;
  } catch (err2) {
    return {};
  }
}

/*
 * Batas validasi sisi TULIS (doPost) — kewajaran per kelas field.
 * Konsumen baca (Next.js) memvalidasi ulang dengan semantik min di
 * src/lib/pricing-fields.ts; batas di sini MELINDUNGI SPREADSHEET
 * dari nilai tak masuk akal sebelum sempat tertulis.
 */
var WRITE_RULES = {
  // Persentase: 0..100 (margin 0 = jual seharga HPP, sah).
  marginPct: { min: 0, max: 100 },
  ppnPct: { min: 0, max: 100 },
  rentalAnnualDiscountPct: { min: 0, max: 100 },
  jasaMarginPct: { min: 0, max: 100 },
  jasaPpnPct: { min: 0, max: 100 },
  // Fraksi efisiensi: 0..1.
  efficiency: { min: 0, max: 1 },
  // Peak sun hours: 0..12 jam.
  pshHours: { min: 0, max: 12 },
  // Wattase panel: 1..2000 Wp.
  panelWattage: { min: 1, max: 2000 }
};

/** Semua field tanpa aturan khusus = harga rupiah: 0..Rp50 miliar. */
var DEFAULT_PRICE_RULE = { min: 0, max: 50e9 };

function writeRuleFor(key) {
  return WRITE_RULES[key] || DEFAULT_PRICE_RULE;
}

/** Nama tab jejak audit (awalan _ -> otomatis dilewati doGet). */
var AUDIT_SHEET_NAME = '_AuditLog';

/**
 * Tambah satu baris jejak audit. Mengembalikan true bila berhasil,
 * false bila gagal — kegagalan TIDAK membatalkan penulisan harga
 * (ketersediaan tetap diutamakan), tetapi dicatat sebagai peringatan
 * yang dapat ditelusuri (console.error -> log eksekusi Apps Script /
 * Cloud Logging, bukan hanya editor) dan dilaporkan ke pemanggil
 * agar ikut dalam respons (field `warnings`).
 * Baris: [Waktu ISO, Aktor, Sumber, Perubahan JSON, Jumlah field]
 */
function appendAuditLog(changes, actor, source) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(AUDIT_SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(AUDIT_SHEET_NAME);
      sheet.getRange(1, 1, 1, 5).setValues([
        ['Waktu (ISO)', 'Aktor', 'Sumber', 'Perubahan (key, dari, ke)', 'Jumlah field']
      ]);
      sheet.hideSheet();
    }
    sheet.appendRow([
      new Date().toISOString(),
      actor,
      source,
      JSON.stringify(changes),
      changes.length
    ]);
    return true;
  } catch (err) {
    // Traceable: console.error masuk ke log eksekusi (Cloud Logging),
    // bukan hanya sesi editor. Sertakan konteks lengkap.
    console.error('PERINGATAN AUDIT LOG: jejak perubahan harga GAGAL dicatat ke ' +
      AUDIT_SHEET_NAME + ' — ' + err + '. Aktor=' + actor + ', sumber=' + source +
      ', perubahan=' + JSON.stringify(changes));
    Logger.log('Audit log gagal dicatat: ' + err);
    return false;
  }
}

/** Metadata non-harga yang boleh menyertai body { data: {...} }. */
var BODY_METADATA_KEYS = { actor: true, source: true };

/**
 * POST handler — menyimpan harga KOMPONEN ke tab Pricing
 * (dipakai halaman /kalibrasi-harga; tidak menyentuh tab Packages).
 *
 * Body: { data: { key: angka, ... }, actor?: string, source?: string }
 * (bentuk flat { key: angka } tetang diterima demi kompatibilitas;
 * metadata aktor hanya dibaca dari level atas body).
 *
 * BATASAN METADATA AKTOR (penting untuk membaca jejak audit):
 * - `actor`/`source` datang via JSON body — Apps Script TIDAK BISA
 *   memverifikasi identitas pengirim. Yang diautentikasi hanyalah
 *   API key (rahasia bersama admin), jadi aktor adalah IDENTITAS
 *   YANG DIKLAIM, bukan identitas terverifikasi: siapa pun yang
 *   memegang API key dapat menuliskan nama aktor apa pun.
 * - Di sisi Next.js, aktor diambil dari username Basic Auth — itu
 *   pun hanya membuktikan penguasaan password admin bersama
 *   (ADMIN_PASSWORD), bukan identitas individu.
 *
 * Jaminan v2.4:
 * - Validasi seluruh payload SEBELUM menulis; payload invalid ditolak
 *   utuh ({ success: false, error, invalid }) — tidak ada tulis parsial.
 * - LockService skrip (timeout 30 dtk) mencegah dua permintaan tulis
 *   bersamaan saling menimpa (race condition).
 * - Setiap penulisan tercatat di tab _AuditLog (waktu, aktor yang
 *   diklaim, sumber, nilai lama -> baru). Bila pencatatan audit GAGAL,
 *   penulisan tetap sukses tetapi respons menyertakan field `warnings`
 *   (peringatan yang dapat ditelusuri di log eksekusi Apps Script dan
 *   diteruskan ke log Vercel oleh /api/pricing).
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var keyError = checkApiKey(e);
    if (keyError) return keyError;

    if (!e.postData || !e.postData.contents) {
      return jsonResponse({ success: false, error: 'Body permintaan kosong.' });
    }
    var body;
    try {
      body = JSON.parse(e.postData.contents);
    } catch (parseErr) {
      return jsonResponse({ success: false, error: 'Body bukan JSON valid: ' + parseErr });
    }
    if (!body || typeof body !== 'object') {
      return jsonResponse({ success: false, error: 'Body harus objek JSON.' });
    }

    var actor = String(body.actor || 'tidak diketahui').slice(0, 100);
    var source = String(body.source || '').slice(0, 100);

    var pricingData = (body.data && typeof body.data === 'object')
      ? body.data
      : body;

    // --- Validasi penuh SEBELUM menulis (atomic: tolak utuh) ---
    var keys = [];
    for (var kk in pricingData) {
      if (Object.prototype.hasOwnProperty.call(pricingData, kk)) keys.push(kk);
    }
    if (keys.length === 0) {
      return jsonResponse({ success: false, error: 'Tidak ada field harga pada payload.' });
    }

    var invalid = [];
    for (var vI = 0; vI < keys.length; vI++) {
      var kCheck = keys[vI];
      if (kCheck.startsWith('_') || BODY_METADATA_KEYS[kCheck]) continue; // metadata level atas body flat
      if (typeof kCheck !== 'string' || kCheck.trim() === '' || kCheck.indexOf(' ') >= 0) {
        invalid.push(kCheck + ' (key)');
        continue;
      }
      var raw = pricingData[kCheck];
      var num;
      if (typeof raw === 'number') {
        num = raw;
      } else if (typeof raw === 'string' && raw.trim() !== '') {
        num = Number(raw.trim());
      } else {
        num = NaN; // null / boolean / objek / undefined / string kosong
      }
      if (!isFinite(num)) {
        invalid.push(kCheck + ' (bukan angka berhingga)');
        continue;
      }
      var rule = writeRuleFor(kCheck);
      if (num < rule.min || num > rule.max) {
        invalid.push(kCheck + ' (' + num + ' di luar batas ' + rule.min + '..' + rule.max + ')');
      }
    }
    if (invalid.length > 0) {
      return jsonResponse({
        success: false,
        error: 'Payload ditolak — ' + invalid.length + ' field tidak valid. Tidak ada nilai yang ditulis.',
        invalid: invalid
      });
    }

    // --- Tulis dalam lock (anti race condition) ---
    lock.waitLock(30000);
    try {
      var sheet = getSheet('Pricing');
      var existing = sheet.getDataRange().getValues();
      var keyToRow = {};
      for (var i = 1; i < existing.length; i++) {
        var k = String(existing[i][0]).trim();
        if (k) keyToRow[k] = i + 1;
      }

      var changes = [];
      var nextRow = existing.length + 1;
      for (var j = 0; j < keys.length; j++) {
        var k2 = keys[j];
        if (k2.startsWith('_') || BODY_METADATA_KEYS[k2]) continue;
        var val = Number(pricingData[k2]);
        if (keyToRow[k2]) {
          var rowIdx = keyToRow[k2];
          var oldVal = existing[rowIdx - 1][1];
          if (oldVal !== val) {
            changes.push({ k: k2, from: oldVal, to: val });
          }
          sheet.getRange(rowIdx, 2).setValue(val);
        } else {
          sheet.getRange(nextRow, 1).setValue(k2);
          sheet.getRange(nextRow, 2).setValue(val);
          sheet.getRange(nextRow, 3).setValue(LABELS[k2] || k2);
          sheet.getRange(nextRow, 4).setValue(CATEGORIES[k2] || 'Lainnya');
          changes.push({ k: k2, from: null, to: val });
          nextRow++;
        }
      }

      // Jejak audit hanya bila benar-benar ada perubahan nilai.
      // Kegagalan pencatatan TIDAK membatalkan penulisan, tetapi
      // dilaporkan via field `warnings` (additif — kontrak respons
      // lama tetap utuh) agar dapat ditelusuri & dilaporkan.
      var warnings = [];
      if (changes.length > 0) {
        if (!appendAuditLog(changes, actor, source)) {
          warnings.push('audit_log_write_failed: jejak perubahan GAGAL dicatat ke tab ' +
            AUDIT_SHEET_NAME + ' — periksa log eksekusi Apps Script (console.error) ' +
            'dan verifikasi tab ' + AUDIT_SHEET_NAME + ' secara manual.');
        }
      }

      var response = {
        success: true,
        changes: changes.length,
        updatedAt: new Date().toISOString()
      };
      if (warnings.length > 0) response.warnings = warnings;
      return jsonResponse(response);
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    try { lock.releaseLock(); } catch (ignore) {}
    return jsonResponse({ error: err.toString() });
  }
}

/** Test manual: jalankan dari editor untuk melihat respons GET. */
function testGet() {
  var key = getApiKey();
  if (!key) {
    Logger.log('PRASYARAT: jalankan setupApiKey(key) dulu.');
    return;
  }
  var result = doGet({ parameter: { key: key } });
  Logger.log('GET response: ' + result.getContent());
}

/** Test manual: jalankan dari editor untuk melihat peta harga paket. */
function testGetPackages() {
  var pkgs = readPackagePrices();
  Logger.log('Jumlah paket terbaca: ' + Object.keys(pkgs).length);
  Logger.log(JSON.stringify(pkgs, null, 2));
}
