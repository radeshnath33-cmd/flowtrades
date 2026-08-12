import React, { useState } from 'react';
import { Search, LogOut, Command, Bell, Plus, FileText, UserPlus, Box } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CommandPalette } from './CommandPalette';
import { useNavigate } from 'react-router-dom';

interface NavbarProps {
  title?: string;
  subtitle?: string;
}

export const Navbar: React.FC<NavbarProps> = ({ title = 'Operations Dashboard', subtitle }) => {
  const { user, logout, hasRole } = useAuth();
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <>
      <header className="h-16 bg-slate-900/80 border-b border-slate-800/80 backdrop-blur-md sticky top-0 z-30 px-6 flex items-center justify-between">
        {/* Title / Breadcrumb */}
        <div>
          <h2 className="text-base font-bold text-slate-100 tracking-tight">{title}</h2>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>

        {/* Center / Search bar launcher */}
        <div className="flex-1 max-w-md mx-6">
          <button
            onClick={() => setIsCommandOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-800/50 border border-slate-700/60 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 hover:border-slate-600 transition-all shadow-inner"
          >
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <span>Search customers, SKUs, challans...</span>
            </div>
            <kbd className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-slate-400 bg-slate-900 border border-slate-700 rounded-md">
              <Command className="w-3 h-3" /> K
            </kbd>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Quick Create Challan Button */}
          {hasRole(['ADMIN', 'SALES']) && (
            <button
              onClick={() => navigate('/challans/new')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-md shadow-brand-900/30 transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Challan</span>
            </button>
          )}

          {/* User & Logout */}
          <div className="h-6 w-px bg-slate-800 mx-1 hidden sm:block" />

          <button
            onClick={logout}
            title="Logout"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-950/80 hover:text-rose-300 hover:border-rose-800 text-slate-300 text-xs font-medium border border-slate-700 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Global Command Palette Modal */}
      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />
    </>
  );
};
