import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../api';
import Modal from '../../components/Modal';
import { useConfirm } from '../../context/ConfirmDialogContext';
import { useAuth } from '../../context/AuthContext';
import {
  UserCheck,
  Search,
  Info,
  FileCheck,
  Users,
  Shield,
  Clock,
  Zap,
} from 'lucide-react';

export default function ManageTechnicianRolesPage() {
  const confirm = useConfirm();
  const { user } = useAuth();
  const userId = user?.Id || user?.id;
  const userSpecialty = (user?.BagianTeknisi || user?.bagianTeknisi || '').trim();
  const [technicians, setTechnicians] = useState([]);
  const [allForms, setAllForms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search
  const [searchTerm, setSearchTerm] = useState('');

  // Modal assign role
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTech, setSelectedTech] = useState(null);
  const [targetBagian, setTargetBagian] = useState('');
  const [updating, setUpdating] = useState(false);
  const visibleSpecialties = userSpecialty ? [userSpecialty] : [];

  const loadData = useCallback(async () => {
    try {
      const [techniciansData, formsData] = await Promise.all([
        api.getAssignableTechnicians(userId, userSpecialty),
        api.getForms(true),
      ]);
      setTechnicians(
        (techniciansData || []).filter((technician) => technician.bagianTeknisi === userSpecialty)
      );
      setAllForms(formsData);
      setTargetBagian(userSpecialty);
    } catch (err) {
      alert(err.message || 'Gagal memuat data personil teknisi');
    } finally {
      setLoading(false);
    }
  }, [userId, userSpecialty]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenAssignModal = async (tech) => {
    const confirmed = await confirm({
      title: 'Konfirmasi penugasan teknisi',
      message: `Tetapkan ${tech.namaLengkap} pada spesialisasi ${userSpecialty}?`,
      confirmLabel: 'Ya, lanjutkan',
      variant: 'primary',
    });
    if (!confirmed) return;

    setSelectedTech(tech);
    setTargetBagian(userSpecialty);
    setIsModalOpen(true);
  };

  const handleSaveRole = async (e) => {
    e.preventDefault();
    if (!selectedTech) return;
    if (!targetBagian) return alert('Pilih spesialisasi Teknisi terlebih dahulu');

    setUpdating(true);
    try {
      await api.assignTechnicianRole(selectedTech.id, {
        bagianTeknisi: targetBagian,
        assignedByUserId: userId,
      });
      alert(
        `Role personil '${selectedTech.namaLengkap}' berhasil ditetapkan pada spesialisasi '${targetBagian}'!`
      );
      setIsModalOpen(false);
      await loadData();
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

    return matchSearch;
  });

  // Color palette for specialties
  const tagColors = [
    { bg: '#eff6ff', border: '#93c5fd', text: '#1d4ed8', glow: 'rgba(59,130,246,0.15)' },
    { bg: '#f0fdf4', border: '#86efac', text: '#15803d', glow: 'rgba(34,197,94,0.15)' },
    { bg: '#fdf4ff', border: '#d8b4fe', text: '#7e22ce', glow: 'rgba(168,85,247,0.15)' },
    { bg: '#fff7ed', border: '#fdba74', text: '#c2410c', glow: 'rgba(249,115,22,0.15)' },
    { bg: '#f0fdfa', border: '#5eead4', text: '#0f766e', glow: 'rgba(20,184,166,0.15)' },
    { bg: '#fefce8', border: '#fcd34d', text: '#92400e', glow: 'rgba(234,179,8,0.15)' },
    { bg: '#fff1f2', border: '#fda4af', text: '#be123c', glow: 'rgba(244,63,94,0.15)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* ── Hero Header ── */}
      <div
        style={{
          background: 'linear-gradient(135deg, #001e4d 0%, #002C6C 50%, #003580 100%)',
          borderRadius: '20px',
          padding: '28px 28px',
          position: 'relative',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0,44,108,0.35)',
        }}
      >
        {/* Background decorative circles */}
        <div style={{
          position: 'absolute', top: '-40px', right: '-40px',
          width: '200px', height: '200px', borderRadius: '50%',
          background: 'rgba(255,255,255,0.03)', pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: '-60px', left: '30%',
          width: '160px', height: '160px', borderRadius: '50%',
          background: 'rgba(237,27,45,0.08)', pointerEvents: 'none',
        }} />

        {/* Accent stripe */}
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0,
          width: '4px',
          background: 'linear-gradient(180deg, #ED1B2D 0%, #FFC72C 100%)',
          borderRadius: '20px 0 0 20px',
        }} />

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '20px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <span style={{
                padding: '3px 10px',
                borderRadius: '20px',
                background: '#ED1B2D',
                color: 'white',
                fontSize: '10px',
                fontWeight: 800,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}>
                RU VI BALONGAN
              </span>
              <span style={{
                fontSize: '11px',
                color: 'rgba(255,255,255,0.65)',
                fontWeight: 600,
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
              }}>
                Pekerja Penilai & Koordinator Operasi
              </span>
            </div>
            <h2 style={{
              fontSize: '22px',
              fontWeight: 900,
              color: 'white',
              margin: 0,
              letterSpacing: '-0.02em',
              lineHeight: 1.2,
            }}>
              Penugasan & Pembagian Role Teknisi
            </h2>
            <p style={{
              fontSize: '12px',
              color: 'rgba(255,255,255,0.6)',
              marginTop: '8px',
              marginBottom: 0,
              maxWidth: '520px',
              lineHeight: 1.6,
            }}>
              Kelola penugasan teknisi pada spesialisasi {userSpecialty || 'Anda'}. Daftar hanya menampilkan teknisi aktif yang sesuai dengan spesialisasi Anda.
            </p>
          </div>

          {/* Stats pills */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{
              background: 'rgba(255,255,255,0.08)',
              backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: '14px',
              padding: '12px 18px',
              textAlign: 'center',
              minWidth: '90px',
            }}>
              <div style={{ fontSize: '24px', fontWeight: 900, color: 'white', lineHeight: 1 }}>
                {technicians.length}
              </div>
              <div style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', fontWeight: 700, marginTop: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Sesuai Spesialisasi
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Info Notice ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px',
          padding: '14px 18px',
          borderRadius: '14px',
          background: 'linear-gradient(135deg, #eff6ff, #f0f4ff)',
          border: '1px solid #bfdbfe',
          boxShadow: '0 1px 4px rgba(0,44,108,0.06)',
        }}
      >
        <div style={{
          width: '32px', height: '32px', borderRadius: '8px',
          background: 'linear-gradient(135deg, #002C6C, #1a4a9e)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 3px 10px rgba(0,44,108,0.25)',
        }}>
          <Info style={{ width: '15px', height: '15px', color: 'white' }} />
        </div>
        <div style={{ fontSize: '12px', color: '#1e3a5f', lineHeight: 1.6 }}>
          <strong style={{ color: '#002C6C' }}>Batas penugasan:</strong> Anda hanya dapat melihat dan menetapkan role teknisi pada spesialisasi <strong>{userSpecialty || 'yang ditetapkan untuk akun Anda'}</strong>. Pengelolaan daftar spesialisasi dilakukan oleh Admin.
        </div>
      </div>

      {/* ── Search & Filter Bar ── */}
      <div
        style={{
          background: 'white',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          padding: '14px 18px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
        }}
      >
        <div style={{ position: 'relative', flex: '0 1 300px', minWidth: '200px' }}>
          <Search style={{
            position: 'absolute', left: '12px', top: '50%',
            transform: 'translateY(-50%)', width: '14px', height: '14px',
            color: '#94a3b8',
          }} />
          <input
            type="text"
            placeholder="Cari nama atau username teknisi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              paddingLeft: '36px',
              paddingRight: '12px',
              paddingTop: '8px',
              paddingBottom: '8px',
              fontSize: '12px',
              background: '#f8fafc',
              border: '1.5px solid #e2e8f0',
              borderRadius: '10px',
              outline: 'none',
              color: '#1e293b',
              fontFamily: 'inherit',
              transition: 'all 0.2s',
              boxSizing: 'border-box',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#002C6C';
              e.target.style.background = 'white';
              e.target.style.boxShadow = '0 0 0 3px rgba(0,44,108,0.08)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#e2e8f0';
              e.target.style.background = '#f8fafc';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>

        {searchTerm && (
          <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>
            {filteredTechs.length} hasil ditemukan
          </div>
        )}
      </div>

      {/* ── Technician Table ── */}
      {loading ? (
        <div style={{ padding: '64px 0', textAlign: 'center' }}>
          <div style={{
            width: '44px', height: '44px',
            border: '3px solid #002C6C',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
            margin: '0 auto 12px',
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <p style={{ fontSize: '13px', fontWeight: 700, color: '#64748b', margin: 0 }}>
            Memuat daftar teknisi...
          </p>
        </div>
      ) : filteredTechs.length === 0 ? (
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '56px',
          textAlign: 'center',
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
        }}>
          <Users style={{ width: '40px', height: '40px', color: '#cbd5e1', margin: '0 auto 12px' }} />
          <p style={{ fontSize: '14px', color: '#64748b', fontWeight: 600, margin: 0 }}>
            {searchTerm
              ? 'Tidak ada teknisi yang sesuai dengan filter.'
              : `Belum ada teknisi aktif pada spesialisasi ${userSpecialty || 'Anda'}.`}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 border-t-2 border-t-pertamina-blue overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50/80 text-slate-700 font-bold border-b border-slate-200 uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Nama Teknisi</th>
                  <th className="py-3 px-4">Username Login</th>
                  <th className="py-3 px-4">Spesialisasi Saat Ini</th>
                  <th className="py-3 px-4">Form Spesialisasi</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTechs.map((t) => {
                  const availableFormCount = allForms.filter(
                    (form) => !form.bagianTeknisi || form.bagianTeknisi === t.bagianTeknisi
                  ).length;

                  const colorIdx = visibleSpecialties.indexOf(t.bagianTeknisi);
                  const c = colorIdx >= 0 ? tagColors[colorIdx % tagColors.length] : null;

                  return (
                    <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* ID */}
                      <td className="py-3.5 px-4 font-mono font-bold text-pertamina-blue">
                        #{t.id}
                      </td>

                      {/* Nama */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-black text-white text-xs"
                            style={{ background: 'linear-gradient(135deg, #002C6C, #1a4a9e)' }}
                          >
                            {t.namaLengkap?.charAt(0)?.toUpperCase() || '?'}
                          </div>
                          <span className="font-bold text-slate-900">{t.namaLengkap}</span>
                        </div>
                      </td>

                      {/* Username */}
                      <td className="py-3.5 px-4 font-mono text-slate-600">
                        @{t.username}
                      </td>

                      {/* Role Bagian */}
                      <td className="py-3.5 px-4">
                        {t.bagianTeknisi && c ? (
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border"
                            style={{ background: c.bg, borderColor: c.border, color: c.text }}
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ background: c.text }}
                            />
                            {t.bagianTeknisi}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            <Clock className="w-3 h-3" />
                            Belum Ditugaskan
                          </span>
                        )}
                      </td>

                      {/* Form Count */}
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-50 text-slate-600 border border-slate-200">
                          <FileCheck className="w-3 h-3 text-pertamina-green" />
                          {availableFormCount} Form
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleOpenAssignModal(t)}
                          className="bg-pertamina-blue hover:bg-pertamina-blue-dark text-white font-bold px-3 py-1.5 rounded-xl text-xs inline-flex items-center gap-1.5 transition-colors shadow-sm"
                        >
                          <Zap className="w-3.5 h-3.5" />
                          Beri Role Bagian
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Table footer count */}
          <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/80 flex items-center justify-end gap-1.5">
            <Users className="w-3 h-3 text-slate-400" />
            <span className="text-[11px] text-slate-500 font-semibold">
              Menampilkan {filteredTechs.length} dari {technicians.length} teknisi
            </span>
          </div>
        </div>
      )}

      {/* ── Modal Assign Role ── */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`Penugasan Role Teknisi: ${selectedTech?.namaLengkap || ''}`}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveRole} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Tech info card */}
          <div
            style={{
              padding: '16px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #f8faff, #eff6ff)',
              border: '1.5px solid #bfdbfe',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #002C6C, #1a4a9e)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(0,44,108,0.3)',
                flexShrink: 0,
              }}>
                <span style={{ fontSize: '17px', fontWeight: 900, color: 'white' }}>
                  {selectedTech?.namaLengkap?.charAt(0)?.toUpperCase() || '?'}
                </span>
              </div>
              <div>
                <div style={{ fontSize: '9px', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                  Personil Teknisi
                </div>
                <div style={{ fontSize: '14px', fontWeight: 800, color: '#0f172a', lineHeight: 1.3 }}>
                  {selectedTech?.namaLengkap}
                </div>
                <div style={{ fontSize: '12px', fontFamily: 'monospace', color: '#475569' }}>
                  @{selectedTech?.username}
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: '9px', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                Spesialisasi Saat Ini
              </div>
              <div style={{
                marginTop: '4px',
                display: 'inline-flex', alignItems: 'center', gap: '5px',
                padding: '4px 10px',
                borderRadius: '8px',
                background: selectedTech?.bagianTeknisi ? '#eff6ff' : '#fef3c7',
                border: `1.5px solid ${selectedTech?.bagianTeknisi ? '#bfdbfe' : '#fcd34d'}`,
                fontSize: '11px', fontWeight: 700,
                color: selectedTech?.bagianTeknisi ? '#1d4ed8' : '#92400e',
              }}>
                {selectedTech?.bagianTeknisi || 'Belum Ditugaskan'}
              </div>
            </div>
          </div>

          {/* Role selector */}
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#374151', marginBottom: '10px' }}>
              Spesialisasi yang ditugaskan:
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {visibleSpecialties.map((opt, idx) => {
                const isChecked = targetBagian === opt;
                const c = tagColors[idx % tagColors.length];

                return (
                  <label
                    key={opt}
                    onClick={() => setTargetBagian(opt)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px 16px',
                      borderRadius: '12px',
                      border: `2px solid ${isChecked ? c.text : '#e2e8f0'}`,
                      background: isChecked ? c.bg : 'white',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      boxShadow: isChecked ? `0 0 0 3px ${c.glow}` : '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                    onMouseEnter={(e) => {
                      if (!isChecked) {
                        e.currentTarget.style.borderColor = c.border;
                        e.currentTarget.style.background = c.bg;
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isChecked) {
                        e.currentTarget.style.borderColor = '#e2e8f0';
                        e.currentTarget.style.background = 'white';
                      }
                    }}
                  >
                    <div style={{
                      width: '18px', height: '18px', borderRadius: '50%',
                      border: `2px solid ${isChecked ? c.text : '#cbd5e1'}`,
                      background: isChecked ? c.text : 'white',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                      transition: 'all 0.2s',
                    }}>
                      {isChecked && (
                        <div style={{
                          width: '7px', height: '7px', borderRadius: '50%',
                          background: 'white',
                        }} />
                      )}
                    </div>
                    <input
                      type="radio"
                      name="roleBagian"
                      value={opt}
                      checked={isChecked}
                      onChange={() => setTargetBagian(opt)}
                      style={{ display: 'none' }}
                    />
                    <span style={{
                      fontSize: '13px', fontWeight: 700,
                      color: isChecked ? c.text : '#374151',
                      transition: 'color 0.2s',
                    }}>
                      {opt}
                    </span>
                    {isChecked && (
                      <Shield style={{ width: '13px', height: '13px', color: c.text, marginLeft: 'auto' }} />
                    )}
                  </label>
                );
              })}
            </div>
          </div>

          {/* Footer buttons */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px',
              paddingTop: '16px',
              borderTop: '1px solid #f1f5f9',
            }}
          >
            <button
              type="button"
              disabled={updating}
              onClick={() => setIsModalOpen(false)}
              style={{
                padding: '10px 20px',
                borderRadius: '10px',
                border: '1.5px solid #e2e8f0',
                background: 'white',
                fontSize: '12px',
                fontWeight: 700,
                color: '#475569',
                cursor: 'pointer',
                transition: 'all 0.2s',
                fontFamily: 'inherit',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#f8fafc'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'white'; }}
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={updating}
              style={{
                padding: '10px 24px',
                borderRadius: '10px',
                background: updating
                  ? '#94a3b8'
                  : 'linear-gradient(135deg, #002C6C, #1a4a9e)',
                color: 'white',
                fontSize: '12px',
                fontWeight: 800,
                border: 'none',
                cursor: updating ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                boxShadow: updating ? 'none' : '0 4px 14px rgba(0,44,108,0.35)',
                transition: 'all 0.2s',
                fontFamily: 'inherit',
              }}
            >
              <UserCheck style={{ width: '14px', height: '14px' }} />
              {updating ? 'Menyimpan...' : 'Simpan Penugasan Role'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
