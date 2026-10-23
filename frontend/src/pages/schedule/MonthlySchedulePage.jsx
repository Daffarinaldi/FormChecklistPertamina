import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { formatFormCode } from '../../utils/formCode';
import { BAGIAN_TEKNISI_OPTIONS } from '../../utils/constants';
import Modal from '../../components/Modal';
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Plus,
  Trash2,
  Edit2,
  ArrowRight,
  Filter,
  Check,
  AlertCircle,
  UserCheck,
  Calendar,
  RefreshCw,
  Eye,
  Printer
} from 'lucide-react';
import { printChecklistDocument } from '../../utils/printChecklist';

const NAMA_BULAN = [
  '',
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember'
];

export default function MonthlySchedulePage({
  onFillForm,
  onEditSubmission,
  onReviewSubmission
}) {
  const { user } = useAuth();
  const role = user?.Role || user?.role;

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const [selectedBulan, setSelectedBulan] = useState(currentMonth);
  const [selectedTahun, setSelectedTahun] = useState(currentYear);
  const [schedules, setSchedules] = useState([]);
  const [activeForms, setActiveForms] = useState([]);
  const [technicianUsers, setTechnicianUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState(null);

  // Form states for manual create/edit
  const [formInput, setFormInput] = useState({
    formId: '',
    bulan: currentMonth,
    tahun: currentYear,
    deadline: '',
    bagianTeknisi: '',
    targetTeknisiId: '',
    catatan: ''
  });

  useEffect(() => {
    loadSchedules();
  }, [selectedBulan, selectedTahun]);

  useEffect(() => {
    loadPrerequisites();
  }, []);

  const loadPrerequisites = async () => {
    try {
      const forms = await api.getForms(true);
      setActiveForms(forms || []);

      if (role === 'Admin' || role === 'Pekerja') {
        const users = await api.getUsers();
        setTechnicianUsers((users || []).filter((u) => u.role === 'Teknisi' || u.Role === 'Teknisi'));
      }
    } catch (err) {
      console.error('Error loading prerequisites:', err);
    }
  };

  const loadSchedules = async () => {
    setLoading(true);
    try {
      const data = await api.getSchedules({
        bulan: selectedBulan,
        tahun: selectedTahun,
        userId: role === 'Teknisi' ? user?.id : null
      });
      setSchedules(data || []);
    } catch (err) {
      console.error('Error loading schedules:', err);
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message, type = 'success') => {
    setFeedbackMsg({ message, type });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // 1-Click Generate Monthly Schedule for all active forms
  const handleGenerateMonthly = async () => {
    if (!window.confirm(`Buat jadwal checklist otomatis untuk seluruh Form Aktif di periode ${NAMA_BULAN[selectedBulan]} ${selectedTahun} (Batas deadline default tgl 28)?`)) {
      return;
    }

    setGenerating(true);
    try {
      const res = await api.generateMonthlySchedules(
        selectedBulan,
        selectedTahun,
        28,
        user?.id
      );
      showToast(res.message || 'Jadwal bulanan berhasil dipastikan!');
      await loadSchedules();
    } catch (err) {
      showToast(err.message || 'Gagal menghasilkan jadwal otomatis', 'error');
    } finally {
      setGenerating(false);
    }
  };

  // Open Create Manual Modal
  const handleOpenCreateModal = () => {
    // Default deadline to 28th of selected month
    const defaultDate = new Date(selectedTahun, selectedBulan - 1, 28);
    const dateStr = defaultDate.toISOString().split('T')[0];

    setFormInput({
      formId: activeForms.length > 0 ? activeForms[0].id : '',
      bulan: selectedBulan,
      tahun: selectedTahun,
      deadline: dateStr,
      bagianTeknisi: '',
      targetTeknisiId: '',
      catatan: ''
    });
    setIsCreateModalOpen(true);
  };

  // Submit Create Manual Schedule
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formInput.formId) {
      alert('Pilih form checklist terlebih dahulu');
      return;
    }

    try {
      await api.createSchedule({
        formId: parseInt(formInput.formId),
        bulan: parseInt(formInput.bulan),
        tahun: parseInt(formInput.tahun),
        deadline: new Date(formInput.deadline).toISOString(),
        bagianTeknisi: formInput.bagianTeknisi || null,
        targetTeknisiId: formInput.targetTeknisiId ? parseInt(formInput.targetTeknisiId) : null,
        catatan: formInput.catatan || null,
        createdBy: user?.id
      });
      setIsCreateModalOpen(false);
      showToast('Jadwal checklist berhasil ditambahkan');
      loadSchedules();
    } catch (err) {
      showToast(err.message || 'Gagal membuat jadwal', 'error');
    }
  };

  // Open Edit Modal
  const handleOpenEditModal = (schedule) => {
    setSelectedSchedule(schedule);
    const dateStr = schedule.deadline ? schedule.deadline.split('T')[0] : '';
    setFormInput({
      deadline: dateStr,
      bagianTeknisi: schedule.bagianTeknisi || '',
      targetTeknisiId: schedule.targetTeknisiId ? String(schedule.targetTeknisiId) : '',
      catatan: schedule.catatan || ''
    });
    setIsEditModalOpen(true);
  };

  // Submit Edit Schedule
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSchedule) return;

    try {
      await api.updateSchedule(selectedSchedule.id, {
        deadline: new Date(formInput.deadline).toISOString(),
        bagianTeknisi: formInput.bagianTeknisi || null,
        targetTeknisiId: formInput.targetTeknisiId ? parseInt(formInput.targetTeknisiId) : null,
        catatan: formInput.catatan || null,
        isActive: true
      });
      setIsEditModalOpen(false);
      showToast('Jadwal checklist berhasil diperbarui');
      loadSchedules();
    } catch (err) {
      showToast(err.message || 'Gagal mengubah jadwal', 'error');
    }
  };

  // Delete Schedule
  const handleDeleteSchedule = async (id, namaForm) => {
    if (!window.confirm(`Hapus jadwal untuk "${namaForm}" dari periode ini?`)) return;

    try {
      await api.deleteSchedule(id);
      showToast('Jadwal checklist berhasil dihapus');
      loadSchedules();
    } catch (err) {
      showToast(err.message || 'Gagal menghapus jadwal', 'error');
    }
  };

  // Summary Metrics calculation
  const totalCount = schedules.length;
  const completedCount = schedules.filter((s) => s.statusPenyelesaian === 'Selesai').length;
  const waitingApprovalCount = schedules.filter((s) => s.statusPenyelesaian === 'MenungguVerifikasi').length;
  const revisionCount = schedules.filter((s) => s.statusPenyelesaian === 'Revisi').length;
  const uncompletedCount = schedules.filter((s) => s.statusPenyelesaian === 'BelumDikerjakan' || s.statusPenyelesaian === 'Draft').length;
  const dueSoonOrOverdueCount = schedules.filter((s) => (s.isDueSoon || s.isOverdue) && s.statusPenyelesaian !== 'Selesai').length;

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {feedbackMsg && (
        <div
          className={`p-4 rounded-xl text-xs font-bold flex items-center justify-between shadow-lg transition-all ${
            feedbackMsg.type === 'error'
              ? 'bg-red-600 text-white'
              : 'bg-emerald-600 text-white'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedbackMsg.type === 'error' ? <AlertCircle className="w-4 h-4" /> : <Check className="w-4 h-4" />}
            <span>{feedbackMsg.message}</span>
          </div>
          <button onClick={() => setFeedbackMsg(null)} className="opacity-80 hover:opacity-100">
            &times;
          </button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-pertamina-blue p-6 rounded-2xl border border-pertamina-blue-dark border-l-4 border-l-pertamina-red flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md shadow-pertamina-blue/20">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-pertamina-red text-white">
              RU VI BALONGAN
            </span>
            <span className="text-xs text-blue-100 font-bold uppercase tracking-wider">
              {role === 'Teknisi' ? 'Target & Pengingat Lapangan' : 'Manajemen Jadwal Kilang'}
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            {role === 'Teknisi' ? 'Jadwal & Pengingat Checklist Saya' : 'Jadwal Checklist & Pengingat Bulanan'}
          </h2>
          <p className="text-xs text-blue-100 mt-1 max-w-2xl">
            {role === 'Teknisi'
              ? 'Pantau target inspeksi bulanan yang wajib dikerjakan sebelum batas waktu (deadline).'
              : 'Atur batas deadline bulanan inspeksi kilang dan pantau kepatuhan pengisian teknisi secara real-time.'}
          </p>
        </div>

        {/* Quick Action Buttons for Admin / Pekerja */}
        {(role === 'Admin' || role === 'Pekerja') && (
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleGenerateMonthly}
              disabled={generating}
              className="px-4 py-2 bg-pertamina-red hover:bg-pertamina-red-hover text-white text-xs font-black rounded-xl transition-all shadow-md flex items-center gap-1.5 disabled:opacity-50"
              title="Buat jadwal otomatis untuk semua form checklist aktif"
            >
              <Sparkles className="w-3.5 h-3.5 text-pertamina-yellow animate-spin-slow" />
              <span>{generating ? 'Menghasilkan...' : 'Generate Jadwal Bulan Ini'}</span>
            </button>
            <button
              onClick={handleOpenCreateModal}
              className="px-3.5 py-2 bg-white/20 hover:bg-white/30 text-white text-xs font-bold rounded-xl border border-white/30 transition-all flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5 text-white" />
              <span>Tambah Jadwal</span>
            </button>
          </div>
        )}
      </div>

      {/* Filter Month/Year Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-slate-700 font-black text-xs">
            <Filter className="w-4 h-4 text-pertamina-red" />
            <span>Periode Jadwal:</span>
          </div>

          <select
            value={selectedBulan}
            onChange={(e) => setSelectedBulan(parseInt(e.target.value))}
            className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
          >
            {NAMA_BULAN.slice(1).map((nama, idx) => (
              <option key={idx + 1} value={idx + 1}>
                {nama}
              </option>
            ))}
          </select>

          <select
            value={selectedTahun}
            onChange={(e) => setSelectedTahun(parseInt(e.target.value))}
            className="px-3 py-1.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
          >
            {[currentYear - 1, currentYear, currentYear + 1].map((yr) => (
              <option key={yr} value={yr}>
                Tahun {yr}
              </option>
            ))}
          </select>

          {(selectedBulan !== currentMonth || selectedTahun !== currentYear) && (
            <button
              onClick={() => {
                setSelectedBulan(currentMonth);
                setSelectedTahun(currentYear);
              }}
              className="px-2.5 py-1.5 bg-blue-50 text-pertamina-blue hover:bg-blue-100 rounded-xl text-xs font-bold transition-colors"
            >
              Kembali ke Bulan Ini
            </button>
          )}
        </div>

        <button
          onClick={loadSchedules}
          className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Segarkan Data</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Jadwal</div>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-slate-900">{totalCount}</span>
            <CalendarDays className="w-5 h-5 text-pertamina-blue" />
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Formulir Terjadwal</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider">Selesai Disahkan</div>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-emerald-700">{completedCount}</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Status Approved</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">Menunggu Review</div>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-blue-700">{waitingApprovalCount}</span>
            <Clock className="w-5 h-5 text-blue-600" />
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Di Meja Pekerja</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">Belum Dikerjakan</div>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-amber-700">{uncompletedCount}</span>
            <AlertCircle className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-[10px] text-slate-500 mt-1">Draft & Belum Diisi</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="text-[11px] font-bold text-rose-600 uppercase tracking-wider">Perhatian / Deadline</div>
          <div className="flex items-baseline justify-between mt-2">
            <span className="text-2xl font-black text-rose-700">{dueSoonOrOverdueCount + revisionCount}</span>
            <AlertTriangle className="w-5 h-5 text-rose-600" />
          </div>
          <div className="text-[10px] text-slate-500 mt-1">H-7 / Terlambat / Revisi</div>
        </div>
      </div>

      {/* Reminder Banner (if any due soon or overdue) */}
      {dueSoonOrOverdueCount > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500 text-white shrink-0 shadow-sm">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-black text-amber-900 text-xs sm:text-sm">
                Pengingat Batas Waktu Checklist: Ada {dueSoonOrOverdueCount} formulir mendekati atau melewati deadline!
              </h4>
              <p className="text-[11px] text-amber-700 mt-0.5">
                Pastikan pemeriksaan fisik di lapangan diselesaikan sebelum periode berakhir untuk menjaga kepatuhan SOP kilang.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Schedule Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-black text-slate-900 text-sm sm:text-base">
              Daftar Jadwal Checklist: {NAMA_BULAN[selectedBulan]} {selectedTahun}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Rincian seluruh target pemeriksaan, tanggal jatuh tempo, dan status verifikasi
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
            {schedules.length} Jadwal
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-xs text-slate-400">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-400" />
            Memuat daftar jadwal checklist...
          </div>
        ) : schedules.length === 0 ? (
          <div className="p-12 text-center text-slate-400 bg-slate-50/50">
            <CalendarDays className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="font-extrabold text-slate-700 text-sm">Belum Ada Jadwal di Bulan Ini</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
              {role === 'Teknisi'
                ? 'Pengawas kilang belum menetapkan jadwal checklist untuk periode ini.'
                : 'Klik tombol di bawah untuk membuat jadwal otomatis seluruh form aktif dengan 1-klik.'}
            </p>
            {(role === 'Admin' || role === 'Pekerja') && (
              <button
                onClick={handleGenerateMonthly}
                disabled={generating}
                className="px-4 py-2.5 bg-pertamina-red hover:bg-pertamina-red-hover text-white text-xs font-black rounded-xl transition-all shadow-md inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4 text-pertamina-yellow" />
                <span>Buat Jadwal Otomatis ({activeForms.length} Form)</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Nama Form Checklist</th>
                  <th className="py-3 px-4">Batas Deadline</th>
                  <th className="py-3 px-4">Pengingat Waktu</th>
                  <th className="py-3 px-4">Pelaksana / Bagian</th>
                  <th className="py-3 px-4">Status Pengerjaan</th>
                  <th className="py-3 px-4 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {schedules.map((item) => {
                  const deadlineDate = new Date(item.deadline);
                  const isDone = item.statusPenyelesaian === 'Selesai';
                  const isWaiting = item.statusPenyelesaian === 'MenungguVerifikasi';
                  const isRevision = item.statusPenyelesaian === 'Revisi';
                  const isDraft = item.statusPenyelesaian === 'Draft';

                  // Calculate deadline badges
                  let deadlineBadge = null;
                  if (isDone) {
                    deadlineBadge = (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" /> Tuntas
                      </span>
                    );
                  } else if (item.isOverdue) {
                    deadlineBadge = (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-red-100 text-red-700 border border-red-300 animate-pulse">
                        <AlertTriangle className="w-3 h-3" /> Lewat {Math.abs(item.daysRemaining)} Hari
                      </span>
                    );
                  } else if (item.isDueSoon) {
                    deadlineBadge = (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300">
                        <Clock className="w-3 h-3" /> Sisa {item.daysRemaining} Hari
                      </span>
                    );
                  } else {
                    deadlineBadge = (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                        Sisa {item.daysRemaining} Hari
                      </span>
                    );
                  }

                  // Status badge rendering
                  let statusBadge = null;
                  if (isDone) {
                    statusBadge = (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Selesai Disahkan
                      </span>
                    );
                  } else if (isWaiting) {
                    statusBadge = (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-blue-100 text-blue-800 border border-blue-300 inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" /> Menunggu Verifikasi
                      </span>
                    );
                  } else if (isRevision) {
                    statusBadge = (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-red-100 text-red-800 border border-red-300 inline-flex items-center gap-1 animate-pulse">
                        <AlertTriangle className="w-3 h-3" /> Perlu Revisi
                      </span>
                    );
                  } else if (isDraft) {
                    statusBadge = (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                        Draft Belum Kirim
                      </span>
                    );
                  } else {
                    statusBadge = (
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-300">
                        Belum Dikerjakan
                      </span>
                    );
                  }

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Nama Form */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 flex items-center gap-2">
                          <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                            {formatFormCode(item.formId)}
                          </span>
                          <span className="text-xs font-black">{item.namaForm}</span>
                        </div>
                        {item.catatan && (
                          <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1 italic">
                            {item.catatan}
                          </p>
                        )}
                        {isRevision && item.catatanPekerja && (
                          <div className="mt-1 p-1.5 rounded-lg bg-red-50 border border-red-200 text-[10px] text-red-700 font-semibold">
                            Catatan Revisi: {item.catatanPekerja}
                          </div>
                        )}
                      </td>

                      {/* Batas Deadline */}
                      <td className="py-3.5 px-4 font-medium text-slate-800">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {deadlineDate.toLocaleDateString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </span>
                        </div>
                      </td>

                      {/* Pengingat Waktu */}
                      <td className="py-3.5 px-4">
                        {deadlineBadge}
                      </td>

                      {/* Pelaksana / Bagian */}
                      <td className="py-3.5 px-4">
                        {item.submittedTeknisiNama ? (
                          <div className="flex items-center gap-1 text-slate-800 font-bold">
                            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                            <span>{item.submittedTeknisiNama}</span>
                          </div>
                        ) : item.targetTeknisiNama ? (
                          <span className="font-bold text-pertamina-blue">{item.targetTeknisiNama}</span>
                        ) : item.bagianTeknisi ? (
                          <span className="font-medium text-slate-700">{item.bagianTeknisi}</span>
                        ) : (
                          <span className="text-slate-400 italic">Semua Teknisi</span>
                        )}
                      </td>

                      {/* Status Pengerjaan */}
                      <td className="py-3.5 px-4">
                        {statusBadge}
                      </td>

                      {/* Tindakan */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* TEKNISI ACTION */}
                          {role === 'Teknisi' && (
                            <>
                              {item.statusPenyelesaian === 'BelumDikerjakan' && (
                                <button
                                  onClick={() => onFillForm && onFillForm(item.formId)}
                                  className="px-3 py-1.5 bg-pertamina-red hover:bg-pertamina-red-hover text-white text-xs font-black rounded-xl transition-all shadow-sm flex items-center gap-1"
                                >
                                  <span>Kerjakan</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              )}
                              {(isDraft || isRevision) && item.latestSubmissionId && (
                                <button
                                  onClick={() => onEditSubmission && onEditSubmission(item.latestSubmissionId)}
                                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black rounded-xl transition-all shadow-sm flex items-center gap-1"
                                >
                                  <span>{isRevision ? 'Perbaiki' : 'Lanjutkan'}</span>
                                  <ArrowRight className="w-3 h-3" />
                                </button>
                              )}
                              {(isWaiting || isDone) && (
                                <div className="flex items-center gap-1">
                                  <span className="text-[11px] text-slate-400 font-bold px-2 py-1">
                                    {isDone ? 'Telah Disahkan' : 'Dalam Evaluasi'}
                                  </span>
                                  {item.latestSubmissionId && (
                                    <button
                                      onClick={() => printChecklistDocument(item.latestSubmissionId)}
                                      className="p-1.5 text-slate-500 hover:text-pertamina-red hover:bg-red-50 rounded-lg transition-colors"
                                      title="Cetak Berita Acara / Unduh PDF"
                                    >
                                      <Printer className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              )}
                            </>
                          )}

                          {/* PEKERJA ACTION */}
                          {role === 'Pekerja' && (
                            <>
                              {isWaiting && item.latestSubmissionId && (
                                <button
                                  onClick={() => onReviewSubmission && onReviewSubmission(item.latestSubmissionId)}
                                  className="px-3 py-1.5 bg-pertamina-red hover:bg-pertamina-red-hover text-white text-xs font-black rounded-xl transition-all shadow-sm flex items-center gap-1"
                                >
                                  <Eye className="w-3 h-3" />
                                  <span>Review</span>
                                </button>
                              )}
                              {item.latestSubmissionId && (
                                <button
                                  onClick={() => printChecklistDocument(item.latestSubmissionId)}
                                  className="p-1.5 text-slate-600 hover:text-pertamina-red hover:bg-red-50 rounded-lg transition-colors"
                                  title="Cetak Berita Acara / Unduh PDF"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                onClick={() => handleOpenEditModal(item)}
                                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                                title="Ubah Batas Deadline"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteSchedule(item.id, item.namaForm)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Hapus Jadwal"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}

                          {/* ADMIN ACTION */}
                          {role === 'Admin' && (
                            <>
                              {item.latestSubmissionId && (
                                <button
                                  onClick={() => printChecklistDocument(item.latestSubmissionId)}
                                  className="p-1.5 text-slate-600 hover:text-pertamina-red hover:bg-red-50 rounded-lg transition-colors"
                                  title="Cetak Berita Acara / Unduh PDF"
                                >
                                  <Printer className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                onClick={() => handleOpenEditModal(item)}
                                className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                                title="Ubah Batas Deadline"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteSchedule(item.id, item.namaForm)}
                                className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Hapus Jadwal"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE MANUAL SCHEDULE MODAL */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Tambah Jadwal Checklist Baru"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Pilih Master Form Checklist <span className="text-red-500">*</span>
            </label>
            <select
              value={formInput.formId}
              onChange={(e) => setFormInput({ ...formInput, formId: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              required
            >
              {activeForms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.namaForm}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bulan</label>
              <select
                value={formInput.bulan}
                onChange={(e) => setFormInput({ ...formInput, bulan: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              >
                {NAMA_BULAN.slice(1).map((nama, idx) => (
                  <option key={idx + 1} value={idx + 1}>
                    {nama}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tahun</label>
              <input
                type="number"
                value={formInput.tahun}
                onChange={(e) => setFormInput({ ...formInput, tahun: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Batas Tanggal Deadline <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formInput.deadline}
              onChange={(e) => setFormInput({ ...formInput, deadline: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bagian Teknisi (Opsional)</label>
              <select
                value={formInput.bagianTeknisi}
                onChange={(e) => setFormInput({ ...formInput, bagianTeknisi: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              >
                <option value="">Semua Bagian</option>
                {BAGIAN_TEKNISI_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Teknisi Khusus (Opsional)</label>
              <select
                value={formInput.targetTeknisiId}
                onChange={(e) => setFormInput({ ...formInput, targetTeknisiId: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              >
                <option value="">Tidak Ditentukan (Semua)</option>
                {technicianUsers.map((tech) => (
                  <option key={tech.id} value={tech.id}>
                    {tech.namaLengkap} ({tech.username})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Jadwal (Opsional)</label>
            <textarea
              value={formInput.catatan}
              onChange={(e) => setFormInput({ ...formInput, catatan: e.target.value })}
              rows={2}
              placeholder="Instruksi atau catatan khusus pemeriksaan..."
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsCreateModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-black bg-pertamina-red hover:bg-pertamina-red-hover text-white shadow-md shadow-pertamina-red/20"
            >
              Simpan Jadwal
            </button>
          </div>
        </form>
      </Modal>

      {/* EDIT SCHEDULE MODAL */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Ubah Batas Deadline & Jadwal"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="text-[10px] text-slate-400 font-bold uppercase">Form Checklist</div>
            <div className="font-black text-slate-900 text-xs sm:text-sm mt-0.5">
              {selectedSchedule?.namaForm}
            </div>
            <div className="text-[11px] text-slate-500 mt-0.5">
              Periode: {selectedSchedule?.periodeLabel}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Batas Tanggal Deadline Baru <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formInput.deadline}
              onChange={(e) => setFormInput({ ...formInput, deadline: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bagian Teknisi</label>
              <select
                value={formInput.bagianTeknisi}
                onChange={(e) => setFormInput({ ...formInput, bagianTeknisi: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              >
                <option value="">Semua Bagian</option>
                {BAGIAN_TEKNISI_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Teknisi Khusus</label>
              <select
                value={formInput.targetTeknisiId}
                onChange={(e) => setFormInput({ ...formInput, targetTeknisiId: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              >
                <option value="">Tidak Ditentukan (Semua)</option>
                {technicianUsers.map((tech) => (
                  <option key={tech.id} value={tech.id}>
                    {tech.namaLengkap} ({tech.username})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Catatan Jadwal</label>
            <textarea
              value={formInput.catatan}
              onChange={(e) => setFormInput({ ...formInput, catatan: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-black bg-pertamina-red hover:bg-pertamina-red-hover text-white shadow-md shadow-pertamina-red/20"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
