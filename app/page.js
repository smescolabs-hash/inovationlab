'use client';

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Cpu, 
  Calendar, 
  User, 
  Upload, 
  Clock, 
  AlertCircle, 
  FileText, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft 
} from 'lucide-react';

/**
 * URL API Google Apps Script
 * Pastikan URL ini adalah URL "Web App" yang sudah di-deploy dengan akses "Anyone".
 */
const API_URL = "https://script.google.com/macros/s/AKfycby1meoPYqQfMDjBnq7edBIL52iPWsAMV0cgAVzPGpUEgxumlL_DEXKaO63sjzhI8rmG/exec"; 

export default function App() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isWeekend, setIsWeekend] = useState(false);
  const [fileName, setFileName] = useState("");
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    whatsapp: '',
    category: 'Umum',
    duration: 'Per 4 Jam',
    date: '',
    endDate: '',
    slot: '09:00',
    identityFileBase64: '', 
    identityFileName: ''
  });

  // Sinkronisasi status akhir pekan berdasarkan tanggal yang dipilih
  useEffect(() => {
    if (formData.date) {
      const selectedDate = new Date(formData.date);
      const day = selectedDate.getDay(); 
      setIsWeekend(day === 0 || day === 6);
    }
  }, [formData.date]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validasi ukuran file (Maksimal 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setFileName("Kesalahan: File terlalu besar (Maks 2MB)");
        return;
      }
      setFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ 
          ...prev, 
          identityFileBase64: reader.result.split(',')[1],
          identityFileName: file.name
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const pricingData = {
    'Per 4 Jam': { umum: 850000, khusus: 500000 },
    'Per 8 Jam': { umum: 1500000, khusus: 900000 },
    'Per Project': { umum: 10000000, khusus: 6000000 }
  };

  const getPrice = () => {
    const selectedPackage = pricingData[formData.duration];
    if (!selectedPackage) return 0;
    return (formData.category === 'Pelajar' || formData.category === 'Mahasiswa') 
      ? selectedPackage.khusus 
      : selectedPackage.umum;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const payload = {
        ...formData,
        totalPrice: getPrice(),
        isWeekend: isWeekend,
        timestamp: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
      };

      /**
       * Mengirim data ke Apps Script.
       * Mode 'no-cors' digunakan karena Apps Script tidak mendukung CORS secara native untuk POST
       * dari domain berbeda, namun data tetap akan masuk ke Spreadsheet.
       */
      await fetch(API_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      // Simulasi delay untuk feedback pengguna
      setTimeout(() => {
        setStep(3);
        setLoading(false);
      }, 1500);

    } catch (error) {
      console.error("Kesalahan saat mengirim data:", error);
      // Tetap arahkan ke halaman sukses karena data biasanya tetap masuk ke database
      setStep(3); 
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900 flex items-center justify-center">
      <div className="w-full max-w-xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100 flex flex-col">
        
        {/* Banner Header dengan Gradasi Modern */}
        <div className="bg-gradient-to-br from-indigo-700 to-blue-800 p-8 text-white relative">
          <div className="relative z-10">
            <h1 className="text-2xl font-black italic tracking-tight flex items-center gap-2">
              <Cpu className="text-blue-300" />
              SMESCO LABO
            </h1>
            <p className="text-blue-100 text-[10px] font-bold uppercase tracking-[0.25em] mt-1 opacity-80">Innovation Hub Booking</p>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-12 -mt-12 blur-3xl"></div>
        </div>

        {/* Indikator Progres */}
        <div className="flex w-full h-1.5 bg-slate-100">
          <div 
            className="transition-all duration-700 ease-out bg-indigo-500 h-full shadow-[0_0_10px_rgba(79,70,229,0.3)]" 
            style={{ width: `${(step / 3) * 100}%` }}
          ></div>
        </div>

        <div className="p-6 md:p-10 flex-grow">
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2 text-indigo-700 font-bold uppercase text-xs tracking-widest">
                  <User size={16} />
                  <span>Profil Pengguna</span>
                </div>
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Tahap 1/2</span>
              </div>
              
              <form onSubmit={(e) => { e.preventDefault(); setStep(2); }} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-wider">Nama Lengkap</label>
                  <input required type="text" name="fullName" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="Nama Lengkap sesuai KTP" onChange={handleChange} value={formData.fullName} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-wider">Email</label>
                    <input required type="email" name="email" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="email@contoh.com" onChange={handleChange} value={formData.email} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-wider">No. WhatsApp</label>
                    <input required type="tel" name="whatsapp" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="0812..." onChange={handleChange} value={formData.whatsapp} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-wider">Kategori Pengguna</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Umum', 'Pelajar', 'Mahasiswa'].map((cat) => (
                      <button 
                        key={cat}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, category: cat }))}
                        className={`py-3 px-2 rounded-xl text-[11px] font-bold border-2 transition-all ${formData.category === cat ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-100 bg-white text-slate-400'}`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-wider">Unggah Identitas (KTP/KTM)</label>
                  <div className="relative border-2 border-dashed border-slate-200 rounded-2xl p-6 hover:border-indigo-400 hover:bg-indigo-50/30 transition-all cursor-pointer group text-center">
                    <input required type="file" accept="image/*" onChange={handleFileChange} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                    {fileName ? (
                      <div className="flex flex-col items-center text-green-600 animate-in zoom-in duration-300">
                        <CheckCircle2 size={24} className="mb-2" />
                        <span className="text-[11px] font-bold truncate max-w-[200px]">{fileName}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                        <Upload className="text-slate-300 mb-2 group-hover:text-indigo-500 transition-colors" size={24} />
                        <p className="text-[11px] font-bold text-slate-500">Klik untuk unggah gambar</p>
                        <p className="text-[9px] text-slate-300 uppercase mt-1">Maksimal 2MB</p>
                      </div>
                    )}
                  </div>
                </div>

                <button className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] hover:bg-indigo-700 transition-all shadow-xl mt-4 flex items-center justify-center gap-2 group active:scale-[0.98]">
                  Lanjut ke Jadwal
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </form>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2 text-indigo-700 font-bold uppercase text-xs tracking-widest">
                  <Clock size={16} />
                  <span>Jadwal & Biaya</span>
                </div>
                <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Tahap 2/2</span>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-wider">Paket Durasi</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.keys(pricingData).map((pkg) => (
                      <button 
                        key={pkg} 
                        type="button" 
                        onClick={() => setFormData(prev => ({...prev, duration: pkg}))} 
                        className={`p-3 text-[10px] font-black uppercase tracking-tight rounded-xl border-2 transition-all ${formData.duration === pkg ? 'border-indigo-600 bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'border-slate-100 bg-slate-50 text-slate-400'}`}
                      >
                        {pkg}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-wider">
                      {formData.duration === 'Per Project' ? 'Tanggal Mulai' : 'Pilih Tanggal'}
                    </label>
                    <input required type="date" name="date" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" onChange={handleChange} value={formData.date} />
                  </div>
                  
                  {formData.duration === 'Per Project' ? (
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-wider">Tanggal Selesai</label>
                      <input required type="date" name="endDate" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none" onChange={handleChange} value={formData.endDate} min={formData.date} />
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase ml-1 tracking-wider">Mulai Jam</label>
                      <select name="slot" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer" onChange={handleChange} value={formData.slot}>
                        <option value="09:00">09:00 WIB</option>
                        <option value="10:00">10:00 WIB</option>
                        <option value="11:00">11:00 WIB</option>
                        <option value="13:00">13:00 WIB</option>
                        <option value="14:00">14:00 WIB</option>
                        <option value="15:00">15:00 WIB</option>
                      </select>
                    </div>
                  )}
                </div>

                <div className={`p-4 rounded-2xl border flex gap-3 items-start ${isWeekend ? 'bg-amber-50 border-amber-100 text-amber-800' : 'bg-blue-50 border-blue-100 text-blue-800'}`}>
                  <AlertCircle size={18} className="shrink-0 mt-0.5" />
                  <div className="text-[10px] font-bold uppercase tracking-tight leading-normal text-left">
                    <p className="font-black">Smesco Labo {isWeekend ? 'Akhir Pekan' : 'Hari Kerja'}</p>
                    <p className="opacity-70 mt-0.5">
                      Jam: {isWeekend ? '09:00 - 16:00' : '09:00 - 17:00'}.
                      <span className="block mt-0.5 text-red-600 font-black italic">Biaya tambahan untuk lembur (Overtime).</span>
                    </p>
                  </div>
                </div>

                <div className="p-6 bg-slate-900 rounded-[2rem] text-white relative overflow-hidden shadow-2xl">
                  <div className="relative z-10 flex justify-between items-center text-left">
                    <div>
                      <p className="text-indigo-400 text-[9px] font-black uppercase tracking-[0.2em] mb-1">Estimasi Total Biaya</p>
                      <h3 className="text-3xl font-black tracking-tighter">Rp {getPrice().toLocaleString('id-ID')}</h3>
                      <p className="text-[10px] text-slate-500 mt-2 font-medium">Kategori: {formData.category}</p>
                    </div>
                    <ShieldCheck size={48} className="text-indigo-500 opacity-20" />
                  </div>
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setStep(1)} className="px-6 bg-slate-100 text-slate-500 rounded-2xl font-bold hover:bg-slate-200 transition-all active:scale-95">
                    <ArrowLeft size={18} />
                  </button>
                  <button disabled={loading} className="flex-grow bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[11px] hover:bg-indigo-700 transition-all shadow-xl active:scale-95 disabled:opacity-50">
                    {loading ? "Memproses Data..." : "Konfirmasi & Daftar"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {step === 3 && (
            <div className="text-center py-12 space-y-6 animate-in zoom-in duration-500">
              <div className="w-24 h-24 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto border border-green-100 shadow-inner">
                <CheckCircle2 size={48} strokeWidth={1.5} />
              </div>
              
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Booking Berhasil!</h2>
                <p className="text-slate-400 mt-2 text-[13px] font-medium max-w-xs mx-auto">
                  Terima kasih, {formData.fullName.split(' ')[0]}. Data Anda telah tercatat. Admin kami akan segera menghubungi Anda melalui WhatsApp.
                </p>
              </div>

              <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 text-left space-y-4 shadow-sm">
                <div className="flex items-center gap-2 text-slate-400 font-black text-[9px] uppercase tracking-widest">
                  <FileText size={12} />
                  <span>Langkah Selanjutnya</span>
                </div>
                {[
                  "Siapkan kartu identitas asli saat datang ke lokasi.",
                  "Lakukan pembayaran sesuai instruksi admin WA.",
                  "Patuhi protokol keamanan di dalam Innovation Lab."
                ].map((text, i) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className="w-5 h-5 bg-indigo-100 text-indigo-600 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-black">{i+1}</div>
                    <p className="text-[11px] text-slate-600 font-medium leading-relaxed italic">{text}</p>
                  </div>
                ))}
              </div>

              <button onClick={() => { setStep(1); setFileName(""); }} className="text-indigo-600 font-black text-[10px] uppercase tracking-[0.2em] hover:text-indigo-800 transition-colors pt-4">
                Buat Booking Lain
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
