import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { useConfirm } from '../../context/ConfirmDialogContext';
import { Edit3, Send, AlertTriangle, Eye, Wrench, UserCheck, Calendar, Search, CheckCircle2, XCircle } from 'lucide-react';

export default function MySubmissionsPage({ onEditSubmission }) {
  const { user } = useAuth();
  const confirm = useConfirm();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    loadSubmissions();
  }, [user]);

  const loadSubmissions = async () => {
    if (!user?.id) return;
    setLoading(true);
    try {
      const data = await api.getTechnicianSubmissions(user.id);
      setSubmissions(data);
    } catch (err) {
      alert('Gagal memuat riwayat submission Teknisi');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickSubmit = async (subId) => {
    const confirmed = await confirm({
      title: 'Kirim checklist untuk ditinjau?',
      message: 'Checklist akan dikirim kepada Pekerja untuk ditinjau. Setelah dikirim, checklist tidak dapat diedit sampai diminta revisi.',
      confirmLabel: 'Ya, kirim',
      variant: 'primary',
    });
    if (!confirmed) return;
    try {
      await api.submitSubmission(subId);
      loadSubmissions();
    } catch (err) {
      alert(err.message || 'Gagal mengirim checklist');
    }
  };

  const handleOpenDetail = async (id) => {
    try {
      const detail = await api.getSubmissionById(id);
      setSelectedSubmission(detail);
      setIsDetailModalOpen(true);
    } catch (err) {
      alert('Gagal memuat detail checklist');
    }
  };

  const filteredSubmissions = submissions.filter((sub) => {
    const matchesSearch =
      sub.form?.namaForm?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sub.id.toString().includes(searchTerm);
    const matchesStatus = statusFilter === 'ALL' || sub.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-pertamina-blue" />
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Log Lembar Kerja Checklist Saya</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar seluruh form checklist yang telah diisi, berstatus draf, atau memerlukan revisi tindak lanjut.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari form atau No. ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-pertamina-blue/30 w-48 shadow-sm"
            />
          </div>

          <div className="flex items-center bg-white border border-slate-200 rounded-xl p-0.5 shadow-sm text-xs font-semibold">
            {['ALL', 'Draft', 'WaitingApproval', 'Revision', 'Approved'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg transition-colors text-[11px] ${
                  statusFilter === st
                    ? 'bg-pertamina-blue text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {st === 'ALL' ? 'Semua' : st === 'WaitingApproval' ? 'Menunggu' : st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400 font-medium">Memuat riwayat checklist...</div>
      ) : filteredSubmissions.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500 text-sm shadow-sm">
          {searchTerm || statusFilter !== 'ALL'
            ? 'Tidak ada checklist yang cocok dengan filter.'
            : 'Belum ada checklist yang Anda isi.'}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 border-t-2 border-t-pertamina-blue overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">No. Registrasi</th>
                  <th className="py-3 px-4">Nama Dokumen Checklist</th>
                  <th className="py-3 px-4">Tanggal Pengisian</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Pekerja Peninjau</th>
                  <th className="py-3 px-4">Catatan Tindak Lanjut</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSubmissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-pertamina-blue">
                      #RU6-{String(sub.id).padStart(4, '0')}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      {sub.form?.namaForm || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {new Date(sub.tanggalPengisian || sub.createdAt).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={sub.status} />
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      {sub.pekerja?.namaLengkap ? (
                        <span className="inline-flex items-center gap-1.5 text-slate-700">
                          <UserCheck className="w-3.5 h-3.5 text-pertamina-blue" />
                          {sub.pekerja.namaLengkap}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Belum ditinjau</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 max-w-xs">
                      {sub.status === 'Revision' ? (
                        <div className="text-pertamina-red font-medium bg-red-50 p-2 rounded-lg border border-red-200 text-[11px] leading-relaxed">
                          <strong className="block text-pertamina-red font-bold">Catatan Revisi:</strong>
                          {sub.catatanPekerja}
                        </div>
                      ) : (
                        <span className="text-slate-500 truncate block">{sub.catatanTeknisi || '-'}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                      {sub.status === 'Draft' && (
                        <>
                          <button
                            onClick={() => onEditSubmission(sub.id)}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleQuickSubmit(sub.id)}
                            className="bg-pertamina-blue hover:bg-pertamina-blue-dark text-white font-semibold px-2.5 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 shadow-sm transition-colors"
                          >
                            <Send className="w-3.5 h-3.5" /> Kirim
                          </button>
                        </>
                      )}

                      {sub.status === 'Revision' && (
                        <button
                          onClick={() => onEditSubmission(sub.id)}
                          className="bg-pertamina-red hover:bg-red-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1.5 shadow-sm transition-colors animate-pulse"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" /> Perbaiki Revisi
                        </button>
                      )}

                      {(sub.status === 'WaitingApproval' || sub.status === 'Approved') && (
                        <button
                          onClick={() => handleOpenDetail(sub.id)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3 py-1.5 rounded-lg text-xs inline-flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" /> Detail
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`Lembar Inspeksi #${selectedSubmission?.id}: ${selectedSubmission?.form?.namaForm || ''}`}
        maxWidth="max-w-3xl"
      >
        {selectedSubmission && (
          <div className="space-y-6 text-xs text-slate-700">
            {/* Metadata bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Status Dokumen</span>
                <div className="mt-1">
                  <StatusBadge status={selectedSubmission.status} />
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pekerja Peninjau</span>
                <span className="font-bold text-slate-800 flex items-center gap-1 mt-1">
                  <UserCheck className="w-3.5 h-3.5 text-pertamina-blue" />
                  {selectedSubmission.pekerja?.namaLengkap || 'Menunggu Penugasan'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Waktu Pengisian</span>
                <span className="font-bold text-slate-800 flex items-center gap-1 mt-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  {new Date(selectedSubmission.tanggalPengisian).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">No. Register</span>
                <span className="font-mono font-bold text-pertamina-blue mt-1 block">#RU6-{String(selectedSubmission.id).padStart(4, '0')}</span>
              </div>
            </div>

            {/* Checklist responses */}
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b pb-2">
                <h4 className="font-bold text-slate-800 text-sm">Hasil Pemeriksaan Lapangan</h4>
                <span className="text-xs text-slate-500 font-semibold">{selectedSubmission.responses?.length || 0} Item Diperiksa</span>
              </div>
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {selectedSubmission.responses?.map((resp, idx) => (
                  <div key={resp.id} className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors flex flex-col gap-1.5 shadow-xs">
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-semibold text-slate-800 leading-snug">
                        {idx + 1}. {resp.checklistItem?.pertanyaan || `Item #${resp.checklistItemId}`}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 inline-flex items-center gap-1 ${
                          resp.hasil === 'Baik'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                            : resp.hasil === 'Tidak Baik'
                            ? 'bg-red-50 text-red-800 border border-red-300'
                            : 'bg-slate-100 text-slate-700 border border-slate-300'
                        }`}
                      >
                        {resp.hasil === 'Baik' ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : resp.hasil === 'Tidak Baik' ? <XCircle className="w-3 h-3 text-red-600" /> : null}
                        {resp.hasil}
                      </span>
                    </div>
                    {resp.catatan && (
                      <p className="text-slate-500 text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-100 italic">
                        Catatan Temuan: {resp.catatan}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Technician Notes */}
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-800 block mb-1">Catatan Teknisi Pengisi</span>
              <p className="text-slate-600 leading-relaxed">{selectedSubmission.catatanTeknisi || 'Tidak ada catatan tambahan.'}</p>
            </div>

            {/* Worker Note if any */}
            {selectedSubmission.catatanPekerja && (
              <div className="p-3.5 bg-pertamina-blue/5 rounded-xl border border-pertamina-blue/20">
                <span className="font-bold text-pertamina-blue block mb-1">Catatan Evaluasi Pekerja</span>
                <p className="text-slate-700 leading-relaxed">{selectedSubmission.catatanPekerja}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
