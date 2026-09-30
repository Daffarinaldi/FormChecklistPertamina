import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Lock, User as UserIcon, AlertCircle,
  ArrowRight, Eye, EyeOff
} from 'lucide-react';

import pertaminaBgImage from '../../image/PertaminaBG.png';
import pertaminaLogo from '../../image/LogoPertamina.jpg';

export default function LoginPage() {
  const { login, loading, error } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(username, password);
    } catch {
      // Error ditangani AuthContext
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4 relative overflow-hidden">

      {/* Background Decoration */}
      <div className="absolute -top-32 -left-32 w-80 h-80 bg-red-100 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-blue-100 rounded-full blur-3xl" />

      {/* Card */}
      <div className="relative z-10 w-full max-w-4xl p-[2px] rounded-3xl bg-gradient-to-br from-red-600 to-blue-700 shadow-2xl">

        <div className="grid md:grid-cols-2 bg-white rounded-[22px] overflow-hidden">

          {/* LEFT - IMAGE */}
          <div className="relative min-h-[500px] overflow-hidden">

            <img
              src={pertaminaBgImage}
              alt="Pertamina Balongan"
              className="absolute inset-0 w-full h-full object-cover"
            />

            <div className="absolute inset-0 bg-gradient-to-br from-red-900/85 via-red-800/50 to-blue-950/80" />

            <div className="relative z-10 h-full p-8 flex flex-col justify-between text-white">

              {/* Logo */}
              <div className="flex items-center gap-3 bg-white rounded-xl p-2.5 w-fit shadow-lg">
                <img
                  src={pertaminaLogo}
                  alt="Pertamina"
                  className="w-8 h-8 object-contain"
                />
                <div>
                  <p className="text-[10px] font-bold text-red-600">
                    PT KILANG PERTAMINA
                  </p>
                  <p className="text-[10px] font-bold text-blue-700">
                    INTERNASIONAL
                  </p>
                </div>
              </div>

              {/* Information */}
              <div>
                <div className="flex gap-1.5 mb-4">
                  <span className="w-8 h-1 bg-red-500 rounded-full" />
                  <span className="w-5 h-1 bg-yellow-400 rounded-full" />
                  <span className="w-3 h-1 bg-green-400 rounded-full" />
                </div>

                <h1 className="text-3xl font-black leading-tight mb-3">
                  Sistem Form Checklist
                  <span className="block text-blue-200">
                    Kegiatan RU VI Balongan
                  </span>
                </h1>

                <p className="text-sm text-white/80 leading-relaxed">
                  Sistem digital untuk membantu proses checklist,
                  inspeksi, verifikasi, dan persetujuan kegiatan
                  fasilitas Kilang Balongan RU VI.
                </p>

                <div className="mt-5 pt-4 border-t border-white/20 text-xs text-white/70">
                  Standard K3 & Keandalan Operasional
                </div>
              </div>

            </div>
          </div>

          {/* RIGHT - LOGIN */}
          <div className="p-8 sm:p-10 flex items-center">

            <div className="w-full">

              {/* Header */}
              <div className="flex items-center gap-3 mb-7">
                <div className="p-2 bg-white border border-slate-200 rounded-xl shadow-sm">
                  <img
                    src={pertaminaLogo}
                    alt="Pertamina"
                    className="h-8 w-auto object-contain"
                  />
                </div>

                <div>
                  <p className="text-[10px] font-black text-red-600 uppercase">
                    Kilang Pertamina Internasional
                  </p>
                  <p className="text-xs text-slate-500">
                    RU VI Balongan - Form Checklist
                  </p>
                </div>
              </div>

              <h2 className="text-3xl font-black text-slate-900">
                Selamat Datang
              </h2>

              <p className="text-sm text-slate-500 mt-2 mb-7">
                Silakan masuk menggunakan akun Anda.
              </p>

              {/* Error */}
              {error && (
                <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs flex gap-2 items-center">
                  <AlertCircle className="w-4 h-4" />
                  <span>{error}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">

                {/* Username */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Username
                  </label>

                  <div className="relative">
                    <UserIcon className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />

                    <input
                      type="text"
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Masukkan username"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">
                    Password
                  </label>

                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />

                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-3 text-sm focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-3.5 text-slate-400 hover:text-red-600"
                    >
                      {showPassword
                        ? <EyeOff className="w-4 h-4" />
                        : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-red-600 to-blue-700 hover:from-red-700 hover:to-blue-800 text-white font-bold text-sm shadow-lg shadow-red-500/20 flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {loading ? 'Memverifikasi...' : 'Masuk ke Sistem'}
                  {!loading && <ArrowRight className="w-4 h-4" />}
                </button>

              </form>

              {/* Footer */}
              <div className="mt-7 pt-5 border-t border-slate-200 text-center">
                <p className="text-xs text-slate-500">
                  Akun Teknisi & Pekerja dikelola oleh{' '}
                  <span className="font-semibold text-red-600">
                    Administrator Kilang.
                  </span>
                </p>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
