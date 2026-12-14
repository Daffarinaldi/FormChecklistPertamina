import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { formatFormCode } from '../../utils/formCode';
import { BAGIAN_TEKNISI_META } from '../../utils/constants';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import {
  Clock,
  AlertTriangle,
  CheckCircle,
  Edit3,
  ArrowRight,
  Lock,
  CalendarDays,
  BellRing
} from 'lucide-react';

export default function TechnicianDashboard({ onNavigate, onFillForm }) {
  const { user } = useAuth();
  const [availableForms, setAvailableForms] = useState([]);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [monthSchedules, setMonthSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const monthNames = [
    '', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    try {
      const forms = await api.getForms(true, user?.id); // Active forms filtered by allowed access
      setAvailableForms(forms || []);

      if (user?.id) {
        const subs = await api.getTechnicianSubmissions(user.id);
        setMySubmissions(subs || []);

        const scheds = await api.getSchedules({
          bulan: currentMonth,
          tahun: currentYear,
          userId: user.id
        });
        setMonthSchedules(scheds || []);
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

  // Uncompleted or urgent monthly schedules
  const urgentSchedules = monthSchedules.filter(
    (s) => s.statusPenyelesaian !== 'Selesai' && (s.isDueSoon || s.isOverdue || s.statusPenyelesaian === 'BelumDikerjakan')
  );

  const bagian = user?.bagianTeknisi || user?.BagianTeknisi;
  const meta = BAGIAN_TEKNISI_META[bagian];
  const isSpecialized = Boolean(bagian);

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-pertamina-blue p-6 rounded-2xl border border-pertamina-blue-dark border-l-4 border-l-pertamina-red flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md shadow-pertamina-blue/20">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-pertamina-red text-white">
              RU VI BALONGAN
            </span>
            <span className="text-xs text-blue-100 font-bold uppercase tracking-wider">
              Teknisi Lapangan
            </span>
            {bagian && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/20 text-white border border-white/30">
                <span className={`w-1.5 h-1.5 rounded-full ${meta?.dotColor || 'bg-white'}`} />
                Bagian: {bagian}
              </span>
            )}
            {isSpecialized && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-400 text-slate-900">
                <Lock className="w-3 h-3" /> Form {bagian}
              </span>
            )}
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
            className="px-5 py-2.5 bg-pertamina-red hover:bg-pertamina-red-hover text-white text-xs font-black rounded-xl transition-all shadow-md shadow-pertamina-red/20 flex items-center gap-2 shrink-0"
          >
            <span>Mulai Isi Checklist</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard title="Target Bulan Ini" value={monthSchedules.length} icon={CalendarDays} color="blue" description={`${monthNames[currentMonth]} ${currentYear}`} />
        <StatCard title="Draft Saya" value={draftCount} icon={Edit3} color="blue" description="Belum Dikirim" />
        <StatCard title="Menunggu Review" value={waitingCount} icon={Clock} color="blue" description="Di Meja Pekerja" />
        <StatCard title="Perlu Revisi" value={revisionCount} icon={AlertTriangle} color="red" description="Perlu Perbaikan" />
        <StatCard title="Disetujui" value={approvedCount} icon={CheckCircle} color="blue" description="Selesai Terverifikasi" />
      </div>

      {/* MONTHLY SCHEDULE REMINDER CARDS */}
      {monthSchedules.length > 0 && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-pertamina-red text-white rounded-xl shadow-sm">
                <BellRing className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-sm">
                  Pengingat Target Checklist Bulan Ini: {monthNames[currentMonth]} {currentYear}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {urgentSchedules.length > 0
                    ? `Ada ${urgentSchedules.length} tugas checklist yang perlu perhatian Anda segera.`
                    : 'Seluruh checklist bulan ini telah diselesaikan atau dalam evaluasi.'}
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigate('tech-schedules')}
              className="text-xs font-black text-pertamina-red hover:underline flex items-center gap-1"
            >
              Lihat Kalender Jadwal <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            {monthSchedules.map((s) => {
              const deadlineDate = new Date(s.deadline);
              const isDone = s.statusPenyelesaian === 'Selesai';
              const isWaiting = s.statusPenyelesaian === 'MenungguVerifikasi';
              const isRevision = s.statusPenyelesaian === 'Revisi';
              const isDraft = s.statusPenyelesaian === 'Draft';

              let cardBg = 'bg-slate-50 border-slate-200';
              if (isRevision) cardBg = 'bg-red-50 border-red-200';
              else if (s.isOverdue && !isDone) cardBg = 'bg-rose-50 border-rose-300';
              else if (s.isDueSoon && !isDone) cardBg = 'bg-amber-50 border-amber-200';
              else if (isDone) cardBg = 'bg-emerald-50/50 border-emerald-200';

              return (
                <div
                  key={s.id}
                  className={`p-3.5 rounded-xl border flex flex-col justify-between gap-3 ${cardBg}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[9px] font-mono text-slate-400 font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200">
                        {formatFormCode(s.formId)}
                      </span>
                      {isDone ? (
                        <span className="text-[10px] font-black text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                          Selesai
                        </span>
                      ) : s.isHariIni ? (
                        <span className="text-[10px] font-black text-amber-900 bg-amber-200 border border-amber-400 px-2 py-0.5 rounded-md animate-pulse">
                          Deadline Hari Ini!
                        </span>
                      ) : s.isOverdue ? (
                        <span className="text-[10px] font-black text-rose-700 bg-rose-100 px-2 py-0.5 rounded-md animate-pulse">
                          Lewat Deadline
                        </span>
                      ) : s.isDueSoon ? (
                        <span className="text-[10px] font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md">
                          Sisa {s.daysRemaining} Hari
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                          Sisa {s.daysRemaining} Hari
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="font-black text-xs text-slate-900 line-clamp-1">
                        {s.namaForm}
                      </h4>
                      {s.tipeJadwal === 'MingguanRutin' && (
                        <span className="text-[9px] font-bold px-1.5 py-0.2 bg-blue-100 text-blue-800 rounded">
                          Rutin {s.hariRutinLabel || 'Rabu'}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Deadline: {deadlineDate.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                    {isRevision && s.catatanPekerja && (
                      <div className="text-[10px] text-red-700 font-bold mt-1 line-clamp-1 bg-white p-1 rounded border border-red-200">
                        Revisi: {s.catatanPekerja}
                      </div>
                    )}
                  </div>

                  <div>
                    {s.statusPenyelesaian === 'BelumDikerjakan' && (
                      <button
                        onClick={() => onFillForm(s.formId)}
                        className="w-full py-1.5 bg-pertamina-red hover:bg-pertamina-red-hover text-white text-[11px] font-black rounded-lg transition-all shadow-sm flex items-center justify-center gap-1"
                      >
                        <span>Kerjakan Checklist</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                    {(isDraft || isRevision) && (
                      <button
                        onClick={() => onNavigate('tech-submissions')}
                        className="w-full py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-black rounded-lg transition-all shadow-sm flex items-center justify-center gap-1"
                      >
                        <span>{isRevision ? 'Perbaiki Lembar' : 'Lanjutkan Draft'}</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    )}
                    {isWaiting && (
                      <div className="w-full py-1 text-center text-[10px] font-bold text-blue-700 bg-blue-100/60 rounded-lg">
                        Sedang Ditinjau Pekerja
                      </div>
                    )}
                    {isDone && (
                      <div className="w-full py-1 text-center text-[10px] font-bold text-emerald-700 bg-emerald-100/60 rounded-lg flex items-center justify-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        <span>Telah Disetujui</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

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
