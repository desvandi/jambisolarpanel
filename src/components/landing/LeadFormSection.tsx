"use client";

import { useState } from "react";
import { Send, User, MapPin, Zap, Phone, Download, ClipboardList, Wand2 } from "lucide-react";
import { ConsultationWizard } from "./ConsultationWizard";

const WA_BASE = "https://wa.me/6281328190707";

type LeadMode = "form" | "wizard";

export function LeadFormSection() {
  const [mode, setMode] = useState<LeadMode>("form");
  const [form, setForm] = useState({
    name: "",
    location: "",
    need: "",
    phone: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = `Halo PT. Jaya Mandiri Smart Energy,%0A%0ASaya ingin konsultasi panel surya:%0ANama: ${form.name}%0ALokasi: ${form.location}%0AKebutuhan: ${form.need}%0ANo. WA: ${form.phone}`;
    window.open(`${WA_BASE}?text=${message}`, "_blank");
    setSubmitted(true);
  };

  return (
    <section className="py-20 md:py-28 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Content */}
          <div
          >
            <span className="inline-block px-4 py-1.5 mb-4 text-sm font-semibold text-solar-text bg-solar/10 rounded-full">
              Hubungi Kami
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-navy dark:text-white mb-6 leading-tight">
              Siap Beralih ke{" "}
              <span className="gradient-text">Energi Surya?</span>
            </h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              Isi form di samping atau langsung hubungi kami via WhatsApp.
              Tim profesional kami siap membantu Anda dari konsultasi awal
              hingga instalasi selesai.
            </p>

            <div className="space-y-4">
              {[
                {
                  icon: User,
                  title: "Desvandi - Founder",
                  desc: "Pengawasan langsung setiap proyek",
                },
                {
                  icon: Phone,
                  title: "0813-2819-0707",
                  desc: "WhatsApp & Telepon",
                },
                {
                  icon: MapPin,
                  title: "Jambi, Indonesia",
                  desc: "Melayani seluruh Indonesia",
                },
                {
                  icon: Zap,
                  title: "Respon Cepat",
                  desc: "Balas dalam 15 menit pada jam kerja",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-4 p-4 rounded-xl bg-muted/50 border border-border"
                >
                  <div className="w-10 h-10 rounded-lg bg-solar/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-solar" />
                  </div>
                  <div>
                    <p className="font-semibold text-navy dark:text-white text-sm">
                      {item.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Form / Wizard */}
          <div>
            <div className="p-6 sm:p-8 rounded-2xl bg-card border border-border shadow-xl">
              {/* Mode switcher */}
              <div className="flex p-1 mb-6 rounded-xl bg-muted/60 border border-border" role="tablist" aria-label="Metode konsultasi">
                <button
                  role="tab"
                  aria-selected={mode === "form"}
                  onClick={() => setMode("form")}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 ${
                    mode === "form"
                      ? "bg-white dark:bg-navy text-navy dark:text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <ClipboardList className="w-4 h-4" />
                  Form Singkat
                </button>
                <button
                  role="tab"
                  aria-selected={mode === "wizard"}
                  onClick={() => setMode("wizard")}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-3 py-2.5 text-sm font-semibold rounded-lg transition-all duration-300 ${
                    mode === "wizard"
                      ? "bg-white dark:bg-navy text-navy dark:text-white shadow-sm"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Wand2 className="w-4 h-4" />
                  Konsultasi Terpandu
                </button>
              </div>

              {mode === "wizard" ? (
                <ConsultationWizard />
              ) : (
                <>
                  <h3 className="text-xl font-bold text-navy dark:text-white mb-2">
                    Konsultasi Gratis
                  </h3>
                  <p className="text-sm text-muted-foreground mb-6">
                    Isi data Anda dan tim kami akan menghubungi segera.
                  </p>

              {submitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 rounded-full bg-solar/10 flex items-center justify-center mx-auto mb-4">
                    <Send className="w-8 h-8 text-solar" />
                  </div>
                  <h4 className="text-lg font-bold text-navy dark:text-white mb-2">
                    Terima kasih!
                  </h4>
                  <p className="text-muted-foreground">
                    Pesan Anda sedang dikirim via WhatsApp. Tim kami akan segera
                    merespons.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="lead-nama" className="block text-sm font-medium text-navy dark:text-white mb-1.5">
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        type="text"
                        required
                        id="lead-nama"
                        value={form.name}
                        onChange={(e) =>
                          setForm({ ...form, name: e.target.value })
                        }
                        placeholder="Masukkan nama Anda"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-solar/50 focus:border-solar transition-all text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="lead-lokasi" className="block text-sm font-medium text-navy dark:text-white mb-1.5">
                      Lokasi / Kota
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        type="text"
                        required
                        id="lead-lokasi"
                        value={form.location}
                        onChange={(e) =>
                          setForm({ ...form, location: e.target.value })
                        }
                        placeholder="Contoh: Jambi, Palembang"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-solar/50 focus:border-solar transition-all text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="lead-kebutuhan" className="block text-sm font-medium text-navy dark:text-white mb-1.5">
                      Kebutuhan Listrik
                    </label>
                    <div className="relative">
                      <Zap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <select
                        required
                        id="lead-kebutuhan"
                        value={form.need}
                        onChange={(e) =>
                          setForm({ ...form, need: e.target.value })
                        }
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-background border border-border text-foreground focus:outline-none focus:ring-2 focus:ring-solar/50 focus:border-solar transition-all text-sm appearance-none"
                      >
                        <option value="">Pilih kebutuhan</option>
                        <option value="Rumah Tangga (1-5 kWp)">
                          Rumah Tangga (1-5 kWp)
                        </option>
                        <option value="Bisnis/UMKM (5-50 kWp)">
                          Bisnis / UMKM (5-50 kWp)
                        </option>
                        <option value="Industri (10-500+ kWp)">
                          Industri (10-500+ kWp)
                        </option>
                        <option value="Kebun/Perkebunan Off-Grid">
                          Kebun / Perkebunan (Off-Grid)
                        </option>
                        <option value="Instansi/Institusi">
                          Instansi / Institusi
                        </option>
                        <option value="Custom/Lainnya">Custom / Lainnya</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="lead-whatsapp" className="block text-sm font-medium text-navy dark:text-white mb-1.5">
                      Nomor WhatsApp
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        type="tel"
                        required
                        id="lead-whatsapp"
                        pattern="[0-9]{10,13}"
                        minLength={10}
                        maxLength={13}
                        value={form.phone}
                        onChange={(e) =>
                          setForm({ ...form, phone: e.target.value })
                        }
                        placeholder="08xxxxxxxxxx"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-solar/50 focus:border-solar transition-all text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-4 bg-solar-dark hover:bg-[#146532] text-white font-bold text-base rounded-xl transition-all duration-300 hover:shadow-lg hover:shadow-solar/30 btn-shine"
                  >
                    <Send className="w-5 h-5" />
                    Kirim via WhatsApp
                  </button>

                  <a
                    href={`https://wa.me/6281328190707?text=${encodeURIComponent("Halo PT. Jaya Mandiri Smart Energy, saya ingin mendapatkan pricelist / daftar harga paket panel surya terbaru. Terima kasih.")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 py-3 bg-white dark:bg-navy border-2 border-solar/30 text-solar-text font-semibold text-sm rounded-xl transition-all duration-300 hover:bg-solar/5 hover:border-solar"
                  >
                    <Download className="w-4 h-4" />
                    Download Pricelist via WhatsApp
                  </a>

                  <p className="text-xs text-center text-muted-foreground">
                    Data Anda aman dan tidak akan disebarluaskan. Kami menghormati
                    privasi Anda.
                  </p>
                </form>
              )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
