import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FileCheck,
  Users,
  History,
  FilePlus,
  Clock,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  CalendarDays
} from 'lucide-react';
import pertaminaLogo from '../image/LogoPertamina.jpg';

export default function Sidebar({ activeTab, setActiveTab }) {
  const { user } = useAuth();
  if (!user) return null;

  const role = user.Role || user.role;

  let menuItems = [];

  if (role === 'Admin') {
    menuItems = [
      { id: 'admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'admin-forms', label: 'Master Form Checklist', icon: FileCheck },
      { id: 'admin-schedules', label: 'Jadwal & Reminder Bulanan', icon: CalendarDays },
      { id: 'admin-users', label: 'Kelola Akun Pengguna', icon: Users },
      { id: 'admin-history', label: 'Arsip Riwayat & PDF', icon: History },
    ];
  } else if (role === 'Teknisi') {
    menuItems = [
      { id: 'tech-dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'tech-schedules', label: 'Jadwal & Pengingat', icon: CalendarDays },
      { id: 'tech-available', label: 'Checklist Tersedia', icon: FilePlus },
      { id: 'tech-submissions', label: 'Lembar Checklist Saya', icon: Clock },
    ];
  } else if (role === 'Pekerja') {
    menuItems = [
      { id: 'worker-dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'worker-pending', label: 'Menunggu Persetujuan', icon: AlertCircle },
      { id: 'worker-schedules', label: 'Monitoring Jadwal Bulanan', icon: CalendarDays },
      { id: 'worker-technicians', label: 'Penugasan Role Teknisi', icon: Users },
      { id: 'worker-history', label: 'Riwayat Persetujuan', icon: CheckCircle2 },
    ];
  }

  return (
    <aside className="w-64 h-[calc(100vh-84px)] sticky top-[84px] bg-pertamina-red text-white p-4 flex flex-col justify-between shrink-0 shadow-lg overflow-y-auto">
      <div>
        {/* Header Navigasi */}
        <div className="px-3 py-2 flex items-center justify-between text-[11px] font-extrabold uppercase text-white/80 tracking-wider">
          <span>Navigasi {role}</span>
          <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
        </div>

        {/* List Menu */}
        <nav className="mt-3 space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs transition-all group ${
                  isActive
                    ? 'bg-white text-pertamina-red font-black shadow-md'
                    : 'text-white/85 hover:text-white hover:bg-white/10 font-medium'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isActive ? 'text-pertamina-blue' : 'text-white/80'
                    }`}
                  />
                  <span>{item.label}</span>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-pertamina-blue" />}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Info RU VI */}
      <div className="p-3 bg-white/10 rounded-xl border border-white/20 text-xs text-white space-y-2">
        <div className="flex items-center gap-2">
          <div className="bg-white px-1.5 py-0.5 rounded-md flex items-center justify-center shadow-sm">
            <img src={pertaminaLogo} alt="Logo Pertamina" className="h-4 w-auto object-contain" />
          </div>
          <div className="font-extrabold text-white text-[11px] leading-tight">RU VI BALONGAN</div>
        </div>
        <p className="text-[10px] text-white/80 leading-relaxed">
          Standard Operating Procedure (SOP) Checklist Digital Kilang Pertamina Balongan.
        </p>
      </div>
    </aside>
  );
}
