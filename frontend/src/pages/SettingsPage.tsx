import React from 'react';
import { Settings, ShieldCheck, Database, Server, User, Building, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/Badge';

export const SettingsPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <Settings className="w-5 h-5 text-brand-400" />
          FlowTrades Portal Configuration
        </h1>
        <p className="text-xs text-slate-400 mt-1">Enterprise system environment settings & active user profile context</p>
      </div>

      {/* User Profile Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <User className="w-4 h-4 text-brand-400" />
          Active Account Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <div className="text-[10px] text-slate-500 font-bold uppercase">Account Name</div>
            <div className="font-bold text-white text-sm mt-0.5">{user?.name}</div>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <div className="text-[10px] text-slate-500 font-bold uppercase">Work Email</div>
            <div className="font-bold text-white text-sm font-mono mt-0.5">{user?.email}</div>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <div className="text-[10px] text-slate-500 font-bold uppercase">Assigned System Role</div>
            <div className="mt-1">
              <Badge type="role" value={user?.role || 'SALES'} />
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <div className="text-[10px] text-slate-500 font-bold uppercase">Authentication Method</div>
            <div className="font-semibold text-emerald-400 mt-1 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> JWT Bearer Authorization (24h)
            </div>
          </div>
        </div>
      </div>

      {/* System Infrastructure Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
          <Server className="w-4 h-4 text-emerald-400" />
          Backend Architecture & Database Specifications
        </h3>

        <div className="space-y-3 text-xs text-slate-300">
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <span className="text-slate-400">Application Suite Name</span>
            <span className="font-bold text-white">FlowTrades ERP & CRM Portal</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <span className="text-slate-400">Backend Server Stack</span>
            <span className="font-bold text-white font-mono">Node.js + Express + TypeScript</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <span className="text-slate-400">Database Engine Architecture</span>
            <span className="font-bold text-emerald-400 font-mono">PostgreSQL Dual-Engine Layer (pg)</span>
          </div>

          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-800">
            <span className="text-slate-400">Inventory Transaction Safety</span>
            <span className="font-bold text-brand-300">Atomic Multi-Product Stock Deductions</span>
          </div>
        </div>
      </div>
    </div>
  );
};
