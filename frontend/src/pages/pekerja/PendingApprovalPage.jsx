import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import StatusBadge from '../../components/StatusBadge';
import { Eye, Wrench, FileCheck, Search, Printer } from 'lucide-react';
import { printChecklistDocument } from '../../utils/printChecklist';

export default function PendingApprovalPage({ onReviewSubmission }) {
  const [pendingList, setPendingList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadPending();
  }, []);

  const loadPending = async () => {
    setLoading(true);
    try {
      const data = await api.getWorkerPendingSubmissions();
      setPendingList(data);
    } catch (err) {
      alert('Gagal memuat daftar checklist menunggu persetujuan');
    } finally {
      setLoading(false);
    }
  };

  const filteredPending = pendingList.filter((item) => {
    return (
      item.form?.namaForm?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.teknisi?.namaLengkap?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toString().includes(searchTerm)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 border-l-4 border-l-pertamina-blue shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-pertamina-red text-white">
              RU VI BALONGAN
            </span>
            <span className="text-xs text-pertamina-blue font-bold uppercase tracking-wider">
              Pekerja Evaluator RU VI
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-slate-900">Antrean Checklist Menunggu Verifikasi</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            Verifikasi dan tinjau hasil uji lapangan yang telah diunggah oleh Teknisi sebelum dokumen resmi disetujui.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari form atau teknisi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 text-slate-800 placeholder-slate-400 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-pertamina-blue"
          />
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400 font-medium">Memuat antrean checklist...</div>
      ) : filteredPending.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500 text-sm shadow-sm">
          {searchTerm ? 'Tidak ada antrean yang cocok dengan pencarian.' : 'Semua checklist telah diperiksa. Tidak ada antrean tertunda.'}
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
                  <th className="py-3 px-4">Waktu Pengiriman</th>
                  <th className="py-3 px-4">Catatan Teknisi</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Aksi Evaluasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPending.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-pertamina-blue">
                      #RU6-{String(item.id).padStart(4, '0')}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2">
                        <FileCheck className="w-4 h-4 text-pertamina-blue shrink-0" />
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
                      {new Date(item.submittedAt || item.tanggalPengisian).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate">
                      {item.catatanTeknisi || <span className="italic text-slate-400">Tidak ada catatan</span>}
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
                          className="bg-pertamina-blue hover:bg-pertamina-blue-dark text-white font-bold px-3.5 py-1.5 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-sm hover:shadow transition-all"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Tinjau & Verifikasi</span>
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
    </div>
  );
}
