import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import { Eye, FileText, Calendar, UserCheck, Wrench, Download, Printer, Search, Building2, CheckCircle2 } from 'lucide-react';

export default function AdminHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [searchKeyword, setSearchKeyword] = useState('');

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await api.getAdminHistory();
      setHistory(data);
    } catch (err) {
      alert('Gagal memuat riwayat checklist Admin');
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
      alert('Gagal mengambil detail submission');
    }
  };

  const handleExportPDF = (submission) => {
    if (!submission) return;

    const printWindow = window.open('', '_blank');
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Laporan Form Checklist - Pertamina Balongan RU VI #${submission.id}</title>
        <style>
          @page { size: A4 portrait; margin: 15mm 15mm 15mm 15mm; }
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #0f172a; margin: 0; padding: 10px; font-size: 11pt; }
          .ribbon { height: 4px; width: 100%; display: flex; margin-bottom: 15px; }
          .ribbon div { flex: 1; height: 100%; }
          .rib-red { background-color: #ED1B2D; }
          .rib-blue { background-color: #002C6C; }
          .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #002C6C; padding-bottom: 12px; margin-bottom: 18px; }
          .corp-title { font-size: 18pt; font-weight: 900; color: #002C6C; letter-spacing: 0.5px; margin: 0; }
          .corp-sub { font-size: 8.5pt; color: #ED1B2D; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; margin-top: 2px; }
          .corp-unit { font-size: 8pt; color: #64748b; font-weight: 600; }
          .doc-badge { text-align: right; }
          .doc-badge .title { font-size: 12pt; font-weight: 800; color: #002C6C; }
          .doc-badge .num { font-size: 9pt; color: #475569; font-mono; font-weight: bold; }
          .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 18px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 4px; }
          .meta-table td { padding: 6px 10px; font-size: 9.5pt; border: 1px solid #e2e8f0; }
          .meta-label { font-weight: bold; color: #334155; width: 22%; background: #f1f5f9; }
          .section-title { font-size: 10.5pt; font-weight: 800; color: #002C6C; margin: 14px 0 6px 0; text-transform: uppercase; letter-spacing: 0.5px; border-left: 3px solid #ED1B2D; padding-left: 8px; }
          .item-table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
          .item-table th { background: #002C6C; color: white; padding: 7px 10px; font-size: 9pt; text-align: left; text-transform: uppercase; }
          .item-table td { padding: 7px 10px; font-size: 9pt; border-bottom: 1px solid #e2e8f0; }
          .item-table tr:nth-child(even) { background-color: #f8fafc; }
          .badge { display: inline-block; padding: 2px 7px; border-radius: 3px; font-size: 8.5pt; font-weight: 800; text-align: center; }
          .badge-baik { background: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; }
          .badge-tidak { background: #fee2e2; color: #b91c1c; border: 1px solid #fecaca; }
          .badge-other { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
          .notes-container { display: flex; gap: 12px; margin-bottom: 20px; }
          .notes-box { flex: 1; border: 1px solid #cbd5e1; padding: 8px 12px; border-radius: 4px; font-size: 9pt; background: #fafafa; }
          .sig-container { display: flex; justify-content: space-between; margin-top: 30px; }
          .sig-card { width: 45%; text-align: center; font-size: 9pt; border: 1px solid #e2e8f0; padding: 12px; border-radius: 6px; background: #fff; }
          .sig-card .role { font-weight: bold; color: #002C6C; margin-bottom: 45px; text-transform: uppercase; font-size: 8.5pt; }
          .sig-card .name { font-weight: 800; font-size: 9.5pt; border-bottom: 1px solid #334155; display: inline-block; min-width: 160px; padding-bottom: 2px; }
          .sig-card .unit { font-size: 8pt; color: #64748b; margin-top: 3px; }
          .footer-note { margin-top: 25px; font-size: 7.5pt; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 8px; }
          .no-print { margin-bottom: 15px; }
          @media print {
            .no-print { display: none; }
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        <div class="no-print">
          <button onclick="window.print()" style="background:#ED1B2D; color:white; border:none; padding:8px 18px; border-radius:6px; font-weight:bold; cursor:pointer; font-size:12px; box-shadow:0 2px 4px rgba(0,0,0,0.15);">
             Cetak / Unduh Dokumen PDF
          </button>
        </div>

        <div class="ribbon">
          <div class="rib-red"></div>
          <div class="rib-yellow"></div>
          <div class="rib-green"></div>
          <div class="rib-blue"></div>
        </div>

        <div class="header">
          <div>
            <h1 class="corp-title">PERTAMINA</h1>
            <div class="corp-sub">PT KILANG PERTAMINA INTERNASIONAL</div>
            <div class="corp-unit">REFINERY UNIT VI BALONGAN - JAWA BARAT</div>
          </div>
          <div class="doc-badge">
            <div class="title">BERITA ACARA INSPEKSI CHECKLIST</div>
            <div class="num">No. Dok: PERT/RU6/CHK/${submission.id.toString().padStart(5, '0')}</div>
          </div>
        </div>

        <table class="meta-table">
          <tr>
            <td class="meta-label">Nama Form Checklist</td>
            <td style="font-weight:bold; color:#002C6C;">${submission.form?.namaForm || '-'}</td>
            <td class="meta-label">Status Verifikasi</td>
            <td style="font-weight:bold; color:#00A859;">${submission.status} (Disetujui)</td>
          </tr>
          <tr>
            <td class="meta-label">Teknisi Pelaksana</td>
            <td>${submission.teknisi?.namaLengkap || '-'}</td>
            <td class="meta-label">Pekerja Penilai</td>
            <td>${submission.pekerja?.namaLengkap || '-'}</td>
          </tr>
          <tr>
            <td class="meta-label">Tanggal Pengisian</td>
            <td>${new Date(submission.tanggalPengisian).toLocaleString('id-ID')}</td>
            <td class="meta-label">Tanggal Pengesahan</td>
            <td>${submission.reviewedAt ? new Date(submission.reviewedAt).toLocaleString('id-ID') : '-'}</td>
          </tr>
        </table>

        <div class="section-title">A. HASIL PEMERIKSAAN PARAMETER LAPANGAN</div>
        <table class="item-table">
          <thead>
            <tr>
              <th style="width:5%; text-align:center;">No</th>
              <th style="width:50%;">Parameter / Butir Uji</th>
              <th style="width:20%; text-align:center;">Hasil Uji</th>
              <th style="width:25%;">Keterangan / Temuan</th>
            </tr>
          </thead>
          <tbody>
            ${submission.responses?.map((r, i) => `
              <tr>
                <td style="text-align:center; font-weight:bold;">${i + 1}</td>
                <td style="font-weight:600;">${r.checklistItem?.pertanyaan || `Parameter #${r.checklistItemId}`}</td>
                <td style="text-align:center;">
                  <span class="badge ${r.hasil === 'Baik' ? 'badge-baik' : r.hasil === 'Tidak Baik' ? 'badge-tidak' : 'badge-other'}">
                    ${r.hasil}
                  </span>
                </td>
                <td style="color:#475569;">${r.catatan || '-'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="section-title">B. EVALUASI & CATATAN PELAKSANAAN</div>
        <div class="notes-container">
          <div class="notes-box">
            <strong>Catatan Teknisi Lapangan:</strong><br>
            <span style="color:#334155;">${submission.catatanTeknisi || 'Tidak ada catatan khusus.'}</span>
          </div>
          <div class="notes-box">
            <strong>Catatan Pengesahan Pekerja:</strong><br>
            <span style="color:#334155;">${submission.catatanPekerja || 'Disetujui tanpa catatan revisi.'}</span>
          </div>
        </div>

        <div class="sig-container">
          <div class="sig-card">
            <div class="role">Pelaksana Pemeriksaan (Teknisi)</div>
            <div class="name">${submission.teknisi?.namaLengkap || 'Teknisi'}</div>
            <div class="unit">Refinery Unit VI Balongan</div>
          </div>
          <div class="sig-card">
            <div class="role">Pemeriksa & Penyetuju (Pekerja)</div>
            <div class="name">${submission.pekerja?.namaLengkap || 'Pekerja Penyetuju'}</div>
            <div class="unit">Refinery Unit VI Balongan</div>
          </div>
        </div>

        <div class="footer-note">
          Dokumen ini merupakan arsip resmi inspeksi teknis lapangan PT Kilang Pertamina Internasional RU VI Balongan.
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  const filteredHistory = history.filter((item) => {
    const query = searchKeyword.toLowerCase();
    const formName = (item.form?.namaForm || '').toLowerCase();
    const teknisi = (item.teknisi?.namaLengkap || '').toLowerCase();
    const pekerja = (item.pekerja?.namaLengkap || '').toLowerCase();
    return formName.includes(query) || teknisi.includes(query) || pekerja.includes(query);
  });

  return (
    <div className="space-y-6">
      {/* Header banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-pertamina-red text-white">
              RU VI BALONGAN
            </span>
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">
              Arsip Digital
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Arsip Riwayat Form Checklist</h2>
          <p className="text-xs text-slate-500">
            Daftar resmi formulir checklist yang telah diverifikasi dan disahkan oleh Pekerja Penilai
          </p>
        </div>

        {/* Search bar */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="Cari form / teknisi / pekerja..."
            className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:border-pertamina-red shadow-sm"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <div className="w-10 h-10 border-4 border-pertamina-red border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-bold text-slate-600">Memuat arsip riwayat checklist...</p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-slate-200 text-slate-500 text-sm shadow-sm">
          Tidak ada data riwayat checklist yang sesuai dengan pencarian.
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 border-t-2 border-t-pertamina-blue overflow-hidden">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Nama Form Kegiatan</th>
                <th className="py-3.5 px-4 text-center">Teknisi Pelaksana</th>
                <th className="py-3.5 px-4">Pekerja Penilai</th>
                <th className="py-3.5 px-4">Tgl Pengisian</th>
                <th className="py-3.5 px-4">Tgl Pengesahan</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Aksi Laporan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredHistory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-slate-900">{item.form?.namaForm || '-'}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-800 text-center">
                    <div className="flex items-center justify-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-blue-600" />
                      <span>{item.teknisi?.namaLengkap || '-'}</span>
                    </div>
                  </td>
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
                  <td className="py-3.5 px-4 text-center">
                    <StatusBadge status={item.status} compact />
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-1.5">
                    <button
                      onClick={() => handleExportPDF(item)}
                      className="bg-pertamina-red hover:bg-pertamina-red-hover text-white p-2 rounded-lg inline-flex items-center justify-center shadow-sm transition-all"
                      title="Export Dokumen Resmi PDF"
                      aria-label="Export Dokumen Resmi PDF"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleOpenDetail(item.id)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-2 rounded-lg inline-flex items-center justify-center transition-colors border border-slate-200"
                      title="Lihat Detail"
                      aria-label="Lihat Detail"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Detail Submission */}
      <Modal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        title={`Arsip Lembar Checklist #${selectedSubmission?.id}: ${selectedSubmission?.form?.namaForm || ''}`}
        maxWidth="max-w-3xl"
      >
        {selectedSubmission && (
          <div className="space-y-6 text-xs text-slate-700">
            <div className="flex justify-end">
              <button
                onClick={() => handleExportPDF(selectedSubmission)}
                className="bg-pertamina-red hover:bg-pertamina-red-hover text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1.5 shadow-md transition-all"
              >
                <Printer className="w-4 h-4" /> Cetak / Unduh Dokumen Resmi PDF
              </button>
            </div>

            {/* Header metadata grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Teknisi Pelaksana</span>
                <span className="font-extrabold text-slate-900 flex items-center gap-1.5 mt-0.5">
                  <Wrench className="w-3.5 h-3.5 text-blue-600" />
                  {selectedSubmission.teknisi?.namaLengkap}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Pekerja Penilai</span>
                <span className="font-extrabold text-slate-900 flex items-center gap-1.5 mt-0.5">
                  <UserCheck className="w-3.5 h-3.5 text-pertamina-yellow-dark" />
                  {selectedSubmission.pekerja?.namaLengkap || '-'}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Tanggal Pelaksanaan</span>
                <span className="font-extrabold text-slate-900 flex items-center gap-1.5 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-pertamina-red" />
                  {new Date(selectedSubmission.tanggalPengisian).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Status Dokumen</span>
                <div className="mt-0.5">
                  <StatusBadge status={selectedSubmission.status} />
                </div>
              </div>
            </div>

            {/* Questions and Responses */}
            <div className="space-y-3">
              <h4 className="font-black text-slate-900 text-sm border-b border-slate-200 pb-2">
                Rincian Parameter Checklist Lapangan
              </h4>
              <div className="space-y-2">
                {selectedSubmission.responses?.map((resp, idx) => (
                  <div key={resp.id} className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">
                        {idx + 1}. {resp.checklistItem?.pertanyaan || `Parameter #${resp.checklistItemId}`}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-black ${
                          resp.hasil === 'Baik'
                            ? 'bg-pertamina-green text-white shadow-sm'
                            : resp.hasil === 'Tidak Baik'
                            ? 'bg-pertamina-red text-white shadow-sm'
                            : 'bg-slate-800 text-white shadow-sm'
                        }`}
                      >
                        {resp.hasil}
                      </span>
                    </div>
                    {resp.catatan && (
                      <p className="text-slate-600 text-xs italic bg-slate-50 p-2 rounded-lg border border-slate-200 mt-1">
                        Catatan temuan: {resp.catatan}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* General Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 bg-blue-50/60 rounded-xl border border-blue-200">
                <span className="font-black text-pertamina-blue uppercase text-[11px] block mb-1">Catatan Teknisi</span>
                <p className="text-slate-800 text-xs leading-relaxed">{selectedSubmission.catatanTeknisi || '-'}</p>
              </div>
              <div className="p-3.5 bg-amber-50/60 rounded-xl border border-amber-200">
                <span className="font-black text-amber-900 uppercase text-[11px] block mb-1">Catatan Pengesahan Pekerja</span>
                <p className="text-slate-800 text-xs leading-relaxed">{selectedSubmission.catatanPekerja || '-'}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
