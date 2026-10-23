import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import Modal from '../../components/Modal';
import {
  Plus,
  UserCheck,
  ShieldCheck,
  Wrench,
  ClipboardCheck,
  Trash2,
  Edit,
  UserX,
  Info,
  CheckSquare,
  Square,
  Lock,
  Layers,
  FileCheck
} from 'lucide-react';
import { BAGIAN_TEKNISI_OPTIONS, BAGIAN_TEKNISI_META } from '../../utils/constants';
import { formatFormCode } from '../../utils/formCode';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [allForms, setAllForms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal create user
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [role, setRole] = useState('Teknisi');
  const [bagianTeknisi, setBagianTeknisi] = useState(BAGIAN_TEKNISI_OPTIONS[0]);
  const [accessMode, setAccessMode] = useState('ALL'); // 'ALL' or 'CUSTOM'
  const [selectedFormIds, setSelectedFormIds] = useState([]);

  // Modal edit user
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editNamaLengkap, setEditNamaLengkap] = useState('');
  const [editRole, setEditRole] = useState('Teknisi');
  const [editPassword, setEditPassword] = useState('');
  const [editIsActive, setEditIsActive] = useState(true);
  const [editBagianTeknisi, setEditBagianTeknisi] = useState(BAGIAN_TEKNISI_OPTIONS[0]);
  const [editAccessMode, setEditAccessMode] = useState('ALL');
  const [editSelectedFormIds, setEditSelectedFormIds] = useState([]);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('ALL');
  const [filterBagian, setFilterBagian] = useState('ALL');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersData, formsData] = await Promise.all([
        api.getUsers(),
        api.getForms(true),
      ]);
      setUsers(usersData);
      setAllForms(formsData);
    } catch (err) {
      alert('Gagal memuat data pengguna dan formulir');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!username.trim() || !namaLengkap.trim() || !password.trim()) {
      return alert('Semua field wajib diisi');
    }

    if (role === 'Teknisi' && accessMode === 'CUSTOM' && selectedFormIds.length === 0) {
      return alert('Pilih minimal 1 formulir checklist jika memilih opsi Batasi Form');
    }

    try {
      const allowedFormString =
        role === 'Teknisi' && accessMode === 'CUSTOM'
          ? selectedFormIds.join(',')
          : null;

      await api.createUser({
        username,
        password,
        namaLengkap,
        role,
        bagianTeknisi: role === 'Teknisi' ? bagianTeknisi : null,
        allowedFormIds: allowedFormString,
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
    setBagianTeknisi(BAGIAN_TEKNISI_OPTIONS[0]);
    setAccessMode('ALL');
    setSelectedFormIds([]);
  };

  const handleOpenEdit = (u) => {
    setEditingUser(u);
    setEditNamaLengkap(u.namaLengkap);
    setEditRole(u.role);
    setEditPassword('');
    setEditIsActive(u.isActive);
    setEditBagianTeknisi(u.bagianTeknisi || BAGIAN_TEKNISI_OPTIONS[0]);

    if (u.allowedFormIds) {
      setEditAccessMode('CUSTOM');
      const ids = u.allowedFormIds
        .split(/[,;\s]+/)
        .map(Number)
        .filter(Boolean);
      setEditSelectedFormIds(ids);
    } else {
      setEditAccessMode('ALL');
      setEditSelectedFormIds([]);
    }

    setIsEditModalOpen(true);
  };

  const handleSaveEditUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;

    if (editRole === 'Teknisi' && editAccessMode === 'CUSTOM' && editSelectedFormIds.length === 0) {
      return alert('Pilih minimal 1 formulir checklist jika memilih opsi Batasi Form');
    }

    try {
      const allowedFormString =
        editRole === 'Teknisi' && editAccessMode === 'CUSTOM'
          ? editSelectedFormIds.join(',')
          : null;

      await api.updateUser(editingUser.id, {
        id: editingUser.id,
        namaLengkap: editNamaLengkap,
        role: editRole,
        bagianTeknisi: editRole === 'Teknisi' ? editBagianTeknisi : null,
        allowedFormIds: allowedFormString,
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
    if (!confirm(`Apakah Anda yakin ingin MENGHAPUS user '${u.namaLengkap}' (@${u.username}) secara permanen?`)) {
      return;
    }

    try {
      const res = await api.deleteUser(u.id);
      alert(res.message || 'User berhasil dihapus.');
      loadData();
    } catch (err) {
      alert(err.message || 'Gagal menghapus user.');
    }
  };

  const toggleFormSelection = (formId, isEdit = false) => {
    if (isEdit) {
      setEditSelectedFormIds((prev) =>
        prev.includes(formId) ? prev.filter((id) => id !== formId) : [...prev, formId]
      );
    } else {
      setSelectedFormIds((prev) =>
        prev.includes(formId) ? prev.filter((id) => id !== formId) : [...prev, formId]
      );
    }
  };

  const selectAllForms = (isEdit = false) => {
    const allIds = allForms.map((f) => f.id);
    if (isEdit) {
      setEditSelectedFormIds(allIds);
    } else {
      setSelectedFormIds(allIds);
    }
  };

  const clearAllForms = (isEdit = false) => {
    if (isEdit) {
      setEditSelectedFormIds([]);
    } else {
      setSelectedFormIds([]);
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Admin':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black bg-red-50 text-pertamina-red border border-red-200 shadow-2xs">
            <ShieldCheck className="w-3.5 h-3.5 text-pertamina-red" />
            <span>Admin</span>
          </span>
        );
      case 'Teknisi':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black bg-blue-50 text-pertamina-blue border border-blue-200 shadow-2xs">
            <Wrench className="w-3.5 h-3.5 text-pertamina-blue" />
            <span>Teknisi</span>
          </span>
        );
      case 'Pekerja':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-black bg-slate-100 text-slate-800 border border-slate-200 shadow-2xs">
            <ClipboardCheck className="w-3.5 h-3.5 text-slate-600" />
            <span>Pekerja</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700">
            {role}
          </span>
        );
    }
  };

  const getBagianBadge = (u) => {
    if (u.role !== 'Teknisi') {
      return <span className="text-slate-400 font-semibold text-xs pl-2">-</span>;
    }

    if (!u.bagianTeknisi) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
          Belum Ditugaskan
        </span>
      );
    }

    const meta = BAGIAN_TEKNISI_META[u.bagianTeknisi];
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border shadow-2xs ${
          meta?.color || 'bg-slate-100 text-slate-700 border-slate-200'
        }`}
      >
        <span className={`w-2 h-2 rounded-full shrink-0 ${meta?.dotColor || 'bg-slate-500'}`} />
        <span>{u.bagianTeknisi}</span>
      </span>
    );
  };

  const getFormAccessBadge = (u) => {
    if (u.role !== 'Teknisi') {
      return (
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
          <FileCheck className="w-3.5 h-3.5 text-slate-400" />
          <span>Semua Form</span>
        </span>
      );
    }

    if (!u.allowedFormIds) {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
          <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>Akses Penuh (Semua)</span>
        </span>
      );
    }

    const ids = u.allowedFormIds
      .split(/[,;\s]+/)
      .map(Number)
      .filter(Boolean);

    const allowedForms = allForms.filter((f) => ids.includes(f.id));

    return (
      <div className="relative group/access inline-block">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-pertamina-blue border border-blue-200 hover:bg-blue-100 hover:border-pertamina-blue cursor-pointer transition-colors shadow-2xs">
          <Lock className="w-3.5 h-3.5 text-pertamina-blue" />
          <span>Dibatasi ({ids.length} Form)</span>
        </span>

        {/* Floating Tooltip Card */}
        <div className="absolute left-0 bottom-full mb-2 hidden group-hover/access:block z-40 w-72 p-3 bg-slate-900 text-white text-[11px] rounded-xl shadow-xl border border-slate-800 pointer-events-none">
          <div className="font-bold text-pertamina-yellow mb-1.5 flex items-center gap-1.5 border-b border-slate-800 pb-1">
            <Lock className="w-3 h-3 text-pertamina-yellow" />
            <span>Formulir yang Diizinkan ({ids.length}):</span>
          </div>
          {allowedForms.length === 0 ? (
            <div className="text-slate-400 italic">Belum ada form yang valid</div>
          ) : (
            <ul className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {allowedForms.map((f) => (
                <li key={f.id} className="flex items-start gap-1.5 text-slate-200 leading-snug">
                  <span className="text-blue-400 font-bold">•</span>
                  <span>{f.namaForm}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="absolute left-6 top-full w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-slate-900"></div>
        </div>
      </div>
    );
  };

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.namaLengkap?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.id.toString().includes(searchTerm) ||
      (u.bagianTeknisi && u.bagianTeknisi.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchRole = filterRole === 'ALL' || u.role === filterRole;
    const matchBagian =
      filterBagian === 'ALL' ||
      (filterBagian === 'NONE' && !u.bagianTeknisi) ||
      u.bagianTeknisi === filterBagian;

    return matchSearch && matchRole && matchBagian;
  });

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
            Kewenangan khusus Administrator Kilang untuk membuat akun <strong>Teknisi</strong>, menetapkan <strong>Bagian Teknisi</strong>, dan <strong>membatasi akses formulir checklist</strong>.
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
          <strong className="text-pertamina-blue">Pembagian Role & Hak Akses Teknisi RU VI:</strong> Admin dapat membagi teknisi ke dalam 8 bidang spesialisasi (<em>Proses, Mekanikal, Instrumen & Kontrol, Elektrikal, Inspeksi, Laboratorium, HSSE, Utility</em>) serta membatasi akses lembar checklist kerja tertentu. Pekerja penilai juga dapat menyesuaikan bagian teknisi dari menu Penugasan.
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
                  if (r !== 'Teknisi') setFilterBagian('ALL');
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

        {/* Sub-filter bagian jika Teknisi dipilih */}
        {(filterRole === 'Teknisi' || filterRole === 'ALL') && (
          <div className="flex items-center gap-2 pt-2 border-t border-slate-100 flex-wrap text-xs">
            <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-pertamina-blue" />
              Bidang Teknisi:
            </span>
            <select
              value={filterBagian}
              onChange={(e) => setFilterBagian(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-700 focus:outline-none focus:border-pertamina-red"
            >
              <option value="ALL">Semua Bidang Spesialisasi</option>
              {BAGIAN_TEKNISI_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
              <option value="NONE">Belum Ditugaskan Bidang</option>
            </select>
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <div className="w-10 h-10 border-4 border-pertamina-red border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-bold text-slate-600">Memuat daftar pengguna & formulir...</p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500 text-sm shadow-sm">
          {searchTerm || filterRole !== 'ALL' || filterBagian !== 'ALL'
            ? 'Tidak ada akun pengguna yang sesuai dengan kriteria pencarian / filter.'
            : 'Belum ada akun pengguna terdaftar.'}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 border-t-2 border-t-pertamina-blue">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600 border-collapse">
              <thead className="bg-slate-50/90 text-slate-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 w-14 text-center">ID</th>
                  <th className="py-3.5 px-4 min-w-[200px]">Personil & Akun</th>
                  <th className="py-3.5 px-4 w-32">Role Utama</th>
                  <th className="py-3.5 px-4 min-w-[190px]">Bidang Spesialisasi</th>
                  <th className="py-3.5 px-4 min-w-[200px]">Hak Akses Formulir</th>
                  <th className="py-3.5 px-4 w-28 text-center">Status</th>
                  <th className="py-3.5 px-4 w-28">Terdaftar</th>
                  <th className="py-3.5 px-4 w-36 text-right">Tindakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-400 text-center">#{u.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-xs">{u.namaLengkap}</div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">@{u.username}</div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">{getRoleBadge(u.role)}</td>
                    <td className="py-3.5 px-4 whitespace-nowrap">{getBagianBadge(u)}</td>
                    <td className="py-3.5 px-4 whitespace-nowrap">{getFormAccessBadge(u)}</td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      {u.isActive ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-pertamina-blue border border-blue-200">
                          <UserCheck className="w-3 h-3" /> Aktif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-500 border border-slate-300">
                          <UserX className="w-3 h-3" /> Non-Aktif
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 text-[11px] whitespace-nowrap">
                      {new Date(u.createdAt).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        onClick={() => handleOpenEdit(u)}
                        className="px-2.5 py-1 text-slate-700 hover:text-pertamina-blue hover:bg-blue-50 rounded-lg transition-colors border border-slate-200 text-xs font-bold inline-flex items-center gap-1 shadow-2xs"
                        title="Edit Data User & Atur Akses Form"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit / Akses</span>
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u)}
                        className="px-2.5 py-1 text-pertamina-red hover:bg-pertamina-red hover:text-white rounded-lg transition-colors border border-pertamina-red/30 text-xs font-bold inline-flex items-center gap-1 shadow-2xs"
                        title="Hapus Akun Pengguna"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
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

            {role === 'Teknisi' && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Bagian / Bidang Spesialisasi Teknisi
                </label>
                <select
                  value={bagianTeknisi}
                  onChange={(e) => setBagianTeknisi(e.target.value)}
                  className="w-full bg-blue-50 border border-blue-300 rounded-xl px-3.5 py-2.5 text-xs text-pertamina-blue font-black focus:outline-none focus:border-pertamina-red"
                >
                  {BAGIAN_TEKNISI_OPTIONS.map((opt) => (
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

          {/* Pengaturan Pembatasan Akses Formulir Checklist (Khusus Teknisi) */}
          {role === 'Teknisi' && (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-pertamina-blue" />
                    Pembatasan Akses Formulir Checklist
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Tentukan formulir mana saja yang boleh dibuka dan diisi oleh teknisi ini di lapangan.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-bold text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="accessModeCreate"
                    value="ALL"
                    checked={accessMode === 'ALL'}
                    onChange={() => setAccessMode('ALL')}
                    className="accent-pertamina-red"
                  />
                  <span>Semua Form (Tanpa Batasan)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="accessModeCreate"
                    value="CUSTOM"
                    checked={accessMode === 'CUSTOM'}
                    onChange={() => setAccessMode('CUSTOM')}
                    className="accent-pertamina-red"
                  />
                  <span>Batasi Form Tertentu</span>
                </label>
              </div>

              {accessMode === 'CUSTOM' && (
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-600">
                      Pilih Formulir ({selectedFormIds.length} dipilih):
                    </span>
                    <div className="space-x-2">
                      <button
                        type="button"
                        onClick={() => selectAllForms(false)}
                        className="text-pertamina-blue hover:underline font-bold"
                      >
                        Pilih Semua
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        type="button"
                        onClick={() => clearAllForms(false)}
                        className="text-slate-500 hover:underline font-bold"
                      >
                        Kosongkan
                      </button>
                    </div>
                  </div>

                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                    {allForms.map((form) => {
                      const isChecked = selectedFormIds.includes(form.id);
                      return (
                        <div
                          key={form.id}
                          onClick={() => toggleFormSelection(form.id, false)}
                          className={`p-2 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-colors ${
                            isChecked
                              ? 'bg-blue-50/80 border-pertamina-blue text-pertamina-blue font-bold'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 font-medium'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            {isChecked ? (
                              <CheckSquare className="w-4 h-4 text-pertamina-blue shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <div>
                              <span>{form.namaForm}</span>
                              <span className="ml-2 font-mono text-[10px] text-slate-400">
                                {formatFormCode(form.id)}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {form.items?.length || 0} Item
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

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
        title={`Perbarui Akun & Akses @${editingUser?.username}`}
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

          {editRole === 'Teknisi' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Bagian / Bidang Spesialisasi Teknisi
              </label>
              <select
                value={editBagianTeknisi}
                onChange={(e) => setEditBagianTeknisi(e.target.value)}
                className="w-full bg-blue-50 border border-blue-300 rounded-xl px-3.5 py-2.5 text-xs text-pertamina-blue font-black focus:outline-none focus:border-pertamina-red"
              >
                {BAGIAN_TEKNISI_OPTIONS.map((opt) => (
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

          {/* Pembatasan Hak Akses Formulir Checklist Saat Edit Teknisi */}
          {editRole === 'Teknisi' && (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div>
                <h4 className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-pertamina-blue" />
                  Pengaturan Hak Akses Formulir Checklist
                </h4>
                <p className="text-[11px] text-slate-500">
                  Batasi formulir checklist apa saja yang dapat diisi oleh teknisi ini di lapangan.
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs font-bold text-slate-700">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="accessModeEdit"
                    value="ALL"
                    checked={editAccessMode === 'ALL'}
                    onChange={() => setEditAccessMode('ALL')}
                    className="accent-pertamina-red"
                  />
                  <span>Semua Form (Akses Penuh Tanpa Batasan)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="accessModeEdit"
                    value="CUSTOM"
                    checked={editAccessMode === 'CUSTOM'}
                    onChange={() => setEditAccessMode('CUSTOM')}
                    className="accent-pertamina-red"
                  />
                  <span>Batasi Form Tertentu</span>
                </label>
              </div>

              {editAccessMode === 'CUSTOM' && (
                <div className="pt-2 border-t border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-600">
                      Pilih Formulir ({editSelectedFormIds.length} dipilih):
                    </span>
                    <div className="space-x-2">
                      <button
                        type="button"
                        onClick={() => selectAllForms(true)}
                        className="text-pertamina-blue hover:underline font-bold"
                      >
                        Pilih Semua
                      </button>
                      <span className="text-slate-300">|</span>
                      <button
                        type="button"
                        onClick={() => clearAllForms(true)}
                        className="text-slate-500 hover:underline font-bold"
                      >
                        Kosongkan
                      </button>
                    </div>
                  </div>

                  <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1">
                    {allForms.map((form) => {
                      const isChecked = editSelectedFormIds.includes(form.id);
                      return (
                        <div
                          key={form.id}
                          onClick={() => toggleFormSelection(form.id, true)}
                          className={`p-2 rounded-xl border text-xs cursor-pointer flex items-center justify-between transition-colors ${
                            isChecked
                              ? 'bg-blue-50/80 border-pertamina-blue text-pertamina-blue font-bold'
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100 font-medium'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            {isChecked ? (
                              <CheckSquare className="w-4 h-4 text-pertamina-blue shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <div>
                              <span>{form.namaForm}</span>
                              <span className="ml-2 font-mono text-[10px] text-slate-400">
                                {formatFormCode(form.id)}
                              </span>
                            </div>
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {form.items?.length || 0} Item
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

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
