import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { Clock, CheckCircle, AlertTriangle, ArrowRight, Eye, Wrench } from 'lucide-react';

export default function WorkerDashboard({ onNavigate, onReviewSubmission }) {
  const { user } = useAuth();
  const [pendingList, setPendingList] = useState([]);
  const [approvedCount, setApprovedCount] = useState(0);
  const [revisionCount, setRevisionCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const pending = await api.getWorkerPendingSubmissions();
      setPendingList(pending);

      const summary = await api.getDashboardSummary();
      setApprovedCount(summary.approvedCount);
      setRevisionCount(summary.revisionCount);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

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
            Tinjau hasil lembar pemeriksaan teknisi lapangan, berikan catatan revisi bila diperlukan, dan sahkan checklist kegiatan.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('worker-pending')}
            className="px-4 py-2 bg-pertamina-red hover:bg-pertamina-red-hover text-white text-xs font-black rounded-xl transition-all shadow-md shadow-pertamina-red/20"
          >
            Antrean Menunggu ({pendingList.length})
          </button>
          <button
            onClick={() => onNavigate('worker-history')}
            className="px-4 py-2 bg-white hover:bg-blue-50 text-pertamina-blue hover:text-pertamina-blue-dark text-xs font-bold rounded-xl border border-white transition-colors"
          >
            Riwayat Approval
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Menunggu Evaluasi"
          value={pendingList.length}
          icon={Clock}
          color="blue"
          description="Perlu tindakan Anda segera"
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
                      <button
                        onClick={() => onReviewSubmission(item.id)}
                        className="bg-slate-900 hover:bg-pertamina-red text-white font-extrabold px-3.5 py-1.5 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-sm transition-all"
                      >
                        <Eye className="w-3.5 h-3.5 text-pertamina-yellow" />
                        <span>Evaluasi & Tinjau</span>
                      </button>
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
