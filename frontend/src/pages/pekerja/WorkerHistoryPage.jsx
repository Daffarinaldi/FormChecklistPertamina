import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { Eye, Wrench, Calendar, FileCheck, Search, CheckCircle2, XCircle, ShieldCheck, Printer } from 'lucide-react';
import { printChecklistDocument } from '../../utils/printChecklist';

export default function WorkerHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await api.getSubmissions('Approved');
      setHistory(data);
    } catch (err) {
      alert('Gagal memuat riwayat persetujuan Pekerja');
    } finally {
      setLoading(false);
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

  const filteredHistory = history.filter((item) => {
    return (
      item.form?.namaForm?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.teknisi?.namaLengkap?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toString().includes(searchTerm)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-pertamina-blue" />
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Arsip Verifikasi Lapangan</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar lembar checklist kegiatan yang telah selesai diperiksa, divalidasi, dan disetujui (Approved).
          </p>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari form, teknisi, no. ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:outline-none focus:border-pertamina-blue shadow-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400 font-medium">Memuat arsip persetujuan...</div>
      ) : filteredHistory.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500 text-sm shadow-sm">
          {searchTerm ? 'Tidak ada arsip yang cocok dengan pencarian.' : 'Belum ada riwayat persetujuan kegiatan.'}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 border-t-2 border-t-pertamina-blue overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">No. Registrasi</th>
                  <th className="py-3 px-4">Nama Dokumen Checklist</th>
                  <th className="py-3 px-4">Teknisi Pengisi</th>
                  <th className="py-3 px-4">Tanggal Disetujui</th>
                  <th className="py-3 px-4">Catatan Verifikasi</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-pertamina-blue">
                      #RU6-{String(item.id).padStart(4, '0')}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-pertamina-green shrink-0" />
                        <span>{item.form?.namaForm || '-'}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5 text-slate-500" />
                        <span>{item.teknisi?.namaLengkap || '-'}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {item.reviewedAt
                        ? new Date(item.reviewedAt).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '-'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-xs truncate">
                      {item.catatanPekerja || <span className="italic text-slate-400">Persetujuan standar tanpa deviasi</span>}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => printChecklistDocument(item)}
                          className="bg-pertamina-red hover:bg-pertamina-red-hover text-white p-2 rounded-xl text-xs inline-flex items-center justify-center transition-all shadow-sm"
                          title="Cetak / Unduh Berita Acara PDF"
                          aria-label="Cetak / Unduh Berita Acara PDF"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenDetail(item.id)}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-3 py-1.5 rounded-xl text-xs inline-flex items-center gap-1 transition-colors shadow-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Detail */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`Arsip Lembar Inspeksi #${selectedSubmission?.id}: ${selectedSubmission?.form?.namaForm || ''}`}
        maxWidth="max-w-3xl"
      >
        {selectedSubmission && (
          <div className="space-y-6 text-xs text-slate-700">
            <div className="flex justify-end">
              <button
                onClick={() => printChecklistDocument(selectedSubmission)}
                className="bg-pertamina-red hover:bg-pertamina-red-hover text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all"
              >
                <Printer className="w-4 h-4" /> Cetak / Unduh Dokumen Resmi PDF
              </button>
            </div>

            {/* Metadata */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Status Dokumen</span>
                <div className="mt-1">
                  <StatusBadge status={selectedSubmission.status} />
                </div>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Teknisi Pengisi</span>
                <span className="font-bold text-slate-800 flex items-center gap-1 mt-1">
                  <Wrench className="w-3.5 h-3.5 text-pertamina-blue" />
                  {selectedSubmission.teknisi?.namaLengkap}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Waktu Persetujuan</span>
                <span className="font-bold text-slate-800 flex items-center gap-1 mt-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  {selectedSubmission.reviewedAt
                    ? new Date(selectedSubmission.reviewedAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '-'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">No. Register</span>
                <span className="font-mono font-bold text-pertamina-blue mt-1 block">#RU6-{String(selectedSubmission.id).padStart(4, '0')}</span>
              </div>
            </div>

            {/* Responses List */}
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

            {/* Worker Note */}
            <div className="p-3.5 bg-emerald-50/70 rounded-xl border border-emerald-200">
              <span className="font-bold text-emerald-900 block mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Catatan Persetujuan Pekerja
              </span>
              <p className="text-slate-700 leading-relaxed">{selectedSubmission.catatanPekerja || 'Semua parameter memenuhi batas kelayakan operasi. Disetujui.'}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
