import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Wrench, ClipboardCheck, ArrowRight } from 'lucide-react';

export default function SwitchRoleModal({ isOpen, onClose }) {
  const { setUser } = useAuth();
  const [users, setUsers] = useState([]);

  useEffect(() => {
    if (isOpen) {
      api.getUsers().then((res) => setUsers(res)).catch(() => {});
    }
  }, [isOpen]);

  const handleSelectUser = (u) => {
    const formatted = {
      id: u.id,
      username: u.username,
      namaLengkap: u.namaLengkap,
      role: u.role,
      bagianTeknisi: u.bagianTeknisi,
      allowedFormIds: u.allowedFormIds,
      isActive: u.isActive,
    };
    setUser(formatted);
    localStorage.setItem('pertamina_user', JSON.stringify(formatted));
    onClose();
  };

  const getRoleBadgeStyle = (role) => {
    switch (role) {
      case 'Admin':
        return {
          icon: <ShieldCheck className="w-5 h-5 text-pertamina-red" />,
          box: 'bg-red-50 border-red-200',
          tag: 'bg-red-50 text-pertamina-red border border-red-200',
        };
      case 'Teknisi':
        return {
          icon: <Wrench className="w-5 h-5 text-pertamina-blue" />,
          box: 'bg-blue-50 border-blue-200',
          tag: 'bg-blue-50 text-pertamina-blue border border-blue-200',
        };
      case 'Pekerja':
        return {
          icon: <ClipboardCheck className="w-5 h-5 text-pertamina-blue" />,
          box: 'bg-blue-50 border-blue-200',
          tag: 'bg-blue-50 text-pertamina-blue border border-blue-200',
        };
      default:
        return {
          icon: null,
          box: 'bg-slate-100 border-slate-200',
          tag: 'bg-slate-100 text-slate-700',
        };
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Switch User / Role Penguji" maxWidth="max-w-xl">
      <div className="space-y-4">
        <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
          Mode pengujian cepat: Pilih akun di bawah ini untuk beralih tampilan role secara instan:
        </p>

        <div className="space-y-2">
          {users.map((u) => {
            const style = getRoleBadgeStyle(u.role);
            return (
              <button
                key={u.id}
                onClick={() => handleSelectUser(u)}
                className="w-full p-3.5 rounded-xl border border-slate-200 hover:border-pertamina-blue hover:bg-blue-50/40 flex items-center justify-between text-left transition-all group shadow-sm hover:shadow"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl border ${style.box}`}>
                    {style.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm group-hover:text-pertamina-blue transition-colors">{u.namaLengkap}</h4>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${style.tag}`}>{u.role}</span>
                      {u.bagianTeknisi && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-pertamina-blue border border-blue-200">
                          {u.bagianTeknisi}
                        </span>
                      )}
                      <span className="text-xs text-slate-400">@{u.username}</span>
                    </div>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-pertamina-blue transition-all group-hover:translate-x-1" />
              </button>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
