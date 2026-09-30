import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import Modal from '../../components/Modal';
import { Plus, UserCheck, ShieldCheck, Wrench, ClipboardCheck, Trash2, Edit, UserX, Info } from 'lucide-react';

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal create user
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [role, setRole] = useState('Teknisi');

  // Modal edit user
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editNamaLengkap, setEditNamaLengkap] = useState('');
  const [editRole, setEditRole] = useState('Teknisi');
  const [editPassword, setEditPassword] = useState('');
  const [editIsActive, setEditIsActive] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (err) {
      alert('Gagal memuat daftar user');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!username.trim() || !namaLengkap.trim() || !password.trim()) {
      return alert('Semua field wajib diisi');
    }

    try {
      await api.createUser({
        username,
        password,
        namaLengkap,
        role,
        isActive: true,
      });
      alert(`Akun ${role} baru '${namaLengkap}' (@${username}) berhasil dibuat oleh Admin!`);
      setIsModalOpen(false);
      setUsername('');
      setPassword('');
      setNamaLengkap('');
      setRole('Teknisi');
      loadUsers();
    } catch (err) {
      alert(err.message || 'Gagal menambahkan user baru');
    }
  };

  const handleOpenEdit = (u) => {
    setEditingUser(u);
    setEditNamaLengkap(u.namaLengkap);
    setEditRole(u.role);
    setEditPassword('');
    setEditIsActive(u.isActive);
    setIsEditModalOpen(true);
  };

  const handleSaveEditUser = async (e) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      await api.updateUser(editingUser.id, {
        id: editingUser.id,
        namaLengkap: editNamaLengkap,
        role: editRole,
        password: editPassword || editingUser.password,
        isActive: editIsActive,
      });
      alert('Data user berhasil diperbarui!');
      setIsEditModalOpen(false);
      loadUsers();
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
      loadUsers();
    } catch (err) {
      alert(err.message || 'Gagal menghapus user.');
    }
  };

  const getRoleBadge = (r) => {
    switch (r) {
      case 'Admin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-pertamina-red/10 text-pertamina-red border border-pertamina-red/20">
            <ShieldCheck className="w-3 h-3" /> Admin
          </span>
        );
      case 'Teknisi':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-pertamina-blue border border-blue-200">
            <Wrench className="w-3 h-3" /> Teknisi Lapangan
          </span>
        );
      case 'Pekerja':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-pertamina-blue border border-blue-200">
            <ClipboardCheck className="w-3 h-3" /> Pekerja Penilai
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            {r}
          </span>
        );
    }
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('ALL');

  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.namaLengkap?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.id.toString().includes(searchTerm);
    const matchRole = filterRole === 'ALL' || u.role === filterRole;
    return matchSearch && matchRole;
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
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Kelola Akun Pengguna</h2>
          <p className="text-xs text-slate-500">
            Kewenangan khusus Administrator Kilang untuk membuatkan akun <strong>Teknisi</strong>, <strong>Pekerja</strong>, serta <strong>menghapus user</strong>.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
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
          <strong className="text-pertamina-blue">Pengaturan Hak Akses RU VI:</strong> Admin bertanggung jawab membuat akun <strong>Teknisi Lapangan</strong> dan <strong>Pekerja Penilai</strong>. Akun yang sudah tidak digunakan atau pemiliknya tidak lagi bertugas dapat dihapus oleh Admin.
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-xs font-bold text-slate-500 mr-1">Filter Role:</span>
          {['ALL', 'Teknisi', 'Pekerja', 'Admin'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setFilterRole(r)}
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

        <div className="relative w-full sm:w-64">
          <input
            type="text"
            placeholder="Cari nama, username, ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-3.5 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-pertamina-red focus:bg-white transition-all placeholder:text-slate-400"
          />
        </div>
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <div className="w-10 h-10 border-4 border-pertamina-red border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-bold text-slate-600">Memuat daftar pengguna...</p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500 text-sm shadow-sm">
          {searchTerm || filterRole !== 'ALL' ? 'Tidak ada akun pengguna yang sesuai dengan filter pencarian.' : 'Belum ada akun pengguna terdaftar.'}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 border-t-2 border-t-pertamina-blue overflow-hidden">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">ID</th>
                <th className="py-3.5 px-4">Nama Lengkap</th>
                <th className="py-3.5 px-4">Username Login</th>
                <th className="py-3.5 px-4">Role Akses</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Tanggal Registrasi</th>
                <th className="py-3.5 px-4 text-right">Tindakan Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-400">#{u.id}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{u.namaLengkap}</td>
                  <td className="py-3.5 px-4 text-slate-600 font-mono font-semibold">@{u.username}</td>
                  <td className="py-3.5 px-4">{getRoleBadge(u.role)}</td>
                  <td className="py-3.5 px-4">
                    {u.isActive ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-blue-50 text-pertamina-blue border border-blue-200">
                        <UserCheck className="w-3 h-3" /> Aktif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-500 border border-slate-300">
                        <UserX className="w-3 h-3" /> Non-Aktif
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500">
                    {new Date(u.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => handleOpenEdit(u)}
                      className="px-2.5 py-1 text-slate-600 hover:text-pertamina-blue hover:bg-blue-50 rounded-lg transition-colors border border-slate-200 text-xs font-semibold inline-flex items-center gap-1"
                      title="Edit Data User"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDeleteUser(u)}
                      className="px-2.5 py-1 text-pertamina-red hover:bg-pertamina-red hover:text-white rounded-lg transition-colors border border-pertamina-red/30 text-xs font-bold inline-flex items-center gap-1 shadow-xs"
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
      )}

      {/* Modal Add User */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Buatkan Akun Pengguna Baru (Administrator RU VI)">
        <form onSubmit={handleCreateUser} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Pilih Role Akses Sistem</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 font-extrabold focus:outline-none focus:border-pertamina-red"
            >
              <option value="Teknisi">Teknisi (Pengisi Form Checklist Lapangan)</option>
              <option value="Pekerja">Pekerja (Pemeriksa & Penyetuju Checklist)</option>
              <option value="Admin">Admin (Pengelola Master Sistem & Pengguna)</option>
            </select>
          </div>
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
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title={`Perbarui Akun @${editingUser?.username}`}>
        <form onSubmit={handleSaveEditUser} className="space-y-4">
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
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Role</label>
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
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Password Baru (Kosongkan bila tidak diubah)</label>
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
