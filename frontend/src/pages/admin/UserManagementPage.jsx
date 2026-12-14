import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import Modal from '../../components/Modal';
import {
  Plus,
  ShieldCheck,
  Wrench,
  ClipboardCheck,
  Trash2,
  Edit,
  Info,
  Layers,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useConfirm } from '../../context/ConfirmDialogContext';
import TechnicianSpecialtyManager from '../../components/TechnicianSpecialtyManager';
import { BAGIAN_TEKNISI_META, getSpecialtyColors } from '../../utils/constants';

export default function UserManagementPage() {
  const confirm = useConfirm();
  const [users, setUsers] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal create user
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [role, setRole] = useState('Teknisi');
  const [bagianTeknisi, setBagianTeknisi] = useState('');

  // Modal edit user
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editNamaLengkap, setEditNamaLengkap] = useState('');
  const [editRole, setEditRole] = useState('Teknisi');
  const [editPassword, setEditPassword] = useState('');
  const [editIsActive, setEditIsActive] = useState(true);
  const [editBagianTeknisi, setEditBagianTeknisi] = useState('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('ALL');
  const [technicianSpecialtyFilter, setTechnicianSpecialtyFilter] = useState('ALL');
  const [workerSpecialtyFilter, setWorkerSpecialtyFilter] = useState('ALL');
  const [showAllTechnicians, setShowAllTechnicians] = useState(false);
  const [showAllWorkers, setShowAllWorkers] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersData, specialtyData] = await Promise.all([
        api.getUsers(),
        api.getTechnicianSpecialties(),
      ]);
      setUsers(usersData);
      setSpecialties(specialtyData);
      setBagianTeknisi((current) =>
        specialtyData.includes(current) ? current : specialtyData[0] || ''
      );
      setEditBagianTeknisi((current) =>
        specialtyData.includes(current) ? current : specialtyData[0] || ''
      );
    } catch (err) {
      alert(err.message || 'Gagal memuat data pengguna');
    } finally {
      setLoading(false);
    }
  };

  const handleSpecialtiesChanged = async (action) => {
    if (action === 'deleted') {
      setTechnicianSpecialtyFilter('ALL');
      setWorkerSpecialtyFilter('ALL');
    }
    await loadData();
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!username.trim() || !namaLengkap.trim() || !password.trim()) {
      return alert('Semua field wajib diisi');
    }
    if ((role === 'Teknisi' || role === 'Pekerja') && !bagianTeknisi) {
      return alert(`Pilih spesialisasi ${role} terlebih dahulu`);
    }

    try {
      await api.createUser({
        username,
        password,
        namaLengkap,
        role,
        bagianTeknisi: role === 'Teknisi' || role === 'Pekerja' ? bagianTeknisi : null,
        isActive: true,
      });

      alert(`Akun ${role} baru '${namaLengkap}' (@${username}) berhasil dibuat oleh Admin!`);
      setIsModalOpen(false);
      resetCreateForm();
      loadData();
    } catch (err) {
      alert(err.message || 'Gagal menambahkan user baru');
    }
  };

  const resetCreateForm = () => {
    setUsername('');
    setPassword('');
    setNamaLengkap('');
    setRole('Teknisi');
    setBagianTeknisi(specialties[0] || '');
  };

  const handleOpenEdit = async (u) => {
    const confirmed = await confirm({
      title: 'Edit data pengguna?',
      message: `Apakah Anda yakin ingin mengedit data pengguna ${u.namaLengkap}?`,
      confirmLabel: 'Ya, edit pengguna',
      variant: 'primary',
    });
    if (!confirmed) return;

    setEditingUser(u);
    setEditNamaLengkap(u.namaLengkap);
    setEditRole(u.role);
    setEditPassword('');
    setEditIsActive(u.isActive);
    setEditBagianTeknisi(u.bagianTeknisi || specialties[0] || '');

    setIsEditModalOpen(true);
  };

  const handleSaveEditUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    if ((editRole === 'Teknisi' || editRole === 'Pekerja') && !editBagianTeknisi) {
      return alert(`Pilih spesialisasi ${editRole} terlebih dahulu`);
    }

    try {
      await api.updateUser(editingUser.id, {
        id: editingUser.id,
        namaLengkap: editNamaLengkap,
        role: editRole,
        bagianTeknisi: editRole === 'Teknisi' || editRole === 'Pekerja' ? editBagianTeknisi : null,
        password: editPassword || editingUser.password,
        isActive: editIsActive,
      });

      alert('Data user berhasil diperbarui!');
      setIsEditModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.message || 'Gagal memperbarui user');
    }
  };

  const handleDeleteUser = async (u) => {
    const confirmed = await confirm({
      title: 'Hapus pengguna?',
      message: `Apakah Anda yakin ingin menghapus pengguna ${u.namaLengkap} (@${u.username}) secara permanen? Tindakan ini tidak dapat dibatalkan.`,
      confirmLabel: 'Ya, hapus',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      const res = await api.deleteUser(u.id);
      alert(res.message || 'User berhasil dihapus.');
      loadData();
    } catch (err) {
      alert(err.message || 'Gagal menghapus user.');
    }
  };

  const getBagianBadge = (u) => {
    if (u.role !== 'Teknisi' && u.role !== 'Pekerja') {
      return <span className="text-slate-400 font-semibold text-xs pl-2">-</span>;
    }

    if (!u.bagianTeknisi) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          Belum Ditugaskan
        </span>
      );
    }

    const colors = getSpecialtyColors();

    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold ${colors.color}`}
      >
        <span className={`h-2 w-2 shrink-0 rounded-full ${colors.dotColor}`} />
        <span>{u.bagianTeknisi}</span>
      </span>
    );
  };

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.namaLengkap?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.id.toString().includes(searchTerm) ||
      (u.bagianTeknisi && u.bagianTeknisi.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchRole = filterRole === 'ALL' || u.role === filterRole;
    return matchSearch && matchRole;
  });

  const technicianUsers = filteredUsers.filter((u) => u.role === 'Teknisi');
  const workerUsers = filteredUsers.filter((u) => u.role === 'Pekerja');
  const adminUsers = filteredUsers.filter((u) => u.role === 'Admin');
  const technicianTotalCount = users.filter((u) => u.role === 'Teknisi').length;
  const workerTotalCount = users.filter((u) => u.role === 'Pekerja').length;

  const renderUserCard = (u) => (
    <div
      key={u.id}
      className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition-colors hover:border-slate-300 hover:bg-slate-50/70"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <h4 className="truncate text-sm font-bold text-slate-900">{u.namaLengkap}</h4>
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
              u.isActive
                ? 'border-blue-200 bg-blue-50 text-pertamina-blue'
                : 'border-slate-200 bg-slate-100 text-slate-500'
            }`}
          >
            {u.isActive ? 'Aktif' : 'Nonaktif'}
          </span>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-slate-500">
          <span className="truncate font-mono">@{u.username}</span>
          <span className="text-slate-300">|</span>
          <span className="font-mono text-slate-400">#{u.id}</span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {u.role !== 'Admin' && getBagianBadge(u)}
          <span className="text-[10px] text-slate-400">
            {new Date(u.createdAt).toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          onClick={() => handleOpenEdit(u)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-200 bg-blue-50 text-pertamina-blue transition-colors hover:border-blue-300 hover:bg-blue-100"
          title="Edit data pengguna"
          aria-label={`Edit ${u.namaLengkap}`}
        >
          <Edit className="h-4 w-4" />
        </button>
        <button
          onClick={() => handleDeleteUser(u)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-pertamina-red transition-colors hover:border-red-300 hover:bg-red-100"
          title="Hapus akun pengguna"
          aria-label={`Hapus ${u.namaLengkap}`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  const renderUserPanel = ({
    title,
    subtitle,
    users: panelUsers,
    icon,
    showAll,
    onToggle,
    totalCount,
    specialtyFilter,
    onSpecialtyChange,
  }) => {
    const specialtyUsers = panelUsers.filter((u) =>
      specialtyFilter === 'ALL' ||
      (specialtyFilter === 'NONE' ? !u.bagianTeknisi : u.bagianTeknisi === specialtyFilter)
    );
    const visibleUsers = showAll ? specialtyUsers : [];

    return (
      <section className="overflow-hidden rounded-2xl border border-blue-200 bg-white">
        <header className="flex items-center justify-between gap-3 border-b border-blue-700 bg-pertamina-blue px-4 py-3 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-pertamina-blue">
              {icon}
            </span>
            <div className="min-w-0">
              <h3 className="font-black text-white">{title}</h3>
              <p className="truncate text-[11px] text-blue-100">{subtitle}</p>
            </div>
          </div>
          <div className="shrink-0 rounded-xl border border-blue-100 bg-white px-3 py-1.5 text-center text-pertamina-blue">
            <span className="block text-[9px] font-bold uppercase tracking-wide text-slate-500">Total akun</span>
            <span className="text-sm font-black">{totalCount}</span>
          </div>
        </header>

        <div className="space-y-2 p-3">
          {showAll && (
            <label className="flex flex-col gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
                <Layers className="h-4 w-4 text-pertamina-blue" />
                Filter spesialisasi
              </span>
              <select
                value={specialtyFilter}
                onChange={(e) => onSpecialtyChange(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-pertamina-blue focus:outline-none sm:w-auto sm:min-w-52"
              >
                <option value="ALL">Semua spesialisasi</option>
                {specialties.map((specialty) => (
                  <option key={specialty} value={specialty}>
                    {specialty}
                  </option>
                ))}
                <option value="NONE">Belum ditetapkan</option>
              </select>
            </label>
          )}

          {visibleUsers.map(renderUserCard)}
          {showAll && visibleUsers.length === 0 ? (
            <p className="rounded-xl bg-slate-50 px-4 py-8 text-center text-xs text-slate-500">
              Tidak ada akun {title} yang cocok dengan filter.
            </p>
          ) : null}
          {totalCount > 0 ? (
            <button
              type="button"
              onClick={onToggle}
              aria-expanded={showAll}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            >
              {showAll ? 'Sembunyikan daftar' : 'Lihat keseluruhan'}
              {showAll ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          ) : (
            <p className="rounded-xl bg-slate-50 px-4 py-5 text-center text-xs text-slate-500">
              Belum ada akun {title}.
            </p>
          )}
        </div>
      </section>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-pertamina-red text-white">
              RU VI BALONGAN
            </span>
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">
              Security & User Access Management
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Kelola Akun & Role Pengguna</h2>
          <p className="text-xs text-slate-500">
            Kewenangan Administrator untuk membuat akun dan menetapkan spesialisasi Teknisi maupun Pekerja.
          </p>
        </div>
        <button
          onClick={() => {
            resetCreateForm();
            setIsModalOpen(true);
          }}
          className="bg-pertamina-red hover:bg-pertamina-red-hover text-white font-extrabold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 shadow-md shadow-pertamina-red/25 transition-all hover:scale-[1.02] shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span> Buatkan Akun Baru (Teknisi / Pekerja)</span>
        </button>
      </div>

      {/* Info Banner */}
      <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-slate-800 flex items-start sm:items-center gap-3 shadow-sm">
        <Info className="w-5 h-5 text-pertamina-blue shrink-0 mt-0.5 sm:mt-0" />
        <div className="leading-relaxed">
          <strong className="text-pertamina-blue">Akses dan penugasan berdasarkan spesialisasi:</strong> Admin menetapkan spesialisasi Teknisi dan Pekerja. Pekerja hanya dapat memilih Teknisi dengan spesialisasi yang sama saat membuat penugasan.
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-slate-500 mr-1">Filter Role:</span>
            {['ALL', 'Teknisi', 'Pekerja', 'Admin'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setFilterRole(r);
                  if (r === 'Admin') {
                    setTechnicianSpecialtyFilter('ALL');
                    setWorkerSpecialtyFilter('ALL');
                  }
                }}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  filterRole === r
                    ? 'bg-pertamina-red text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {r === 'ALL' ? 'Semua Role' : r}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <input
              type="text"
              placeholder="Cari nama, username, bagian, ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-3.5 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-pertamina-red focus:bg-white transition-all placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      <TechnicianSpecialtyManager
        specialties={specialties}
        onChanged={handleSpecialtiesChanged}
      />

      {loading ? (
        <div className="py-16 text-center">
          <div className="w-10 h-10 border-4 border-pertamina-red border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-bold text-slate-600">Memuat daftar pengguna...</p>
        </div>
      ) : (
        <div className="space-y-5">
          {(filterRole === 'ALL' || filterRole === 'Admin') && adminUsers.length > 0 && (
            <section className="overflow-hidden rounded-2xl border border-blue-200 bg-white">
              <header className="flex items-center justify-between border-b border-blue-700 bg-pertamina-blue px-4 py-3 text-white">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-white" />
                  <h3 className="font-black text-white">Admin</h3>
                </div>
                <span className="rounded-full border border-blue-100 bg-white px-2.5 py-1 text-xs font-black text-pertamina-blue">
                  {adminUsers.length} akun
                </span>
              </header>
              <div className="divide-y divide-slate-100 p-3">
                <div className="space-y-2">
                  {adminUsers.map(renderUserCard)}
                </div>
              </div>
            </section>
          )}

          {filterRole !== 'Admin' && (
            <div className={`grid grid-cols-1 gap-4 items-start ${filterRole === 'ALL' ? 'xl:grid-cols-2' : ''}`}>
              {(filterRole === 'ALL' || filterRole === 'Teknisi') && renderUserPanel({
                title: 'Teknisi',
                subtitle: 'Pengisi checklist lapangan',
                users: technicianUsers,
                icon: <Wrench className="h-5 w-5" />,
                showAll: showAllTechnicians,
                onToggle: () => setShowAllTechnicians((current) => !current),
                totalCount: technicianTotalCount,
                specialtyFilter: technicianSpecialtyFilter,
                onSpecialtyChange: setTechnicianSpecialtyFilter,
              })}

              {(filterRole === 'ALL' || filterRole === 'Pekerja') && renderUserPanel({
                title: 'Pekerja',
                subtitle: 'Pemeriksa dan penyetuju checklist',
                users: workerUsers,
                icon: <ClipboardCheck className="h-5 w-5" />,
                showAll: showAllWorkers,
                onToggle: () => setShowAllWorkers((current) => !current),
                totalCount: workerTotalCount,
                specialtyFilter: workerSpecialtyFilter,
                onSpecialtyChange: setWorkerSpecialtyFilter,
              })}
            </div>
          )}

          {filterRole === 'Admin' && adminUsers.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
              Tidak ada akun Admin yang cocok dengan pencarian.
            </div>
          )}
        </div>
      )}

      {/* Modal Add User */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Buatkan Akun Pengguna Baru (Administrator RU VI)"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Pilih Role Akses Sistem</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-extrabold focus:outline-none focus:border-pertamina-red"
              >
                <option value="Teknisi">Teknisi (Pengisi Form Lapangan)</option>
                <option value="Pekerja">Pekerja (Pemeriksa & Penyetuju)</option>
                <option value="Admin">Admin (Master Pengelola)</option>
              </select>
            </div>

            {(role === 'Teknisi' || role === 'Pekerja') && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Bagian / Bidang Spesialisasi {role}
                </label>
                <select
                  value={bagianTeknisi}
                  onChange={(e) => setBagianTeknisi(e.target.value)}
                  className="w-full bg-blue-50 border border-blue-300 rounded-xl px-3.5 py-2.5 text-xs text-pertamina-blue font-black focus:outline-none focus:border-pertamina-red"
                >
                  {specialties.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  {BAGIAN_TEKNISI_META[bagianTeknisi]?.description}
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Lengkap Personil</label>
              <input
                type="text"
                required
                value={namaLengkap}
                onChange={(e) => setNamaLengkap(e.target.value)}
                placeholder="Contoh: Tri Wahyudi"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-pertamina-red"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Username Login</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Contoh: tri.wahyudi"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-pertamina-red"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Kata Sandi (Password Awal)</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi awal akun ini"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-pertamina-red"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-pertamina-red hover:bg-pertamina-red-hover text-xs font-black text-white shadow-md shadow-pertamina-red/30 transition-all"
            >
              Buat Akun Sekarang
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Edit User */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Perbarui Akun @${editingUser?.username}`}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveEditUser} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Nama Lengkap</label>
              <input
                type="text"
                required
                value={editNamaLengkap}
                onChange={(e) => setEditNamaLengkap(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-pertamina-red"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Role Sistem</label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-pertamina-red"
              >
                <option value="Teknisi">Teknisi</option>
                <option value="Pekerja">Pekerja</option>
                <option value="Admin">Admin</option>
              </select>
            </div>
          </div>

          {(editRole === 'Teknisi' || editRole === 'Pekerja') && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Bagian / Bidang Spesialisasi {editRole}
              </label>
              <select
                value={editBagianTeknisi}
                onChange={(e) => setEditBagianTeknisi(e.target.value)}
                className="w-full bg-blue-50 border border-blue-300 rounded-xl px-3.5 py-2.5 text-xs text-pertamina-blue font-black focus:outline-none focus:border-pertamina-red"
              >
                {specialties.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 mt-1">
                {BAGIAN_TEKNISI_META[editBagianTeknisi]?.description}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password Baru (Kosongkan bila tidak diubah)
              </label>
              <input
                type="password"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                placeholder="Masukkan password baru..."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-medium focus:outline-none focus:border-pertamina-red"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Status Akun</label>
              <select
                value={editIsActive ? 'true' : 'false'}
                onChange={(e) => setEditIsActive(e.target.value === 'true')}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:border-pertamina-red"
              >
                <option value="true">Aktif</option>
                <option value="false">Non-Aktif</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-pertamina-red hover:bg-pertamina-red-hover text-xs font-black text-white shadow-md shadow-pertamina-red/30 transition-all"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
