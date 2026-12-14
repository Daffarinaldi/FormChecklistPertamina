import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import {
  Clock,
  CheckCircle,
  AlertTriangle,
  ArrowRight,
  Eye,
  Wrench,
  CalendarDays,
  BellRing,
  Printer
} from 'lucide-react';
import { printChecklistDocument } from '../../utils/printChecklist';

export default function WorkerDashboard({ onNavigate, onReviewSubmission }) {
  const { user } = useAuth();
  const [pendingList, setPendingList] = useState([]);
  const [approvedCount, setApprovedCount] = useState(0);
  const [revisionCount, setRevisionCount] = useState(0);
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
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const pending = await api.getWorkerPendingSubmissions();
      setPendingList(pending || []);

      const summary = await api.getDashboardSummary();
      setApprovedCount(summary.approvedCount);
      setRevisionCount(summary.revisionCount);

      const scheds = await api.getSchedules({
        bulan: currentMonth,
        tahun: currentYear,
        userId: user?.id || user?.Id
      });
      setMonthSchedules(scheds || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const uncompletedSchedules = monthSchedules.filter(
    (s) => s.statusPenyelesaian === 'BelumDikerjakan' || s.statusPenyelesaian === 'Draft'
  );
  const dueSoonSchedules = monthSchedules.filter(
    (s) => (s.isDueSoon || s.isOverdue) && s.statusPenyelesaian !== 'Selesai'
  );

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
              Pekerja Penilai & Verifikator
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            Selamat Datang, {user?.namaLengkap || 'Pekerja'}
          </h2>
          <p className="text-xs text-blue-100 mt-1">
            Tinjau hasil lembar pemeriksaan teknisi lapangan, pantau kepatuhan jadwal bulanan, dan sahkan checklist kegiatan.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('worker-pending')}
            className="px-5 py-2.5 bg-pertamina-red hover:bg-pertamina-red-hover text-white text-xs font-black rounded-xl transition-all shadow-md shadow-pertamina-red/20 flex items-center gap-2 shrink-0"
          >
            <Clock className="w-4 h-4" />
            <span>Antrean Menunggu ({pendingList.length})</span>
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Menunggu Evaluasi"
          value={pendingList.length}
          icon={Clock}
          color="blue"
          description="Perlu tindakan Anda segera"
        />
        <StatCard
          title="Jadwal Bulan Ini"
          value={monthSchedules.length}
          icon={CalendarDays}
          color="blue"
          description={`${monthNames[currentMonth]} ${currentYear}`}
        />
        <StatCard
          title="Telah Disahkan"
          value={approvedCount}
          icon={CheckCircle}
          color="blue"
          description="Total status Approved"
        />
        <StatCard
          title="Catatan Revisi"
          value={revisionCount}
          icon={AlertTriangle}
          color="red"
          description="Dikembalikan ke Teknisi"
        />
      </div>

      {/* Reminder Monitoring Card for Worker */}
      {monthSchedules.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-pertamina-blue text-white shadow-sm">
              <BellRing className="w-5 h-5 text-pertamina-yellow" />
            </div>
            <div>
              <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                Monitoring Kepatuhan Checklist: {monthNames[currentMonth]} {currentYear}
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                {uncompletedSchedules.length === 0
                  ? 'Semua jadwal checklist bulan ini telah disubmit oleh tim teknisi.'
                  : `Tersisa ${uncompletedSchedules.length} form belum dikerjakan teknisi (${dueSoonSchedules.length} mendekati atau melewati deadline).`}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('worker-schedules')}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-pertamina-blue text-white font-bold text-xs transition-colors shadow-sm shrink-0 flex items-center gap-1.5"
          >
            <span>Buka Monitoring Jadwal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Pending Approval List Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-black text-slate-900 text-base tracking-tight">
              Checklist Menunggu Evaluasi & Pengesahan
            </h3>
            <p className="text-xs text-slate-500">
              Daftar dokumen pengujian yang telah disubmit oleh Teknisi dan siap ditinjau
            </p>
          </div>
          <button
            onClick={() => onNavigate('worker-pending')}
            className="text-xs font-extrabold text-pertamina-red hover:text-pertamina-red-hover flex items-center gap-1 transition-colors"
          >
            Buka Seluruh Antrean ({pendingList.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {pendingList.length === 0 ? (
          <div className="py-10 text-center text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            Tidak ada dokumen checklist yang menunggu peninjauan Anda saat ini. Semua telah terselesaikan!
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Nama Form Checklist</th>
                  <th className="py-3 px-4">Teknisi Pengisi</th>
                  <th className="py-3 px-4">Waktu Submit</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pendingList.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{item.form?.namaForm || '-'}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-blue-600" />
                        <span>{item.teknisi?.namaLengkap || '-'}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {new Date(item.tanggalPengisian || item.createdAt).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => printChecklistDocument(item.id)}
                          className="bg-pertamina-red hover:bg-pertamina-red-hover text-white p-2 rounded-xl text-xs inline-flex items-center justify-center transition-all shadow-sm"
                          title="Cetak Berita Acara / Unduh PDF"
                          aria-label="Cetak Berita Acara / Unduh PDF"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onReviewSubmission(item.id)}
                          className="bg-slate-900 hover:bg-pertamina-red text-white font-extrabold px-3.5 py-1.5 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-sm transition-all"
                        >
                          <Eye className="w-3.5 h-3.5 text-pertamina-yellow" />
                          <span>Evaluasi & Tinjau</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
