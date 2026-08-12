import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Package,
  Boxes,
  FileText,
  AlertTriangle,
  TrendingUp,
  Calendar,
  ArrowRight,
  Plus,
  Clock,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { api } from '../services/api';
import { DashboardStats } from '../types';
import { Badge } from '../components/Badge';
import { SkeletonCard } from '../components/SkeletonLoader';
import { useAuth } from '../context/AuthContext';

export const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const { user, hasRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard/stats');
      setStats(res.data.data);
    } catch (err) {
      console.error('Failed to fetch dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Welcome & Role Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800 p-6 rounded-2xl">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            Welcome back, {user?.name} 👋
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            FlowTrades Wholesale Operations Portal | Signed in as <span className="text-brand-400 font-semibold">{user?.role}</span>
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {hasRole(['ADMIN', 'SALES']) && (
            <button
              onClick={() => navigate('/challans/new')}
              className="px-3.5 py-2 bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold rounded-xl shadow-md transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create Challan</span>
            </button>
          )}

          {hasRole(['ADMIN', 'WAREHOUSE']) && (
            <button
              onClick={() => navigate('/inventory')}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-all flex items-center gap-1.5"
            >
              <Boxes className="w-4 h-4 text-amber-400" />
              <span>Stock In</span>
            </button>
          )}
        </div>
      </div>

      {/* Low Stock Alert Header if any */}
      {stats && stats.lowStockProducts > 0 && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-800/60 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-900/50 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-rose-200">
                Low Stock Alert: {stats.lowStockProducts} item(s) below minimum alert threshold!
              </div>
              <div className="text-[11px] text-rose-300/80 mt-0.5">
                Restock items immediately to prevent sales challan fulfillment blocks.
              </div>
            </div>
          </div>
          <button
            onClick={() => navigate('/products?lowStock=true')}
            className="px-3 py-1.5 bg-rose-800 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl transition-colors shrink-0"
          >
            View Low Stock
          </button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Confirmed Revenue</div>
            <div className="text-xl font-black text-white mt-1">₹{Number(stats?.totalRevenue || 0).toLocaleString('en-IN')}</div>
            <div className="text-[10px] text-emerald-400 font-medium mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>{stats?.confirmedChallans} Confirmed Challans</span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-950/80 border border-emerald-800/60 text-emerald-400 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Total Customers */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Customers</div>
            <div className="text-xl font-black text-white mt-1">{stats?.totalCustomers || 0}</div>
            <div className="text-[10px] text-slate-400 font-medium mt-1">
              <span className="text-emerald-400 font-bold">{stats?.activeCustomers}</span> Active Clients
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-brand-950/80 border border-brand-800/60 text-brand-400 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Total Stock Units */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Total Inventory Stock</div>
            <div className="text-xl font-black text-white mt-1">{stats?.totalStockUnits?.toLocaleString('en-IN') || 0} units</div>
            <div className="text-[10px] text-slate-400 font-medium mt-1">
              Across <span className="text-amber-400 font-bold">{stats?.totalProducts}</span> Catalog Products
            </div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-950/80 border border-amber-800/60 text-amber-400 flex items-center justify-center">
            <Boxes className="w-6 h-6" />
          </div>
        </div>

        {/* Draft Challans */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Pending Draft Challans</div>
            <div className="text-xl font-black text-white mt-1">{stats?.draftChallans || 0}</div>
            <div className="text-[10px] text-amber-400 font-medium mt-1">Awaiting stock confirmation</div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-sky-950/80 border border-sky-800/60 text-sky-400 flex items-center justify-center">
            <FileText className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Content Grid: Recent Challans + Stock Movements & Followups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 cols): Recent Sales Challans */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-brand-400" />
                  Recent Sales Challans
                </h3>
                <p className="text-[11px] text-slate-400">Latest wholesale orders and fulfillment status</p>
              </div>
              <button
                onClick={() => navigate('/challans')}
                className="text-xs text-brand-400 hover:text-brand-300 font-medium flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/50 text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">Challan #</th>
                    <th className="py-2.5 px-3">Customer</th>
                    <th className="py-2.5 px-3">Total Qty</th>
                    <th className="py-2.5 px-3">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {stats?.recentChallans.map((sc) => (
                    <tr key={sc.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-brand-300">{sc.challan_number}</td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-200">{sc.customer_name}</div>
                        <div className="text-[10px] text-slate-400">{sc.customer_business}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-300 font-medium">{sc.total_quantity} units</td>
                      <td className="py-3 px-3 font-bold text-slate-100">₹{Number(sc.total_amount).toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3">
                        <Badge type="challan" value={sc.status} />
                      </td>
                      <td className="py-3 px-3 text-right">
                        <button
                          onClick={() => navigate(`/challans/${sc.id}`)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                  {(!stats?.recentChallans || stats.recentChallans.length === 0) && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No sales challans generated yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Stock Movements Feed */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Boxes className="w-4 h-4 text-amber-400" />
                  Inventory Audit Log (Recent Stock Movements)
                </h3>
                <p className="text-[11px] text-slate-400">Automated IN/OUT stock deduction events</p>
              </div>
              {hasRole(['ADMIN', 'WAREHOUSE']) && (
                <button
                  onClick={() => navigate('/inventory')}
                  className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1"
                >
                  <span>Inventory Log</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-3">
              {stats?.recentMovements.map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold shrink-0 ${
                        m.movement_type === 'IN'
                          ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60'
                          : 'bg-rose-950/80 text-rose-400 border border-rose-800/60'
                      }`}
                    >
                      {m.movement_type === 'IN' ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="font-semibold text-slate-200">
                        {m.product_name} <span className="font-mono text-slate-400 text-[11px]">[{m.sku}]</span>
                      </div>
                      <div className="text-[10px] text-slate-400">{m.reason} • By {m.creator_name}</div>
                    </div>
                  </div>
                  <div
                    className={`font-bold font-mono text-sm shrink-0 ${
                      m.movement_type === 'IN' ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {m.movement_type === 'IN' ? '+' : '-'}{m.quantity} units
                  </div>
                </div>
              ))}
              {(!stats?.recentMovements || stats.recentMovements.length === 0) && (
                <div className="p-6 text-center text-slate-500 text-xs">No recent inventory movements recorded.</div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (1 col): CRM Follow-ups + Low Stock Alerts */}
        <div className="space-y-6">
          {/* CRM Follow-ups Reminder List */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-purple-400" />
                Upcoming CRM Follow-ups
              </h3>
              {hasRole(['ADMIN', 'SALES']) && (
                <button
                  onClick={() => navigate('/followups')}
                  className="text-xs text-purple-400 hover:text-purple-300 font-medium"
                >
                  Manage
                </button>
              )}
            </div>

            <div className="space-y-3">
              {stats?.upcomingFollowups.map((f) => (
                <div
                  key={f.id}
                  className="p-3 rounded-xl bg-slate-800/40 border border-slate-800/80 space-y-1.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-200">{f.customer_name}</span>
                    <span className="text-[10px] text-purple-300 bg-purple-950 px-2 py-0.5 rounded border border-purple-800/60 font-mono">
                      {f.followup_date}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-normal">{f.notes}</p>
                  <div className="text-[10px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-800/60">
                    <span>Mode: {f.contact_mode}</span>
                    <span>Assigned: {f.creator_name}</span>
                  </div>
                </div>
              ))}
              {(!stats?.upcomingFollowups || stats.upcomingFollowups.length === 0) && (
                <div className="p-6 text-center text-slate-500 text-xs">No pending follow-ups scheduled.</div>
              )}
            </div>
          </div>

          {/* Low Stock Watchlist */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              Low Stock Watchlist
            </h3>

            <div className="space-y-2">
              {stats?.lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-rose-950/30 border border-rose-800/50 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-200">{item.name}</div>
                    <div className="text-[10px] text-slate-400 font-mono">{item.sku} • Min Alert: {item.min_stock_alert}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-rose-400 font-mono">{item.current_stock} left</div>
                  </div>
                </div>
              ))}
              {(!stats?.lowStockItems || stats.lowStockItems.length === 0) && (
                <div className="p-4 text-center text-emerald-400 text-xs font-medium">
                  ✓ All catalog products have sufficient stock!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
