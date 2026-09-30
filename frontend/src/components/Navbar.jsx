import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LogOut,
  User as UserIcon,
  ShieldCheck,
  Wrench,
  ClipboardCheck,
} from 'lucide-react';

import pertaminaLogo from '../image/LogoPertamina.jpg';

export default function Navbar() {
  const { user, logout } = useAuth();

  const getRoleBadge = (role) => {
    switch (role) {
      case 'Admin':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200">
            <ShieldCheck className="w-3 h-3" />
            Admin
          </span>
        );

      case 'Teknisi':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-200">
            <Wrench className="w-3 h-3" />
            Teknisi
          </span>
        );

      case 'Pekerja':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-200">
            <ClipboardCheck className="w-3 h-3" />
            Pekerja
          </span>
        );

      default:
        return (
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
            {role}
          </span>
        );
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">

      {/* ================= AKSEN ATAS ================= */}
      <div className="h-1 w-full flex">
        <div className="w-1/2 bg-pertamina-red" />
        <div className="w-1/2 bg-pertamina-blue" />
      </div>

      {/* ================= NAVBAR ================= */}
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">

          {/* ================= LOGO & BRAND ================= */}
          <div className="flex items-center gap-4">

            {/* Logo Pertamina */}
            <div className="h-12 px-2.5 py-1.5 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center justify-center">
              <img
                src={pertaminaLogo}
                alt="Logo Pertamina"
                className="h-full w-auto object-contain"
              />
            </div>

            {/* Brand */}
            <div>
              <div className="flex items-center gap-2">

                <span className="font-black text-xl tracking-wide text-slate-900">
                  PERTAMINA
                </span>

                <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-wide bg-red-50 text-red-600 px-2.5 py-1 rounded border border-red-200">
                  RU VI Balongan
                </span>

              </div>

              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Sistem Form Checklist Kegiatan Lapangan
              </p>
            </div>

          </div>

          {/* ================= USER AREA ================= */}
          {user && (
            <div className="flex items-center gap-4">

              {/* USER PROFILE */}
              <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200">

                {/* Avatar */}
                <div className="w-9 h-9 rounded-full bg-pertamina-blue flex items-center justify-center text-white font-bold text-sm shadow-sm">
                  {user.namaLengkap ? (
                    user.namaLengkap.charAt(0).toUpperCase()
                  ) : (
                    <UserIcon className="w-4 h-4" />
                  )}
                </div>

                {/* User Information */}
                <div className="hidden sm:block text-left">

                  <div className="text-xs font-bold text-slate-900 leading-tight max-w-[180px] truncate">
                    {user.namaLengkap}
                  </div>

                  <div className="mt-1">
                    {getRoleBadge(user.role || user.Role)}
                  </div>

                </div>

              </div>

              {/* ================= LOGOUT ================= */}
              <button
                onClick={logout}
                title="Keluar dari Sistem"
                className="
                  p-3
                  text-slate-400
                  hover:text-red-600
                  hover:bg-red-50
                  rounded-xl
                  transition-all
                  border border-transparent
                  hover:border-red-200
                "
              >
                <LogOut className="w-5 h-5" />
              </button>

            </div>
          )}

        </div>
      </div>

    </header>
  );
}