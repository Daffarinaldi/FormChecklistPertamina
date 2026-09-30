import React from 'react';
import { Clock, AlertTriangle, CheckCircle2, FileEdit } from 'lucide-react';

export default function StatusBadge({ status, compact = false }) {
  let badgeStyle = 'bg-slate-100 text-slate-700 border-slate-300';
  let label = status;
  let Icon = FileEdit;
  let dotColor = 'bg-slate-400';

  switch (status) {
    case 'Draft':
      badgeStyle = 'bg-slate-100 text-slate-700 border-slate-200';
      label = 'Draft Lapangan';
      Icon = FileEdit;
      dotColor = 'bg-slate-400';
      break;
    case 'WaitingApproval':
    case 'Submitted':
      badgeStyle = 'bg-blue-50 text-pertamina-blue border-blue-200';
      label = 'Menunggu Persetujuan';
      Icon = Clock;
      dotColor = 'bg-pertamina-blue animate-pulse';
      break;
    case 'Revision':
      badgeStyle = 'bg-red-50 text-pertamina-red border-red-200';
      label = 'Perlu Revisi';
      Icon = AlertTriangle;
      dotColor = 'bg-pertamina-red';
      break;
    case 'Approved':
      badgeStyle = 'bg-pertamina-blue text-white border-pertamina-blue';
      label = 'Disetujui (Approved)';
      Icon = CheckCircle2;
      dotColor = 'bg-white';
      break;
    default:
      break;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-bold border ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-xs'
      } ${badgeStyle}`}
    >
      <span className={`${compact ? 'w-1 h-1' : 'w-1.5 h-1.5'} rounded-full ${dotColor} shrink-0`}></span>
      <Icon className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5'} shrink-0`} />
      <span>{label}</span>
    </span>
  );
}
