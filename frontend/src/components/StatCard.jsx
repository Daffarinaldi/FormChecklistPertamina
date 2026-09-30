import React from 'react';

export default function StatCard({ title, value, icon: Icon, color = 'blue', description }) {
  // Hanya menggunakan skema Putih, Merah & Biru Pertamina yang elegan
  const isRed = color === 'red';

  return (
    <div
      className={`relative bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-all group ${
        isRed ? 'border-t-4 border-t-pertamina-red' : 'border-t-4 border-t-pertamina-blue'
      }`}
    >
      <div className="p-5 flex items-center justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{title}</p>
          <h3 className={`text-2xl font-black mt-1 ${isRed ? 'text-pertamina-red' : 'text-pertamina-blue'}`}>
            {value}
          </h3>
          {description && <p className="text-[11px] text-slate-400 mt-1 font-medium">{description}</p>}
        </div>
        {Icon && (
          <div
            className={`p-3 rounded-xl border transition-transform group-hover:scale-105 shadow-sm ${
              isRed
                ? 'bg-red-50 text-pertamina-red border-red-200'
                : 'bg-blue-50 text-pertamina-blue border-blue-200'
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
