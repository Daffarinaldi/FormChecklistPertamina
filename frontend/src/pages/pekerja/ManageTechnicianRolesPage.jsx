import React, { useState, useEffect } from 'react';
import { api } from '../../api';
import Modal from '../../components/Modal';
import {
  Wrench,
  UserCheck,
  Search,
  Layers,
  Info,
  CheckCircle2,
  Clock,
  ShieldCheck,
  FileCheck,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { BAGIAN_TEKNISI_OPTIONS, BAGIAN_TEKNISI_META } from '../../utils/constants';

export default function ManageTechnicianRolesPage() {
  const [technicians, setTechnicians] = useState([]);
  const [allForms, setAllForms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBagian, setFilterBagian] = useState('ALL');

  // Modal assign role
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTech, setSelectedTech] = useState(null);
  const [targetBagian, setTargetBagian] = useState(BAGIAN_TEKNISI_OPTIONS[0]);
  const [updating, setUpdating] = useState(false);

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
      // Filter only Teknisi
      const techOnly = usersData.filter((u) => u.role === 'Teknisi');
      setTechnicians(techOnly);
      setAllForms(formsData);
    } catch (err) {
      alert('Gagal memuat data personil teknisi');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAssignModal = (tech) => {
    setSelectedTech(tech);
    setTargetBagian(tech.bagianTeknisi || BAGIAN_TEKNISI_OPTIONS[0]);
    setIsModalOpen(true);
  };

  const handleSaveRole = async (e) => {
    e.preventDefault();
    if (!selectedTech) return;

    setUpdating(true);
    try {
      await api.assignTechnicianRole(selectedTech.id, {
        bagianTeknisi: targetBagian,
      });

      alert(
        `Role personil '${selectedTech.namaLengkap}' berhasil diperbarui menjadi '${targetBagian}'!`
      );
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.message || 'Gagal mengubah role bagian teknisi');
    } finally {
      setUpdating(false);
    }
  };

  const filteredTechs = technicians.filter((t) => {
    const matchSearch =
      t.namaLengkap?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.bagianTeknisi && t.bagianTeknisi.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchBagian =
      filterBagian === 'ALL' ||
      (filterBagian === 'NONE' && !t.bagianTeknisi) ||
      t.bagianTeknisi === filterBagian;

    return matchSearch && matchBagian;
  });

  // Calculate counts per bagian
  const countsPerBagian = BAGIAN_TEKNISI_OPTIONS.reduce((acc, curr) => {
    acc[curr] = technicians.filter((t) => t.bagianTeknisi === curr).length;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-pertamina-blue p-6 rounded-2xl border border-pertamina-blue-dark border-l-4 border-l-pertamina-red flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md shadow-pertamina-blue/20">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-pertamina-red text-white">
              RU VI BALONGAN
            </span>
            <span className="text-xs text-blue-100 font-bold uppercase tracking-wider">
              Pekerja Penilai & Koordinator Operasi
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">
            Penugasan & Pembagian Role Teknisi Lapangan
          </h2>
          <p className="text-xs text-blue-100 mt-1 max-w-2xl">
            Sebagai Pekerja Penilai, Anda dapat memberikan dan menyesuaikan divisi teknisi ke dalam 8 bidang spesialisasi kilang (<em>Proses, Mekanikal, Instrumen & Kontrol, Elektrikal, Inspeksi, Laboratorium, HSSE, Utility</em>).
          </p>
        </div>

        <div className="bg-white/10 p-3.5 rounded-xl border border-white/20 text-white text-xs shrink-0 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-pertamina-red text-white shadow-sm">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] text-white/80 font-bold uppercase">Total Teknisi</div>
            <div className="text-xl font-black">{technicians.length} Personil</div>
          </div>
        </div>
      </div>

      {/* Info Notice */}
      <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 text-xs text-slate-800 flex items-start sm:items-center gap-3 shadow-sm">
        <Info className="w-5 h-5 text-pertamina-blue shrink-0 mt-0.5 sm:mt-0" />
        <div className="leading-relaxed">
          <strong>Hak Kelola Pekerja:</strong> Pekerja dapat membagi dan memperbarui spesialisasi teknisi lapangan sesuai alur rotasi operasional. Batasan form checklist tertentu dikonfigurasi oleh <strong>Admin Kilang</strong>.
        </div>
      </div>

      {/* Bagian distribution pills / summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {BAGIAN_TEKNISI_OPTIONS.map((opt) => {
          const count = countsPerBagian[opt] || 0;
          const meta = BAGIAN_TEKNISI_META[opt];
          const isSelected = filterBagian === opt;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => setFilterBagian(isSelected ? 'ALL' : opt)}
              className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-pertamina-blue text-white border-pertamina-blue shadow-sm'
                  : 'bg-white border-slate-200 hover:border-pertamina-blue hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between w-full">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isSelected ? 'bg-pertamina-yellow' : meta?.dotColor || 'bg-slate-400'
                  }`}
                />
                <span
                  className={`text-xs font-black ${
                    isSelected ? 'text-white' : 'text-slate-800'
                  }`}
                >
                  {count}
                </span>
              </div>
              <div
                className={`text-[10px] font-bold mt-2 leading-tight line-clamp-1 ${
                  isSelected ? 'text-blue-100' : 'text-slate-600'
                }`}
                title={opt}
              >
                {opt}
              </div>
            </button>
          );
        })}
      </div>

      {/* Search Bar & Filter */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">Filter:</span>
          <select
            value={filterBagian}
            onChange={(e) => setFilterBagian(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:border-pertamina-blue"
          >
            <option value="ALL">Semua Bagian ({technicians.length})</option>
            {BAGIAN_TEKNISI_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt} ({countsPerBagian[opt] || 0})
              </option>
            ))}
            <option value="NONE">
              Belum Ditugaskan ({technicians.filter((t) => !t.bagianTeknisi).length})
            </option>
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama atau username teknisi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-pertamina-blue focus:bg-white transition-all placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Technician Table */}
      {loading ? (
        <div className="py-16 text-center">
          <div className="w-10 h-10 border-4 border-pertamina-blue border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-bold text-slate-600">Memuat daftar teknisi...</p>
        </div>
      ) : filteredTechs.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 text-slate-500 text-sm shadow-sm">
          {searchTerm || filterBagian !== 'ALL'
            ? 'Tidak ada teknisi yang sesuai dengan filter pencarian.'
            : 'Belum ada akun teknisi terdaftar dalam sistem.'}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 border-t-2 border-t-pertamina-blue overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-slate-700 font-bold uppercase tracking-wider text-[11px] border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">ID</th>
                  <th className="py-3.5 px-4">Nama Teknisi</th>
                  <th className="py-3.5 px-4">Username Login</th>
                  <th className="py-3.5 px-4">Role Bagian Saat Ini</th>
                  <th className="py-3.5 px-4">Akses Form Lapangan</th>
                  <th className="py-3.5 px-4">Status Akun</th>
                  <th className="py-3.5 px-4 text-right">Aksi Pekerja</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTechs.map((t) => {
                  const meta = BAGIAN_TEKNISI_META[t.bagianTeknisi];
                  const hasCustomForms = !!t.allowedFormIds;
                  const allowedCount = t.allowedFormIds
                    ? t.allowedFormIds.split(/[,;\s]+/).filter(Boolean).length
                    : allForms.length;

                  return (
                    <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-400">#{t.id}</td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{t.namaLengkap}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600">@{t.username}</td>
                      <td className="py-3.5 px-4">
                        {t.bagianTeknisi ? (
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${
                              meta?.color || 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            <span className={`w-2 h-2 rounded-full ${meta?.dotColor || 'bg-slate-500'}`} />
                            {t.bagianTeknisi}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            Belum Ditugaskan
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {hasCustomForms ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-pertamina-blue border border-blue-200">
                            <FileCheck className="w-3 h-3 text-pertamina-blue" />
                            {allowedCount} Form Khusus
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Semua Form
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        {t.isActive ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-pertamina-blue">
                            <UserCheck className="w-3 h-3" /> Aktif
                          </span>
                        ) : (
                          <span className="text-[11px] font-bold text-slate-400">Non-Aktif</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenAssignModal(t)}
                          className="bg-pertamina-blue hover:bg-pertamina-blue-dark text-white font-extrabold px-3 py-1.5 rounded-xl text-xs inline-flex items-center gap-1.5 shadow-sm transition-all"
                        >
                          <Wrench className="w-3.5 h-3.5 text-pertamina-yellow" />
                          <span>Beri Role Bagian</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Beri Role ke Teknisi */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Beri Role Spesialisasi: ${selectedTech?.namaLengkap || ''}`}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveRole} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400 font-bold uppercase">Personil Teknisi</div>
              <div className="text-sm font-extrabold text-slate-900">{selectedTech?.namaLengkap}</div>
              <div className="text-xs text-slate-500 font-mono">@{selectedTech?.username}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-slate-400 font-bold uppercase">Bagian Saat Ini</div>
              <div className="text-xs font-bold text-pertamina-blue">
                {selectedTech?.bagianTeknisi || 'Belum Ditugaskan'}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Pilih Role Bagian Spesialisasi Baru:
            </label>
            <div className="space-y-2">
              {BAGIAN_TEKNISI_OPTIONS.map((opt) => {
                const meta = BAGIAN_TEKNISI_META[opt];
                const isChecked = targetBagian === opt;

                return (
                  <label
                    key={opt}
                    onClick={() => setTargetBagian(opt)}
                    className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-blue-50/80 border-pertamina-blue shadow-xs'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="roleBagian"
                      value={opt}
                      checked={isChecked}
                      onChange={() => setTargetBagian(opt)}
                      className="mt-1 accent-pertamina-blue"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-900">{opt}</span>
                        <span className={`w-2 h-2 rounded-full ${meta?.dotColor || 'bg-slate-400'}`} />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        {meta?.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200">
            <button
              type="button"
              disabled={updating}
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={updating}
              className="px-5 py-2.5 rounded-xl bg-pertamina-blue hover:bg-pertamina-blue-dark text-xs font-black text-white shadow-md shadow-pertamina-blue/30 transition-all flex items-center gap-1.5"
            >
              {updating ? 'Menyimpan...' : 'Simpan Penugasan Role'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
