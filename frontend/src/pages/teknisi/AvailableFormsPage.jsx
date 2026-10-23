import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { FileCheck, List, ArrowRight, Search, ShieldCheck, Lock } from 'lucide-react';
import { formatFormCode } from '../../utils/formCode';
import { BAGIAN_TEKNISI_META } from '../../utils/constants';

export default function AvailableFormsPage({ onFillForm }) {
  const { user } = useAuth();
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadForms();
  }, [user]);

  const loadForms = async () => {
    setLoading(true);
    try {
      // Pass user ID so backend filters forms if user has restricted AllowedFormIds
      const data = await api.getForms(true, user?.id);
      setForms(data);
    } catch (err) {
      alert('Gagal memuat form checklist yang tersedia');
    } finally {
      setLoading(false);
    }
  };

  const filteredForms = forms.filter(
    (f) =>
      f.namaForm?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.deskripsi?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const bagian = user?.bagianTeknisi || user?.BagianTeknisi;
  const meta = BAGIAN_TEKNISI_META[bagian];
  const isRestricted = !!(user?.allowedFormIds || user?.AllowedFormIds);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 border-l-4 border-l-pertamina-blue shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-pertamina-red text-white">
              RU VI BALONGAN
            </span>
            <span className="text-xs text-pertamina-blue font-bold uppercase tracking-wider">
              Dokumen Inspeksi Lapangan
            </span>
            {bagian && (
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border ${
                  meta?.color || 'bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${meta?.dotColor || 'bg-slate-500'}`} />
                Bagian: {bagian}
              </span>
            )}
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Formulir Checklist Lapangan</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            {isRestricted ? (
              <span className="text-pertamina-blue font-semibold flex items-center gap-1 mt-0.5">
                <Lock className="w-3.5 h-3.5" />
                Administrator telah mengatur pembatasan formulir khusus yang dapat Anda akses.
              </span>
            ) : (
              'Pilih formulir standar pemeriksaan kegiatan operasional yang aktif untuk dilakukan inspeksi fisik di area unit kilang.'
            )}
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari formulir SOP..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 text-slate-800 placeholder-slate-400 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-pertamina-blue"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400 font-medium">Memuat katalog form checklist...</div>
      ) : filteredForms.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500 text-sm shadow-sm space-y-2">
          <p className="font-bold text-slate-700">
            {searchTerm
              ? 'Tidak ada form checklist yang cocok dengan pencarian.'
              : isRestricted
              ? 'Anda belum memiliki hak akses ke formulir checklist manapun. Hubungi Administrator Kilang untuk membuka izin akses formulir.'
              : 'Belum ada form checklist aktif yang dapat diisi.'}
          </p>
          {isRestricted && (
            <p className="text-xs text-slate-400">
              Hak akses formulir ditentukan oleh Administrator RU VI Balongan.
            </p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredForms.map((form) => (
            <div
              key={form.id}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 border-t-2 border-t-pertamina-blue p-5 flex flex-col justify-between hover:shadow-md hover:border-pertamina-blue transition-all group"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="font-mono text-[10px] font-bold text-pertamina-blue bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {formatFormCode(form.id)}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-pertamina-blue bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                    <ShieldCheck className="w-3 h-3" />
                    Aktif
                  </span>
                </div>

                <div className="flex items-center gap-2.5 mb-2">
                  <div className="p-2.5 rounded-xl bg-blue-50 text-pertamina-blue group-hover:bg-pertamina-blue group-hover:text-white transition-colors">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-pertamina-blue transition-colors leading-snug">
                    {form.namaForm}
                  </h3>
                </div>

                <p className="text-xs text-slate-500 line-clamp-3 mb-4 leading-relaxed">
                  {form.deskripsi || 'Standar pemeriksaan berkala kegiatan operasi & keandalan unit Balongan.'}
                </p>

                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100 mb-5">
                  <List className="w-4 h-4 text-pertamina-blue shrink-0" />
                  <span>{form.items?.length || 0} Parameter Pengujian</span>
                </div>
              </div>

              <button
                onClick={() => onFillForm(form.id)}
                className="w-full bg-pertamina-blue hover:bg-blue-900 text-white font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <span>Mulai Pengisian Lembar Kerja</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
