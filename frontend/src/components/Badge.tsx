import React from 'react';
import { CustomerStatus, ChallanStatus, FollowupStatus } from '../types';

interface BadgeProps {
  type?: 'customer' | 'challan' | 'followup' | 'stock' | 'role';
  value: string;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ type = 'customer', value, className = '' }) => {
  let style = 'bg-slate-800 text-slate-300 border-slate-700';

  if (type === 'customer') {
    if (value === 'Active') style = 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60';
    else if (value === 'Lead') style = 'bg-amber-950/80 text-amber-300 border-amber-800/60';
    else if (value === 'Inactive') style = 'bg-slate-800 text-slate-400 border-slate-700';
  } else if (type === 'challan') {
    if (value === 'CONFIRMED') style = 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60';
    else if (value === 'DRAFT') style = 'bg-amber-950/80 text-amber-300 border-amber-800/60';
    else if (value === 'CANCELLED') style = 'bg-rose-950/80 text-rose-300 border-rose-800/60';
  } else if (type === 'followup') {
    if (value === 'COMPLETED') style = 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60';
    else if (value === 'PENDING') style = 'bg-sky-950/80 text-sky-300 border-sky-800/60';
    else if (value === 'CANCELLED') style = 'bg-slate-800 text-slate-400 border-slate-700';
  } else if (type === 'stock') {
    if (value === 'LOW') style = 'bg-rose-950/80 text-rose-300 border-rose-800/60 animate-pulse';
    else style = 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60';
  } else if (type === 'role') {
    if (value === 'ADMIN') style = 'bg-purple-950/80 text-purple-300 border-purple-800/60';
    else if (value === 'SALES') style = 'bg-blue-950/80 text-blue-300 border-blue-800/60';
    else if (value === 'WAREHOUSE') style = 'bg-amber-950/80 text-amber-300 border-amber-800/60';
    else if (value === 'ACCOUNTS') style = 'bg-teal-950/80 text-teal-300 border-teal-800/60';
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border tracking-wide uppercase ${style} ${className}`}
    >
      {value}
    </span>
  );
};
