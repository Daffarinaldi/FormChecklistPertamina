import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { formatFormCode } from '../../utils/formCode';
import Modal from '../../components/Modal';
import { useConfirm } from '../../context/ConfirmDialogContext';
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
  const confirm = useConfirm();
  const role = user?.Role || user?.role;
  const userId = user?.id || user?.Id;
  const workerSpecialty = user?.bagianTeknisi || user?.BagianTeknisi || '';

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const [selectedBulan, setSelectedBulan] = useState(currentMonth);
  const [selectedTahun, setSelectedTahun] = useState(currentYear);
  const [schedules, setSchedules] = useState([]);
  const [activeForms, setActiveForms] = useState([]);
  const [technicianUsers, setTechnicianUsers] = useState([]);
  const [specialties, setSpecialties] = useState([]);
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
    tipeJadwal: 'Bulanan', // 'Bulanan' | 'MingguanRutin' | 'Harian'
    hariRutin: 3, // Default 3 = Rabu
    tanggalKhusus: '',
    bulan: currentMonth,
    tahun: currentYear,
    deadline: '',
    bagianTeknisi: '',
    targetTeknisiIds: [],
    catatan: ''
  });

  const [filterTipeJadwal, setFilterTipeJadwal] = useState('ALL'); // ALL, Bulanan, MingguanRutin, Harian
  const [filterHanyaHariIni, setFilterHanyaHariIni] = useState(false);
  const availableTechnicians = technicianUsers.filter((tech) =>
    !formInput.bagianTeknisi || tech.bagianTeknisi === formInput.bagianTeknisi
  );

  const handleSpecialtyChange = (specialty) => {
    setFormInput((current) => ({
      ...current,
      bagianTeknisi: specialty,
      targetTeknisiIds: current.targetTeknisiIds.filter((id) =>
        technicianUsers.some((tech) =>
          String(tech.id) === String(id) && tech.bagianTeknisi === specialty
        )
      )
    }));
  };

  const handleTechnicianGroupChange = (event) => {
    const targetIds = Array.from(event.target.selectedOptions, (option) => option.value);
    const selectedTechnicians = technicianUsers.filter((tech) =>
      targetIds.includes(String(tech.id))
    );
    const selectedSpecialties = [...new Set(selectedTechnicians.map((tech) => tech.bagianTeknisi))];
    if (selectedSpecialties.length > 1) {
      showToast('Semua anggota grup harus memiliki spesialisasi yang sama.', 'error');
      return;
    }

    setFormInput((current) => ({
      ...current,
      bagianTeknisi: current.bagianTeknisi || selectedSpecialties[0] || '',
      targetTeknisiIds: targetIds
    }));
  };

  useEffect(() => {
    loadSchedules();
  }, [selectedBulan, selectedTahun]);

  useEffect(() => {
    loadPrerequisites();
  }, []);

  const loadPrerequisites = async () => {
    try {
      const [forms, specialtyData] = await Promise.all([
        api.getForms(true),
        api.getTechnicianSpecialties(),
      ]);
      setActiveForms((forms || []).filter((form) =>
        role !== 'Pekerja' ||
        !form.bagianTeknisi ||
        form.bagianTeknisi === workerSpecialty
      ));
      setSpecialties(specialtyData || []);

      if ((role === 'Admin' || role === 'Pekerja') && userId) {
        const users = await api.getAssignableTechnicians(userId);
        setTechnicianUsers(users || []);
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
        userId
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
    const confirmed = await confirm({
      title: 'Buat jadwal bulanan?',
      message: `Buat jadwal checklist otomatis untuk semua form aktif periode ${NAMA_BULAN[selectedBulan]} ${selectedTahun} dengan batas waktu tanggal 28?`,
      confirmLabel: 'Ya, buat jadwal',
      variant: 'primary',
    });
    if (!confirmed) return;

    setGenerating(true);
    try {
      const res = await api.generateMonthlySchedules(
        selectedBulan,
        selectedTahun,
        28,
        userId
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
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];

    // Default deadline to 28th of selected month
    const defaultDate = new Date(selectedTahun, selectedBulan - 1, 28);
    const dateStr = defaultDate.toISOString().split('T')[0];

    setFormInput({
      formId: activeForms.length > 0 ? activeForms[0].id : '',
      tipeJadwal: 'Bulanan',
      hariRutin: 3, // Default Rabu
      tanggalKhusus: todayStr,
      bulan: selectedBulan,
      tahun: selectedTahun,
      deadline: dateStr,
      bagianTeknisi: role === 'Pekerja' ? workerSpecialty : '',
      targetTeknisiIds: [],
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
      let deadlineIso = new Date(formInput.deadline).toISOString();
      if (formInput.tipeJadwal === 'Harian' && formInput.tanggalKhusus) {
        deadlineIso = new Date(`${formInput.tanggalKhusus}T23:59:59`).toISOString();
      }

      await api.createSchedule({
        formId: parseInt(formInput.formId),
        bulan: parseInt(formInput.bulan),
        tahun: parseInt(formInput.tahun),
        deadline: deadlineIso,
        bagianTeknisi: formInput.bagianTeknisi || null,
        targetTeknisiIds: formInput.targetTeknisiIds.map(Number),
        createdBy: userId,
        tipeJadwal: formInput.tipeJadwal,
        hariRutin: formInput.tipeJadwal === 'MingguanRutin' ? parseInt(formInput.hariRutin) : null,
        tanggalKhusus: formInput.tipeJadwal === 'Harian' && formInput.tanggalKhusus ? new Date(`${formInput.tanggalKhusus}T00:00:00`).toISOString() : null,
        catatan: formInput.catatan || null
      });
      setIsCreateModalOpen(false);
      showToast('Jadwal checklist berhasil ditambahkan');
      loadSchedules();
    } catch (err) {
      showToast(err.message || 'Gagal membuat jadwal', 'error');
    }
  };

  // Open Edit Modal
  const handleOpenEditModal = async (schedule) => {
    const confirmed = await confirm({
      title: 'Edit jadwal checklist?',
      message: `Apakah Anda yakin ingin mengedit jadwal checklist "${schedule.namaForm}"?`,
      confirmLabel: 'Ya, edit jadwal',
      variant: 'primary',
    });
    if (!confirmed) return;

    setSelectedSchedule(schedule);
    const dateStr = schedule.deadline ? schedule.deadline.split('T')[0] : '';
    const tglKhususStr = schedule.tanggalKhusus ? schedule.tanggalKhusus.split('T')[0] : '';

    setFormInput({
      tipeJadwal: schedule.tipeJadwal || 'Bulanan',
      hariRutin: schedule.hariRutin !== null && schedule.hariRutin !== undefined ? schedule.hariRutin : 3,
      tanggalKhusus: tglKhususStr || dateStr,
      deadline: dateStr,
      bagianTeknisi: role === 'Pekerja' ? workerSpecialty : schedule.bagianTeknisi || '',
      targetTeknisiIds: schedule.targetTeknisiIds?.length
        ? schedule.targetTeknisiIds.map(String)
        : (schedule.targetTeknisiId ? [String(schedule.targetTeknisiId)] : []),
      catatan: schedule.catatan || ''
    });
    setIsEditModalOpen(true);
  };

  // Submit Edit Schedule
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSchedule) return;

    try {
      let deadlineIso = new Date(formInput.deadline).toISOString();
      if (formInput.tipeJadwal === 'Harian' && formInput.tanggalKhusus) {
        deadlineIso = new Date(`${formInput.tanggalKhusus}T23:59:59`).toISOString();
      }

      await api.updateSchedule(selectedSchedule.id, {
        deadline: deadlineIso,
        bagianTeknisi: formInput.bagianTeknisi || null,
        targetTeknisiIds: formInput.targetTeknisiIds.map(Number),
        updatedByUserId: userId,
        tipeJadwal: formInput.tipeJadwal,
        hariRutin: formInput.tipeJadwal === 'MingguanRutin' ? parseInt(formInput.hariRutin) : null,
        tanggalKhusus: formInput.tipeJadwal === 'Harian' && formInput.tanggalKhusus ? new Date(`${formInput.tanggalKhusus}T00:00:00`).toISOString() : null,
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
    const confirmed = await confirm({
      title: 'Hapus jadwal checklist?',
      message: `Apakah Anda yakin ingin menghapus jadwal checklist "${namaForm}" dari periode ini?`,
      confirmLabel: 'Ya, hapus',
      variant: 'danger',
    });
    if (!confirmed) return;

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

  // Filter schedules based on schedule type and today flag
  const displayedSchedules = schedules.filter((s) => {
    if (filterTipeJadwal !== 'ALL') {
      if (s.tipeJadwal !== filterTipeJadwal) return false;
    }
    if (filterHanyaHariIni && !s.isHariIni) {
      return false;
    }
    return true;
  });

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

      {/* Filter Month/Year Bar & Schedule Type */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 text-slate-700 font-black text-xs">
            <Filter className="w-4 h-4 text-pertamina-red" />
            <span>Periode:</span>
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

          {/* Filter Tipe Jadwal */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setFilterTipeJadwal('ALL')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                filterTipeJadwal === 'ALL'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setFilterTipeJadwal('MingguanRutin')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                filterTipeJadwal === 'MingguanRutin'
                  ? 'bg-pertamina-blue text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Rutin Mingguan
            </button>
            <button
              onClick={() => setFilterTipeJadwal('Harian')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                filterTipeJadwal === 'Harian'
                  ? 'bg-pertamina-blue text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Harian
            </button>
            <button
              onClick={() => setFilterTipeJadwal('Bulanan')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                filterTipeJadwal === 'Bulanan'
                  ? 'bg-pertamina-blue text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bulanan
            </button>
          </div>

          {/* Toggle Khusus Hari Ini */}
          <button
            onClick={() => setFilterHanyaHariIni(!filterHanyaHariIni)}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 ${
              filterHanyaHariIni
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
            }`}
            title="Tampilkan hanya formulir yang harus diisi hari ini"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Target Hari Ini</span>
            {schedules.filter((s) => s.isHariIni && s.statusPenyelesaian !== 'Selesai').length > 0 && (
              <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
            )}
          </button>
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
            {displayedSchedules.length} Jadwal
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-xs text-slate-400">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-slate-400" />
            Memuat daftar jadwal checklist...
          </div>
        ) : displayedSchedules.length === 0 ? (
          <div className="p-12 text-center text-slate-400 bg-slate-50/50">
            <CalendarDays className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h4 className="font-extrabold text-slate-700 text-sm">Tidak Ada Jadwal yang Cocok</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-4">
              {filterHanyaHariIni
                ? 'Tidak ada target checklist yang jatuh tempo atau harus dikerjakan hari ini.'
                : role === 'Teknisi'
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
                {displayedSchedules.map((item) => {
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
                  } else if (item.isHariIni) {
                    deadlineBadge = (
                      <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">
                        <Clock className="w-3 h-3 text-amber-700" /> Deadline Hari Ini!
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
                        <div className="font-bold text-slate-900 flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                            {formatFormCode(item.formId)}
                          </span>
                          <span className="text-xs font-black">{item.namaForm}</span>

                          {/* Badge Tipe Jadwal */}
                          {item.tipeJadwal === 'MingguanRutin' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                              <RefreshCw className="w-2.5 h-2.5 text-blue-600" />
                              Rutin Setiap {item.hariRutinLabel || 'Rabu'}
                            </span>
                          )}
                          {item.tipeJadwal === 'Harian' && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-200">
                              <Calendar className="w-2.5 h-2.5 text-purple-600" />
                              Harian
                            </span>
                          )}
                          {item.isHariIni && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-400 text-slate-900 animate-pulse">
                              ★ HARI INI
                            </span>
                          )}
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
                          <div>
                            <span className={item.isHariIni ? 'font-black text-pertamina-red' : ''}>
                              {deadlineDate.toLocaleDateString('id-ID', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                            {item.tipeJadwal === 'MingguanRutin' && (
                              <div className="text-[10px] text-slate-400 font-semibold">
                                Jatuh tempo tiap {item.hariRutinLabel} 23:59
                              </div>
                            )}
                          </div>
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

          {/* Tipe Jadwal */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Jenis Frekuensi Jadwal <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              <label
                className={`p-2 rounded-lg border text-center cursor-pointer transition-all ${
                  formInput.tipeJadwal === 'Bulanan'
                    ? 'bg-pertamina-blue text-white font-bold border-pertamina-blue shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 font-medium'
                }`}
              >
                <input
                  type="radio"
                  name="tipeJadwal"
                  value="Bulanan"
                  checked={formInput.tipeJadwal === 'Bulanan'}
                  onChange={() => setFormInput({ ...formInput, tipeJadwal: 'Bulanan' })}
                  className="hidden"
                />
                <span className="text-xs">Bulanan</span>
              </label>

              <label
                className={`p-2 rounded-lg border text-center cursor-pointer transition-all ${
                  formInput.tipeJadwal === 'MingguanRutin'
                    ? 'bg-pertamina-blue text-white font-bold border-pertamina-blue shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 font-medium'
                }`}
              >
                <input
                  type="radio"
                  name="tipeJadwal"
                  value="MingguanRutin"
                  checked={formInput.tipeJadwal === 'MingguanRutin'}
                  onChange={() => setFormInput({ ...formInput, tipeJadwal: 'MingguanRutin' })}
                  className="hidden"
                />
                <span className="text-xs">Rutin Mingguan</span>
              </label>

              <label
                className={`p-2 rounded-lg border text-center cursor-pointer transition-all ${
                  formInput.tipeJadwal === 'Harian'
                    ? 'bg-pertamina-blue text-white font-bold border-pertamina-blue shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 font-medium'
                }`}
              >
                <input
                  type="radio"
                  name="tipeJadwal"
                  value="Harian"
                  checked={formInput.tipeJadwal === 'Harian'}
                  onChange={() => setFormInput({ ...formInput, tipeJadwal: 'Harian' })}
                  className="hidden"
                />
                <span className="text-xs">Harian</span>
              </label>
            </div>
            <p className="text-[10px] text-slate-500 mt-2">
              {formInput.tipeJadwal === 'MingguanRutin' &&
                'Jadwal akan berulang otomatis pada hari yang ditentukan setiap minggunya (contoh: setiap hari Rabu). Deadline pengerjaan jatuh tempo pada hari tersebut pukul 23:59.'}
              {formInput.tipeJadwal === 'Harian' &&
                'Jadwal checklist khusus untuk tanggal tertentu dan deadlinenya di hari yang sama.'}
              {formInput.tipeJadwal === 'Bulanan' &&
                'Jadwal checklist standar operasional kilang untuk target periode satu bulan.'}
            </p>
          </div>

          {/* Jika Rutin Mingguan: Pilih Hari Rutin */}
          {formInput.tipeJadwal === 'MingguanRutin' && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl space-y-2">
              <label className="block text-xs font-bold text-blue-900">
                Pilih Hari Rutin Pemeriksaan <span className="text-red-500">*</span>
              </label>
              <select
                value={formInput.hariRutin}
                onChange={(e) => setFormInput({ ...formInput, hariRutin: parseInt(e.target.value) })}
                className="w-full px-3 py-2 bg-white border border-blue-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              >
                <option value={1}>Setiap Hari Senin</option>
                <option value={2}>Setiap Hari Selasa</option>
                <option value={3}>Setiap Hari Rabu (Rutin Mingguan)</option>
                <option value={4}>Setiap Hari Kamis</option>
                <option value={5}>Setiap Hari Jumat</option>
                <option value={6}>Setiap Hari Sabtu</option>
                <option value={0}>Setiap Hari Minggu</option>
              </select>
              <div className="text-[11px] text-blue-700 font-medium">
                Setiap siklus mingguan, teknisi wajib mengisi checklist pada hari ini dan deadline juga pada hari yang sama.
              </div>
            </div>
          )}

          {/* Jika Harian: Pilih Tanggal Khusus */}
          {formInput.tipeJadwal === 'Harian' && (
            <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl space-y-2">
              <label className="block text-xs font-bold text-purple-900">
                Tanggal Jadwal Harian <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formInput.tanggalKhusus}
                onChange={(e) => setFormInput({ ...formInput, tanggalKhusus: e.target.value, deadline: e.target.value })}
                className="w-full px-3 py-2 bg-white border border-purple-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
                required
              />
              <div className="text-[11px] text-purple-700 font-medium">
                Deadlinenya diatur otomatis berakhir pada pukul 23:59:59 di tanggal tersebut.
              </div>
            </div>
          )}

          {/* Field Bulan & Tahun untuk pengelompokan arsip */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Bulan Periode</label>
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
              <label className="block text-xs font-bold text-slate-700 mb-1">Tahun Periode</label>
              <input
                type="number"
                value={formInput.tahun}
                onChange={(e) => setFormInput({ ...formInput, tahun: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
                required
              />
            </div>
          </div>

          {/* Batas Tanggal Deadline (Hanya untuk Bulanan) */}
          {formInput.tipeJadwal === 'Bulanan' && (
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
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Spesialisasi Penugasan</label>
              <select
                value={formInput.bagianTeknisi}
                onChange={(e) => handleSpecialtyChange(e.target.value)}
                disabled={role === 'Pekerja'}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              >
                {role !== 'Pekerja' && <option value="">Semua Spesialisasi</option>}
                {specialties.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              {role === 'Pekerja' && !workerSpecialty && (
                <p className="text-[11px] text-red-600 mt-1">Spesialisasi akun Anda belum ditetapkan Admin.</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Grup Teknisi</label>
              <select
                multiple
                size={4}
                value={formInput.targetTeknisiIds}
                onChange={handleTechnicianGroupChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              >
                {availableTechnicians.map((tech) => (
                  <option key={tech.id} value={tech.id}>
                    {tech.namaLengkap} ({tech.bagianTeknisi})
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500 mt-1">Pilih satu atau beberapa Teknisi dari spesialisasi yang sama. Kosongkan untuk seluruh grup spesialisasi.</p>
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

          {/* Tipe Jadwal */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Tipe Frekuensi Jadwal</label>
            <select
              value={formInput.tipeJadwal}
              onChange={(e) => setFormInput({ ...formInput, tipeJadwal: e.target.value })}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
            >
              <option value="Bulanan">Bulanan</option>
              <option value="MingguanRutin">Rutin Mingguan (misal Setiap Hari Rabu)</option>
              <option value="Harian">Harian</option>
            </select>
          </div>

          {formInput.tipeJadwal === 'MingguanRutin' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Hari Rutin Pemeriksaan</label>
              <select
                value={formInput.hariRutin}
                onChange={(e) => setFormInput({ ...formInput, hariRutin: parseInt(e.target.value) })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              >
                <option value={1}>Setiap Hari Senin</option>
                <option value={2}>Setiap Hari Selasa</option>
                <option value={3}>Setiap Hari Rabu</option>
                <option value={4}>Setiap Hari Kamis</option>
                <option value={5}>Setiap Hari Jumat</option>
                <option value={6}>Setiap Hari Sabtu</option>
                <option value={0}>Setiap Hari Minggu</option>
              </select>
            </div>
          )}

          {formInput.tipeJadwal !== 'MingguanRutin' && (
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
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Spesialisasi Penugasan</label>
              <select
                value={formInput.bagianTeknisi}
                onChange={(e) => handleSpecialtyChange(e.target.value)}
                disabled={role === 'Pekerja'}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              >
                {role !== 'Pekerja' && <option value="">Semua Spesialisasi</option>}
                {specialties.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              {role === 'Pekerja' && !workerSpecialty && (
                <p className="text-[11px] text-red-600 mt-1">Spesialisasi akun Anda belum ditetapkan Admin.</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Grup Teknisi</label>
              <select
                multiple
                size={4}
                value={formInput.targetTeknisiIds}
                onChange={handleTechnicianGroupChange}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-pertamina-blue"
              >
                {availableTechnicians.map((tech) => (
                  <option key={tech.id} value={tech.id}>
                    {tech.namaLengkap} ({tech.bagianTeknisi})
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500 mt-1">Pilih satu atau beberapa Teknisi dari spesialisasi yang sama. Kosongkan untuk seluruh grup spesialisasi.</p>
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
