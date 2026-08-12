import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Package,
  Boxes,
  FileText,
  Calendar,
  UserCheck,
  Settings,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Badge } from './Badge';

export const Sidebar: React.FC = () => {
  const { user, hasRole } = useAuth();

  const navItems = [
    {
      label: 'Dashboard',
      path: '/dashboard',
      icon: <LayoutDashboard className="w-4 h-4" />,
      allowed: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']
    },
    {
      label: 'Customers CRM',
      path: '/customers',
      icon: <Users className="w-4 h-4" />,
      allowed: ['ADMIN', 'SALES', 'ACCOUNTS']
    },
    {
      label: 'Product Catalog',
      path: '/products',
      icon: <Package className="w-4 h-4" />,
      allowed: ['ADMIN', 'SALES', 'WAREHOUSE']
    },
    {
      label: 'Inventory & Stock',
      path: '/inventory',
      icon: <Boxes className="w-4 h-4" />,
      allowed: ['ADMIN', 'WAREHOUSE']
    },
    {
      label: 'Sales Challans',
      path: '/challans',
      icon: <FileText className="w-4 h-4" />,
      allowed: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']
    },
    {
      label: 'CRM Follow-ups',
      path: '/followups',
      icon: <Calendar className="w-4 h-4" />,
      allowed: ['ADMIN', 'SALES']
    },
    {
      label: 'Users Admin',
      path: '/users',
      icon: <UserCheck className="w-4 h-4" />,
      allowed: ['ADMIN']
    },
    {
      label: 'Settings',
      path: '/settings',
      icon: <Settings className="w-4 h-4" />,
      allowed: ['ADMIN', 'SALES', 'WAREHOUSE', 'ACCOUNTS']
    }
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800/80 flex flex-col justify-between h-screen sticky top-0 shrink-0 select-none">
      {/* Top Section */}
      <div>
        {/* Brand Header */}
        <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800/80 bg-slate-950/40">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-black shadow-lg shadow-brand-900/40">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-white tracking-tight flex items-center gap-1.5">
              FlowTrades <span className="text-[10px] uppercase font-bold text-brand-400 bg-brand-950 px-1.5 py-0.5 rounded border border-brand-800">ERP</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-medium">Wholesale & CRM Portal</p>
          </div>
        </div>

        {/* User Role Banner */}
        {user && (
          <div className="mx-4 mt-4 p-3 rounded-xl bg-slate-800/40 border border-slate-800 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-brand-950 border border-brand-800/60 text-brand-400 flex items-center justify-center font-bold text-xs">
              {user.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-slate-200 truncate">{user.name}</div>
              <div className="mt-0.5">
                <Badge type="role" value={user.role} className="text-[9px] px-1.5 py-0" />
              </div>
            </div>
          </div>
        )}

        {/* Navigation List */}
        <nav className="p-4 space-y-1.5 mt-2">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Navigation Menu</div>
          {navItems.map((item) => {
            if (!hasRole(item.allowed as any)) return null;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-brand-600/90 text-white font-semibold shadow-lg shadow-brand-900/30 border border-brand-500/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/20 text-center">
        <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>v1.0 Production Grade</span>
        </div>
        <div className="text-[10px] text-slate-400 mt-0.5">FlowTrades Enterprise ERP</div>
      </div>
    </aside>
  );
};
