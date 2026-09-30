import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { formatFormCode } from '../../utils/formCode';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { FileText, Clock, AlertTriangle, CheckCircle, Edit3, ArrowRight } from 'lucide-react';

export default function TechnicianDashboard({ onNavigate, onFillForm }) {
  const { user } = useAuth();
  const [availableForms, setAvailableForms] = useState([]);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const forms = await api.getForms(true); // Active forms only
      setAvailableForms(forms);

      if (user?.id) {
        const subs = await api.getTechnicianSubmissions(user.id);
        setMySubmissions(subs);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const draftCount = mySubmissions.filter((s) => s.status === 'Draft').length;
  const waitingCount = mySubmissions.filter((s) => s.status === 'WaitingApproval' || s.status === 'Submitted').length;
  const revisionCount = mySubmissions.filter((s) => s.status === 'Revision').length;
  const approvedCount = mySubmissions.filter((s) => s.status === 'Approved').length;

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-pertamina-blue p-6 rounded-2xl border border-pertamina-blue-dark border-l-4 border-l-pertamina-red flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md shadow-pertamina-blue/20">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-pertamina-red text-white">
              RU VI BALONGAN
            </span>
            <span className="text-xs text-blue-100 font-bold uppercase tracking-wider">
              Teknisi Lapangan
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            Selamat Datang, {user?.namaLengkap || 'Teknisi'}
          </h2>
          <p className="text-xs text-blue-100 mt-1">
            Laksanakan inspeksi berkala, lengkapi lembar checklist kegiatan, dan kirimkan hasil untuk validasi pengawas.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('tech-available')}
            className="px-4 py-2 bg-pertamina-red hover:bg-pertamina-red-hover text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-pertamina-red/20"
          >
            Mulai Isi Checklist
          </button>
          <button
            onClick={() => onNavigate('tech-submissions')}
            className="px-4 py-2 bg-white hover:bg-blue-50 text-pertamina-blue hover:text-pertamina-blue-dark text-xs font-bold rounded-xl border border-white transition-colors"
          >
            Lihat Checklist Saya
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Form Tersedia" value={availableForms.length} icon={FileText} color="blue" description="Siap Dikerjakan" />
        <StatCard title="Draft Saya" value={draftCount} icon={Edit3} color="blue" description="Belum Dikirim" />
        <StatCard title="Menunggu Review" value={waitingCount} icon={Clock} color="blue" description="Di Meja Pekerja" />
        <StatCard title="Perlu Revisi" value={revisionCount} icon={AlertTriangle} color="red" description="Perlu Perbaikan" />
        <StatCard title="Disetujui" value={approvedCount} icon={CheckCircle} color="blue" description="Selesai Terverifikasi" />
      </div>

      {/* Revision alert banner if any */}
      {revisionCount > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-pertamina-red text-white shadow-sm">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-black text-pertamina-red text-sm">
                Perhatian: Ada {revisionCount} Lembar Checklist Membutuhkan Revisi!
              </h4>
              <p className="text-xs text-slate-600 mt-0.5">
                Pekerja Penyetuju telah menambahkan instruksi perbaikan. Silakan periksa dan perbaiki segera.
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('tech-submissions')}
            className="px-4 py-2 rounded-xl bg-pertamina-red hover:bg-pertamina-red-hover text-white font-bold text-xs transition-colors shadow-sm shrink-0"
          >
            Buka Lembar Revisi
          </button>
        </div>
      )}

      {/* Available Forms grid */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-black text-slate-900 text-base tracking-tight">
              Daftar Form Checklist Tersedia
            </h3>
            <p className="text-xs text-slate-500">
              Pilih formulir kegiatan yang ditugaskan oleh Admin untuk mulai mengisi hasil lapangan
            </p>
          </div>
          <button
            onClick={() => onNavigate('tech-available')}
            className="text-xs font-extrabold text-pertamina-red hover:text-pertamina-red-hover flex items-center gap-1 transition-colors"
          >
            Lihat Seluruh Form ({availableForms.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {availableForms.length === 0 ? (
          <div className="py-10 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            Belum ada master form checklist aktif dari Admin Kilang.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {availableForms.slice(0, 4).map((form) => (
              <div
                key={form.id}
                className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-pertamina-yellow hover:shadow-md flex flex-col justify-between gap-4 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold text-slate-400 font-mono">
                      {formatFormCode(form.id)}
                    </span>
                    <span className="inline-block text-[11px] font-bold text-pertamina-blue bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200">
                      {form.items?.length || 0} Parameter
                    </span>
                  </div>
                  <h4 className="font-black text-slate-900 text-base group-hover:text-pertamina-red transition-colors">
                    {form.namaForm}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed">
                    {form.deskripsi || 'Formulir pemeriksaan berkala peralatan dan kegiatan teknis kilang.'}
                  </p>
                </div>
                <button
                  onClick={() => onFillForm(form.id)}
                  className="w-full bg-slate-900 group-hover:bg-pertamina-red text-white font-black text-xs py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm"
                >
                  <span>Mulai Pengisian Lapangan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
