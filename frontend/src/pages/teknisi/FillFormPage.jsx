import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { formatFormCode } from '../../utils/formCode';
import {
  ArrowLeft,
  Send,
  Save,
  AlertTriangle,
  CheckSquare,
  Square,
  ClipboardList,
  CheckCircle2,
  XCircle,
  MinusCircle,
  Calendar,
  Wrench,
  Building2,
  Clock
} from 'lucide-react';

export default function FillFormPage({ formId, submissionId, onBack, onSuccess }) {
  const { user } = useAuth();
  const [form, setForm] = useState(null);
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  // Form State: { itemId: { hasil: '', catatan: '' } }
  const [responses, setResponses] = useState({});
  const [catatanTeknisi, setCatatanTeknisi] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadFormAndSubmission();
  }, [formId, submissionId, user]);

  const loadFormAndSubmission = async () => {
    setLoading(true);
    setAccessDenied(false);
    try {
      // Check permission if user is technician and has restriction
      const allowedString = user?.allowedFormIds || user?.AllowedFormIds;
      const userRole = user?.Role || user?.role;
      if (userRole === 'Teknisi' && allowedString) {
        const allowedIds = allowedString.split(/[,;\s]+/).map(Number).filter(Boolean);
        const currentTargetId = Number(formId);
        if (currentTargetId && !allowedIds.includes(currentTargetId)) {
          setAccessDenied(true);
          setLoading(false);
          return;
        }
      }
      if (submissionId) {
        // Editing existing draft or revision
        const subData = await api.getSubmissionById(submissionId);
        setSubmission(subData);
        setCatatanTeknisi(subData.catatanTeknisi || '');

        const targetFormId = subData.formId;
        const formData = await api.getFormById(targetFormId);
        setForm(formData);

        // Prepopulate responses
        const respMap = {};
        subData.responses?.forEach((r) => {
          respMap[r.checklistItemId] = {
            hasil: r.hasil,
            catatan: r.catatan || '',
          };
        });
        setResponses(respMap);
      } else if (formId) {
        // Filling new form
        const formData = await api.getFormById(formId);
        setForm(formData);

        // Initialize default responses for each item
        const respMap = {};
        formData.items?.forEach((item) => {
          let defaultVal = '';
          if (item.tipeItem === 'Option' || !item.tipeItem) {
            defaultVal = 'Baik';
          }
          respMap[item.id] = { hasil: defaultVal, catatan: '' };
        });
        setResponses(respMap);
      }
    } catch (err) {
      alert('Gagal memuat form checklist');
    } finally {
      setLoading(false);
    }
  };

  const handleHasilChange = (itemId, hasilValue) => {
    setResponses((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        hasil: hasilValue,
      },
    }));
  };

  const handleToggleMultiSelect = (itemId, optionValue) => {
    const currentHasil = responses[itemId]?.hasil || '';
    let selectedList = currentHasil ? currentHasil.split(',').map((s) => s.trim()).filter(Boolean) : [];

    if (selectedList.includes(optionValue)) {
      selectedList = selectedList.filter((val) => val !== optionValue);
    } else {
      selectedList.push(optionValue);
    }

    handleHasilChange(itemId, selectedList.join(', '));
  };

  const handleCatatanChange = (itemId, catatanValue) => {
    setResponses((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        catatan: catatanValue,
      },
    }));
  };

  const handleSave = async (submitImmediately) => {
    if (!form) return;
    setSubmitting(true);

    const responseList = Object.keys(responses).map((itemId) => ({
      checklistItemId: parseInt(itemId, 10),
      hasil: responses[itemId].hasil || 'Baik',
      catatan: responses[itemId].catatan || '',
    }));

    try {
      if (submissionId) {
        // Update existing submission
        await api.updateSubmission(submissionId, {
          catatanTeknisi,
          submitImmediately,
          responses: responseList,
        });
      } else {
        // Create new submission
        await api.createSubmission({
          formId: form.id,
          teknisiId: user?.id || 1,
          catatanTeknisi,
          submitImmediately,
          responses: responseList,
        });
      }

      alert(
        submitImmediately
          ? 'Checklist berhasil dikirim dan menunggu persetujuan Pekerja!'
          : 'Checklist berhasil disimpan sebagai Draft Lapangan.'
      );
      onSuccess();
    } catch (err) {
      alert(err.message || 'Gagal menyimpan checklist');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="w-12 h-12 border-4 border-pertamina-red border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm font-bold text-slate-600">Memuat Lembar Checklist Lapangan...</p>
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-red-200 shadow-sm max-w-lg mx-auto space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-100 text-pertamina-red flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-black text-slate-900">Akses Formulir Dibatasi</h3>
          <p className="text-xs text-slate-500 mt-1">
            Akun Anda tidak memiliki izin akses untuk membuka atau mengisi formulir checklist ini. Hak akses formulir telah dibatasi oleh Administrator Kilang RU VI.
          </p>
        </div>
        <button
          onClick={onBack}
          className="px-5 py-2.5 bg-pertamina-blue hover:bg-pertamina-blue-dark text-white rounded-xl text-xs font-bold transition-all shadow-sm"
        >
          Kembali ke Daftar Form Tersedia
        </button>
      </div>
    );
  }

  if (!form) {
    return (
      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 shadow-sm max-w-lg mx-auto">
        <p className="text-pertamina-red font-bold text-sm">Form Checklist Tidak Ditemukan</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
        >
          Kembali
        </button>
      </div>
    );
  }

  // Calculate completion progress
  const totalItems = form.items?.length || 0;
  const filledItems = Object.values(responses).filter((r) => r.hasil && r.hasil.toString().trim() !== '').length;
  const progressPercent = totalItems > 0 ? Math.round((filledItems / totalItems) * 100) : 0;

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Top Header Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 font-bold text-xs transition-all shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Menu</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Status Lembar:</span>
          {submission?.status === 'Revision' ? (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-pertamina-red/10 text-pertamina-red border border-pertamina-red/30 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Revisi Diperlukan
            </span>
          ) : submissionId ? (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-200 text-slate-700 border border-slate-300">
              Draft Lapangan
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
              Pengisian Baru
            </span>
          )}
        </div>
      </div>

      {/* Revision Banner if applicable */}
      {submission && submission.status === 'Revision' && (
        <div className="p-4 sm:p-5 rounded-2xl bg-pertamina-red/5 border-2 border-pertamina-red/30 space-y-2 shadow-sm animate-pulse-once">
          <div className="flex items-center gap-2 text-pertamina-red font-extrabold text-sm">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span>Catatan Revisi dari Pekerja ({submission.pekerja?.namaLengkap || 'Pekerja Penyetuju'})</span>
          </div>
          <p className="text-xs text-slate-800 bg-white p-3.5 rounded-xl border border-pertamina-red/20 font-medium leading-relaxed">
            "{submission.catatanPekerja || 'Mohon periksa kembali hasil inspeksi dan lengkapi data yang kurang.'}"
          </p>
        </div>
      )}

      {/* Official Field Checklist Dossier Header */}
      <div className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
        {/* Tricolor Ribbon */}
        <div className="h-1.5 w-full grid grid-cols-4">
          <div className="bg-pertamina-red h-full"></div>
          <div className="bg-pertamina-yellow h-full"></div>
          <div className="bg-pertamina-green h-full"></div>
          <div className="bg-pertamina-blue h-full"></div>
        </div>

        {/* Header Content */}
        <div className="p-6 bg-gradient-to-b from-slate-50 to-white border-b border-slate-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-pertamina-red text-white">
                  KILANG PERTAMINA BALONGAN RU VI
                </span>
                <span className="text-[11px] font-bold text-slate-400">
                  DOC: {formatFormCode(form.id)}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                {form.namaForm}
              </h1>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                {form.deskripsi || 'Lembar pemeriksaan checklist kegiatan berkala Kilang Balongan RU VI.'}
              </p>
            </div>

            {/* Completion Percentage Badge */}
            <div className="bg-slate-900 text-white p-4 rounded-2xl shrink-0 flex flex-col items-center justify-center min-w-[130px] border border-slate-800 shadow-md">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-pertamina-yellow">Progress</span>
              <div className="text-2xl font-black tracking-tight">{progressPercent}%</div>
              <span className="text-[10px] text-slate-400 mt-0.5">{filledItems} dari {totalItems} Butir</span>
            </div>
          </div>

          {/* Progress Bar Line */}
          <div className="mt-5">
            <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-pertamina-yellow via-pertamina-green to-pertamina-blue transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-slate-200/80 text-xs">
            <div className="bg-white p-2.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Teknisi Pelaksana</span>
              <span className="font-extrabold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <Wrench className="w-3.5 h-3.5 text-blue-600" />
                {user?.namaLengkap || 'Teknisi'}
              </span>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Tanggal Pelaksanaan</span>
              <span className="font-extrabold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-pertamina-red" />
                {new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
              </span>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Unit Kilang</span>
              <span className="font-extrabold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <Building2 className="w-3.5 h-3.5 text-pertamina-yellow-dark" />
                Balongan RU VI
              </span>
            </div>
            <div className="bg-white p-2.5 rounded-xl border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Waktu Inspeksi</span>
              <span className="font-extrabold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <Clock className="w-3.5 h-3.5 text-slate-600" />
                {new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
              </span>
            </div>
          </div>
        </div>

        {/* Checklist Matrix / Table View */}
        <div className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-pertamina-red" />
              <h3 className="font-black text-slate-900 text-sm tracking-tight">
                MATRIKS BUTIR PEMERIKSAAN LAPANGAN
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-medium">
              Pastikan seluruh parameter diuji sesuai standar K3 Pertamina
            </span>
          </div>

          {form.items?.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-sm bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              Form ini belum memiliki butir parameter checklist dari Admin.
            </div>
          ) : (
            <div className="space-y-4">
              {form.items?.map((item, idx) => {
                const currentResp = responses[item.id] || { hasil: '', catatan: '' };
                const itemType = item.tipeItem || 'Option';

                // Parse custom options or use default
                const rawOptions = item.pilihan
                  ? item.pilihan.split(',').map((o) => o.trim()).filter(Boolean)
                  : ['Baik', 'Tidak Baik', 'Tidak Diperiksa'];

                return (
                  <div
                    key={item.id}
                    className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition-all shadow-sm space-y-3.5"
                  >
                    {/* Item Title & Type */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-xl bg-slate-900 text-pertamina-yellow font-black text-xs flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-bold text-slate-900 text-sm leading-snug">
                            {item.pertanyaan}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                              {itemType === 'MultipleSelect' ? 'Multiple Selection (Checkbox)' : itemType === 'Text' ? 'Isian Parameter (Teks)' : 'Pilihan Tunggal (Single Select)'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Status indicator badge */}
                      {currentResp.hasil ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-pertamina-green/10 text-pertamina-green border border-pertamina-green/30 shrink-0">
                          Terisi
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                          Belum Diisi
                        </span>
                      )}
                    </div>

                    {/* INTERACTIVE INPUT RENDERING */}

                    {/* 1. OPTION (Single Select / Radio) */}
                    {itemType === 'Option' && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                        {rawOptions.map((val) => {
                          const isSelected = currentResp.hasil === val;

                          // Industrial standard styling for Baik / Tidak Baik / N/A
                          let buttonStyle = 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100';
                          let icon = null;

                          if (val === 'Baik') {
                            icon = <CheckCircle2 className="w-4 h-4 shrink-0" />;
                            if (isSelected) {
                              buttonStyle = 'bg-pertamina-green text-white border-pertamina-green shadow-md shadow-pertamina-green/20 font-black';
                            }
                          } else if (val === 'Tidak Baik') {
                            icon = <XCircle className="w-4 h-4 shrink-0" />;
                            if (isSelected) {
                              buttonStyle = 'bg-pertamina-red text-white border-pertamina-red shadow-md shadow-pertamina-red/20 font-black';
                            }
                          } else if (val === 'Tidak Diperiksa') {
                            icon = <MinusCircle className="w-4 h-4 shrink-0" />;
                            if (isSelected) {
                              buttonStyle = 'bg-slate-800 text-white border-slate-800 shadow-md font-black';
                            }
                          } else {
                            if (isSelected) {
                              buttonStyle = 'bg-pertamina-blue text-white border-pertamina-blue shadow-md font-black';
                            }
                          }

                          return (
                            <button
                              key={val}
                              type="button"
                              onClick={() => handleHasilChange(item.id, val)}
                              className={`py-2.5 px-3.5 rounded-xl border text-xs text-center transition-all flex items-center justify-center gap-1.5 ${buttonStyle}`}
                            >
                              {icon}
                              <span>{val}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* 2. MULTIPLE SELECT (Checkbox) */}
                    {itemType === 'MultipleSelect' && (
                      <div className="space-y-2 pt-1">
                        <p className="text-[11px] text-slate-500 font-bold uppercase tracking-wider">
                          Pilih Parameter yang Terpenuhi:
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {rawOptions.map((opt) => {
                            const selectedList = currentResp.hasil
                              ? currentResp.hasil.split(',').map((s) => s.trim())
                              : [];
                            const isChecked = selectedList.includes(opt);

                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => handleToggleMultiSelect(item.id, opt)}
                                className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 transition-all ${
                                  isChecked
                                    ? 'bg-pertamina-blue/10 border-pertamina-blue text-pertamina-blue font-bold shadow-sm'
                                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                                }`}
                              >
                                {isChecked ? (
                                  <CheckSquare className="w-4 h-4 text-pertamina-blue shrink-0" />
                                ) : (
                                  <Square className="w-4 h-4 text-slate-400 shrink-0" />
                                )}
                                <span className="text-left">{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* 3. TEXT ISIAN LAPANGAN */}
                    {itemType === 'Text' && (
                      <div className="pt-1">
                        <input
                          type="text"
                          value={currentResp.hasil || ''}
                          onChange={(e) => handleHasilChange(item.id, e.target.value)}
                          placeholder="Masukkan hasil nilai ukur / deskripsi visual lapangan..."
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-semibold focus:outline-none focus:border-pertamina-red focus:bg-white transition-colors placeholder:text-slate-400"
                        />
                      </div>
                    )}

                    {/* Item Note / Remarks */}
                    <div className="pt-1">
                      <input
                        type="text"
                        value={currentResp.catatan || ''}
                        onChange={(e) => handleCatatanChange(item.id, e.target.value)}
                        placeholder="Keterangan temuan / catatan spesifik butir ini (opsional)..."
                        className="w-full bg-slate-50/80 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-700 focus:outline-none focus:border-pertamina-blue focus:bg-white transition-colors placeholder:text-slate-400"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Overall Technician Notes */}
          <div className="pt-6 border-t border-slate-200 space-y-2">
            <label className="block text-xs font-black uppercase tracking-wider text-slate-800">
              Evaluasi & Catatan Umum Teknisi Lapangan
            </label>
            <textarea
              rows={3}
              value={catatanTeknisi}
              onChange={(e) => setCatatanTeknisi(e.target.value)}
              placeholder="Tuliskan kesimpulan menyeluruh, kondisi cuaca, atau rekomendasi perbaikan tindakan teknis di lapangan..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-pertamina-red focus:bg-white transition-colors"
            />
          </div>

          {/* Digital Sign-off Preview */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-pertamina-blue/15 text-pertamina-blue flex items-center justify-center font-black">
                RU
              </div>
              <div>
                <span className="font-bold text-slate-800 block">Validasi Petugas Pelaksana</span>
                <span className="text-[11px] text-slate-500">
                  {user?.namaLengkap} - Teknisi Kilang Pertamina RU VI
                </span>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              Timestamp: {new Date().toISOString()}
            </span>
          </div>

          {/* Action Buttons Bar */}
          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBack}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Batalkan
            </button>

            <div className="w-full sm:w-auto flex items-center gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSave(false)}
                className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <Save className="w-4 h-4 text-slate-500" />
                <span>Simpan Sebagai Draft</span>
              </button>

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSave(true)}
                className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-pertamina-red hover:bg-pertamina-red-hover text-white text-xs font-black shadow-lg shadow-pertamina-red/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
              >
                <Send className="w-4 h-4 text-pertamina-yellow" />
                <span>{submission?.status === 'Revision' ? 'Kirim Ulang Revisi' : 'Submit Checklist ke Pekerja'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
