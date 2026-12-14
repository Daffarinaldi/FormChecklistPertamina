import React, { useState, useRef, useEffect } from 'react';
import { Plus, Layers, Trash2, Tag, X, AlertTriangle } from 'lucide-react';
import { api } from '../api';
import { useConfirm } from '../context/ConfirmDialogContext';
import { getSpecialtyColors } from '../utils/constants';

export default function TechnicianSpecialtyManager({ specialties, onChanged }) {
  const confirm = useConfirm();
  const [saving, setSaving] = useState(false);

  // Modal tambah
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const inputRef = useRef(null);

  // Fokus ke input saat modal terbuka
  useEffect(() => {
    if (isModalOpen) {
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setNewName('');
    }
  }, [isModalOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    if (!trimmedName) return;

    setSaving(true);
    try {
      await api.createTechnicianSpecialty(trimmedName);
      setIsModalOpen(false);
      await onChanged('added');
      alert(`Spesialisasi "${trimmedName}" berhasil ditambahkan.`);
    } catch (error) {
      alert(error.message || 'Gagal menambahkan spesialisasi.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (specialty) => {
    const confirmed = await confirm({
      title: 'Hapus Spesialisasi?',
      message: `Hapus spesialisasi "${specialty}"? Spesialisasi yang masih dipakai akun Teknisi/Pekerja, form, atau jadwal tidak dapat dihapus.`,
      confirmLabel: 'Ya, Hapus',
      variant: 'danger',
    });
    if (!confirmed) return;

    setSaving(true);
    try {
      const result = await api.deleteTechnicianSpecialty(specialty);
      await onChanged('deleted');
      alert(result.message || `Spesialisasi "${specialty}" berhasil dihapus.`);
    } catch (error) {
      alert(error.message || 'Gagal menghapus spesialisasi.');
    } finally {
      setSaving(false);
    }
  };

  const previewColors = getSpecialtyColors();

  return (
    <>
      {/* ── Card Utama ── */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Top accent stripe */}
        <div className="h-[3px] w-full" style={{ background: 'linear-gradient(90deg, #002C6C 0%, #ED1B2D 50%, #FFC72C 100%)' }} />

        <div className="p-5">
          {/* Header row */}
          <div className="flex items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-3">
              <div
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md"
                style={{ background: 'linear-gradient(135deg, #002C6C, #1a4a9e)' }}
              >
                <Layers className="w-[18px] h-[18px] text-white" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 leading-tight">
                  Kelola Spesialisasi
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Spesialisasi untuk akun Teknisi dan Pekerja
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* Tombol Tambah — membuka modal */}
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white transition-all shadow-md hover:shadow-lg active:scale-95"
                style={{ background: 'linear-gradient(135deg, #002C6C, #1a4a9e)' }}
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Spesialisasi
              </button>
            </div>
          </div>

          {/* Daftar tag spesialisasi */}
          {specialties.length > 0 ? (
            <div className="flex flex-wrap gap-2 mb-4">
              {specialties.map((specialty) => {
                const colors = getSpecialtyColors();

                return (
                  <div
                    key={specialty}
                    className={`inline-flex items-center gap-1.5 rounded-xl border py-1.5 pl-3 pr-1.5 transition-colors ${colors.color}`}
                  >
                    {/* Dot */}
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${colors.dotColor}`} />

                    {/* Label */}
                    <span className="text-xs font-bold">
                      {specialty}
                    </span>

                    {/* Tombol hapus */}
                    <button
                      type="button"
                      onClick={() => handleDelete(specialty)}
                      disabled={saving}
                      title={`Hapus spesialisasi ${specialty}`}
                      aria-label={`Hapus spesialisasi ${specialty}`}
                      className="ml-0.5 inline-flex h-5 w-5 items-center justify-center rounded-md border border-transparent transition-colors disabled:cursor-not-allowed disabled:text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 py-5 mb-4 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/60">
              <Layers className="w-6 h-6 text-slate-300" />
              <p className="text-xs font-semibold text-slate-400">
                Belum ada spesialisasi. Klik "Tambah Spesialisasi" untuk memulai.
              </p>
            </div>
          )}

        </div>
      </section>

      {/* ── Modal Tambah Spesialisasi ── */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(2, 10, 30, 0.65)', backdropFilter: 'blur(4px)' }}
          onClick={(e) => { if (e.target === e.currentTarget) setIsModalOpen(false); }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-slate-200 overflow-hidden">
            {/* Modal top accent */}
            <div className="h-[3px] w-full grid grid-cols-2">
              <div className="bg-pertamina-red h-full" />
              <div className="bg-pertamina-blue h-full" />
            </div>

            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shadow"
                  style={{ background: 'linear-gradient(135deg, #002C6C, #1a4a9e)' }}
                >
                  <Plus className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900 leading-tight">
                    Tambah Spesialisasi Baru
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Masukkan spesialisasi untuk akun Teknisi dan Pekerja
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Input nama spesialisasi */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  Nama Spesialisasi
                  <span className="text-pertamina-red ml-0.5">*</span>
                </label>
                <div className="relative">
                  <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    ref={inputRef}
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    maxLength={100}
                    placeholder="Contoh: Teknologi Informasi"
                    aria-label="Nama spesialisasi baru"
                    className="w-full pl-9 pr-4 py-2.5 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:border-pertamina-blue focus:bg-white focus:ring-2 focus:ring-pertamina-blue/10 transition-all placeholder:text-slate-400"
                  />
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  Maks. 100 karakter. Spesialisasi tersedia untuk akun Teknisi/Pekerja, form, dan jadwal.
                </p>
              </div>

              {/* Preview tag */}
              {newName.trim() && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">
                    Preview Tag
                  </p>
                  <div
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold ${previewColors.color}`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${previewColors.dotColor}`}
                    />
                    {newName.trim()}
                  </div>
                </div>
              )}

              {/* Info peringatan */}
              <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-amber-700 leading-relaxed">
                  Pastikan nama spesialisasi belum ada sebelumnya dan sesuai dengan bagian operasional di lapangan.
                </p>
              </div>

              {/* Footer buttons */}
              <div className="flex justify-end gap-2.5 pt-1 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={saving}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving || !newName.trim()}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-black text-white shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    background: saving || !newName.trim()
                      ? '#94a3b8'
                      : 'linear-gradient(135deg, #002C6C, #1a4a9e)',
                    boxShadow: saving || !newName.trim() ? 'none' : '0 4px 14px rgba(0,44,108,0.35)',
                  }}
                >
                  <Plus className="w-3.5 h-3.5" />
                  {saving ? 'Menyimpan...' : 'Simpan Spesialisasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
