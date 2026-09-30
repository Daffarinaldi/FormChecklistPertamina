import React, { useEffect, useState } from 'react';
import { api } from '../../api';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { Users, FileText, Clock, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';

export default function AdminDashboard({ onNavigate }) {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalForms: 0,
    totalSubmissions: 0,
    waitingApprovalCount: 0,
    approvedCount: 0,
    revisionCount: 0,
  });
  const [recentHistory, setRecentHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const summary = await api.getDashboardSummary();
      setStats(summary);
      const history = await api.getAdminHistory();
      setRecentHistory(history.slice(0, 5));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Memuat data dashboard Admin...</div>;
  }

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
              Control Panel
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">Dashboard Administrator</h2>
          <p className="text-xs text-blue-100 mt-1">
            Monitoring  form checklist kegiatan, pengguna teknisi, dan persetujuan pekerja kilang.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('admin-forms')}
            className="px-4 py-2 bg-pertamina-red hover:bg-pertamina-red-hover text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-pertamina-red/20"
          >
          Buat Form Baru
          </button>
          <button
            onClick={() => onNavigate('admin-users')}
            className="px-4 py-2 bg-white hover:bg-blue-50 text-pertamina-blue hover:text-pertamina-blue-dark text-xs font-bold rounded-xl border border-white transition-colors"
          >
            Kelola User
          </button>
        </div>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatCard
          title="Total User"
          value={stats.totalUsers}
          icon={Users}
          color="blue"
          description="Dikelola Administrator"
        />
        <StatCard
          title="Total Form"
          value={stats.totalForms}
          icon={FileText}
          color="blue"
          description="Master Form Aktif"
        />
        <StatCard
          title="Menunggu Review"
          value={stats.waitingApprovalCount}
          icon={Clock}
          color="blue"
          description="Di Meja Pekerja"
        />
        <StatCard
          title="Perlu Revisi"
          value={stats.revisionCount}
          icon={AlertTriangle}
          color="red"
          description="Dikembalikan ke Teknisi"
        />
        <StatCard
          title="Disetujui"
          value={stats.approvedCount}
          icon={CheckCircle}
          color="blue"
          description="Selesai Terverifikasi"
        />
      </div>

      {/* Recent Approved History */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-black text-slate-900 text-base tracking-tight">
              Aktivitas Checklist Terakhir (Status Approved)
            </h3>
            <p className="text-xs text-slate-500">
              Daftar kegiatan yang telah direview oleh Pekerja.
            </p>
          </div>
          <button
            onClick={() => onNavigate('admin-history')}
            className="text-xs font-extrabold text-pertamina-red hover:text-pertamina-red-hover flex items-center gap-1 transition-colors"
          >
            Buka Arsip Lengkap <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentHistory.length === 0 ? (
          <div className="text-center py-10 text-slate-400 text-xs bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            Belum ada riwayat checklist yang disetujui dalam sistem.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Nama Form Kegiatan</th>
                  <th className="py-3 px-4">Teknisi Pelaksana</th>
                  <th className="py-3 px-4">Pekerja Penilai</th>
                  <th className="py-3 px-4">Tgl Pengisian</th>
                  <th className="py-3 px-4">Tgl Persetujuan</th>
                  <th className="py-3 px-4">Status Hasil</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900">{item.form?.namaForm || '-'}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">{item.teknisi?.namaLengkap || '-'}</td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">{item.pekerja?.namaLengkap || '-'}</td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {new Date(item.tanggalPengisian || item.createdAt).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {item.reviewedAt
                        ? new Date(item.reviewedAt).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '-'}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={item.status} />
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
