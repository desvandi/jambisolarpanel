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
