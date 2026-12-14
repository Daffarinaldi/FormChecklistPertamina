import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../context/ConfirmDialogContext';
import StatusBadge from '../../components/StatusBadge';
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  Wrench,
  Calendar,
  AlertTriangle,
  ClipboardCheck,
  Building2,
  CheckCircle,
  XCircle,
  FileText,
  UserCheck,
  Printer
} from 'lucide-react';
import { printChecklistDocument } from '../../utils/printChecklist';

export default function ReviewSubmissionPage({ submissionId, onBack, onSuccess }) {
  const { user } = useAuth();
  const confirm = useConfirm();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);

  const [catatanPekerja, setCatatanPekerja] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadSubmission();
  }, [submissionId]);

  const loadSubmission = async () => {
    setLoading(true);
    try {
      const data = await api.getSubmissionById(submissionId);
      setSubmission(data);
    } catch (err) {
      alert('Gagal memuat detail submission');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!submission) return;
    const confirmed = await confirm({
      title: 'Setujui checklist?',
      message: 'Apakah Anda yakin ingin menyetujui dan mengesahkan checklist ini?',
      confirmLabel: 'Ya, setujui',
      variant: 'primary',
    });
    if (!confirmed) return;

    setSubmitting(true);
    try {
      await api.approveSubmission(submission.id, {
        pekerjaId: user?.id || 1,
        catatanPekerja,
      });
      alert('Checklist berhasil DISETUJUI dan resmi masuk ke Arsip Riwayat RU VI!');
      onSuccess();
    } catch (err) {
      alert(err.message || 'Gagal menyetujui submission');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevision = async () => {
    if (!submission) return;

    if (!catatanPekerja.trim()) {
      return alert('Catatan Pekerja WAJIB diisi untuk memberikan instruksi revisi kepada Teknisi!');
    }

    const confirmed = await confirm({
      title: 'Kirim checklist untuk revisi?',
      message: 'Apakah Anda yakin ingin mengembalikan checklist ini kepada Teknisi untuk diperbaiki?',
      confirmLabel: 'Ya, minta revisi',
      variant: 'warning',
    });
    if (!confirmed) return;

    setSubmitting(true);
    try {
      await api.requestRevision(submission.id, {
        pekerjaId: user?.id || 1,
        catatanPekerja,
      });
      alert('Permintaan revisi berhasil dikirimkan kembali ke Teknisi.');
      onSuccess();
    } catch (err) {
      alert(err.message || 'Gagal meminta revisi');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="w-12 h-12 border-4 border-pertamina-yellow border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm font-bold text-slate-600">Memuat Lembar Evaluasi & Verifikasi Checklist...</p>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 shadow-sm max-w-lg mx-auto">
        <p className="text-pertamina-red font-bold text-sm">Data Checklist Tidak Ditemukan</p>
        <button onClick={onBack} className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold">
          Kembali
        </button>
      </div>
    );
  }

  // Calculate stats from responses
  const totalResponses = submission.responses?.length || 0;
  const countBaik = submission.responses?.filter((r) => r.hasil === 'Baik').length || 0;
  const countTidakBaik = submission.responses?.filter((r) => r.hasil === 'Tidak Baik').length || 0;
  const countOthers = totalResponses - countBaik - countTidakBaik;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 font-bold text-xs transition-all shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => printChecklistDocument(submission)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-pertamina-red hover:bg-pertamina-red-hover text-white font-bold text-xs transition-all shadow-sm"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Cetak / PDF Dokumen</span>
          </button>
          <div className="h-5 w-px bg-slate-200"></div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Status:</span>
          <StatusBadge status={submission.status} />
        </div>
      </div>

      {/* Official Field Inspection Dossier */}
      <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
        {/* Tricolor Ribbon */}
        <div className="h-1.5 w-full grid grid-cols-4">
          <div className="bg-pertamina-red h-full"></div>
          <div className="bg-pertamina-yellow h-full"></div>
          <div className="bg-pertamina-green h-full"></div>
          <div className="bg-pertamina-blue h-full"></div>
        </div>

        {/* Dossier Header */}
        <div className="p-6 bg-gradient-to-b from-slate-50 to-white border-b border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-slate-900 text-pertamina-yellow">
                  BERITA ACARA VERIFIKASI LAPANGAN
                </span>
                <span className="text-[11px] font-bold text-slate-400">
                  ID SUBMISSION: #{submission.id}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {submission.form?.namaForm}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {submission.form?.deskripsi || 'Formulir inspeksi teknis lapangan Kilang Pertamina Balongan RU VI.'}
              </p>
            </div>

            {/* Quick Result Summary Badges */}
            <div className="flex items-center gap-2 shrink-0">
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center min-w-[75px]">
                <span className="text-[10px] font-bold text-emerald-700 uppercase block">Normal</span>
                <span className="text-xl font-black text-emerald-700">{countBaik}</span>
              </div>
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-center min-w-[75px]">
                <span className="text-[10px] font-bold text-pertamina-red uppercase block">Deviasi</span>
                <span className="text-xl font-black text-pertamina-red">{countTidakBaik}</span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center min-w-[75px]">
                <span className="text-[10px] font-bold text-slate-600 uppercase block">Lainnya</span>
                <span className="text-xl font-black text-slate-700">{countOthers}</span>
              </div>
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-200 text-xs">
            <div className="bg-white p-2.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Teknisi Pengisi</span>
              <span className="font-extrabold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <Wrench className="w-3.5 h-3.5 text-blue-600" />
                {submission.teknisi?.namaLengkap}
              </span>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tanggal Pengisian</span>
              <span className="font-extrabold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-pertamina-red" />
                {new Date(submission.tanggalPengisian).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pekerja Penilai</span>
              <span className="font-extrabold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <UserCheck className="w-3.5 h-3.5 text-pertamina-yellow-dark" />
                {user?.namaLengkap || 'Pekerja'}
              </span>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Lokasi Unit</span>
              <span className="font-extrabold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <Building2 className="w-3.5 h-3.5 text-slate-600" />
                Balongan RU VI
              </span>
            </div>
          </div>
        </div>

        {/* Responses Inspection List */}
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h3 className="font-black text-slate-900 text-sm tracking-tight flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-pertamina-blue" />
              RINCIAN HASIL PEMERIKSAAN TEKNISI
            </h3>
            <span className="text-xs text-slate-500 font-medium">
              Total: {totalResponses} Parameter
            </span>
          </div>

          <div className="space-y-3">
            {submission.responses?.map((resp, idx) => {
              const isAbnormal = resp.hasil === 'Tidak Baik';
              const isGood = resp.hasil === 'Baik';

              return (
                <div
                  key={resp.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isAbnormal
                      ? 'border-pertamina-red/40 bg-red-50/30'
                      : isGood
                      ? 'border-slate-200 bg-white'
                      : 'border-slate-200 bg-slate-50/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-lg bg-slate-900 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="font-bold text-slate-900 text-sm leading-snug">
                          {resp.checklistItem?.pertanyaan || `Parameter Uji #${resp.checklistItemId}`}
                        </p>
                        {resp.checklistItem?.tipeItem && (
                          <span className="inline-block mt-1 text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                            {resp.checklistItem.tipeItem}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Result Badge */}
                    <div className="shrink-0">
                      {isGood ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-pertamina-green text-white shadow-sm">
                          <CheckCircle className="w-3.5 h-3.5" /> BAIK
                        </span>
                      ) : isAbnormal ? (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-pertamina-red text-white shadow-sm animate-pulse-once">
                          <XCircle className="w-3.5 h-3.5" /> TIDAK BAIK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-slate-800 text-white shadow-sm">
                          {resp.hasil}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Remark from field */}
                  {resp.catatan && (
                    <div className="mt-3 text-xs bg-white p-2.5 rounded-xl border border-slate-200 text-slate-700 flex items-start gap-2">
                      <FileText className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                      <span><strong>Catatan Teknisi:</strong> {resp.catatan}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Technician General Assessment Note */}
          <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-1.5">
            <span className="text-xs font-black text-pertamina-blue uppercase tracking-wider block">
              Catatan Keseluruhan dari Teknisi Lapangan:
            </span>
            <p className="text-xs text-slate-800 font-medium leading-relaxed">
              {submission.catatanTeknisi || 'Tidak ada catatan umum yang dilampirkan oleh teknisi.'}
            </p>
          </div>

          {/* Worker Review Assessment Input */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-900">
                Catatan Evaluasi Pekerja (Penyetuju)
              </label>
              <span className="text-[11px] text-pertamina-red font-bold">
                * Wajib diisi jika mengembalikan untuk Revisi
              </span>
            </div>
            <textarea
              rows={3}
              value={catatanPekerja}
              onChange={(e) => setCatatanPekerja(e.target.value)}
              placeholder="Tuliskan alasan / rincian butir yang harus diperbaiki jika meminta revisi, atau instruksi persetujuan..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-pertamina-blue focus:bg-white transition-colors"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Kembali
            </button>

            <div className="w-full sm:w-auto flex items-center gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={handleRevision}
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl border border-pertamina-red/30 bg-red-50 hover:bg-red-100 text-pertamina-red text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Minta Revisi ke Teknisi</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={handleApprove}
                className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-pertamina-green hover:bg-pertamina-green-dark text-white text-xs font-black shadow-lg shadow-pertamina-green/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
              >
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Setujui & Sahkan Checklist</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
