import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, FileText, Eye, ArrowLeft, ArrowRight, Building2, Calendar } from 'lucide-react';
import { api } from '../services/api';
import { SalesChallan, Pagination } from '../types';
import { Badge } from '../components/Badge';
import { SkeletonTable } from '../components/SkeletonLoader';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const ChallansPage: React.FC = () => {
  const [challans, setChallans] = useState<SalesChallan[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 10, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [statusTab, setStatusTab] = useState('');
  const [loading, setLoading] = useState(true);

  const { showToast } = useToast();
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchChallans(1);
  }, [search, statusTab]);

  const fetchChallans = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
        search,
        status: statusTab
      });
      const res = await api.get(`/challans?${params.toString()}`);
      setChallans(res.data.data);
      setPagination(res.data.pagination);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to load sales challans', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-400" />
            Sales Challan Management
          </h1>
          <p className="text-xs text-slate-400 mt-1">Wholesale delivery challans, stock availability check & atomic confirmation</p>
        </div>

        {hasRole(['ADMIN', 'SALES']) && (
          <button
            onClick={() => navigate('/challans/new')}
            className="px-4 py-2.5 bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-brand-900/30 transition-all flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Sales Challan</span>
          </button>
        )}
      </div>

      {/* Toolbar & Status Tabs */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row items-center gap-4 justify-between">
        {/* Status Tabs */}
        <div className="flex items-center gap-1 bg-slate-800/60 p-1 rounded-xl border border-slate-700/60 w-full md:w-auto">
          {[
            { label: 'All Challans', value: '' },
            { label: 'Drafts', value: 'DRAFT' },
            { label: 'Confirmed', value: 'CONFIRMED' },
            { label: 'Cancelled', value: 'CANCELLED' }
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusTab(tab.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusTab === tab.value
                  ? 'bg-brand-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Challan #, customer..."
            className="w-full pl-10 pr-4 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <SkeletonTable rows={8} columns={6} />
      ) : challans.length === 0 ? (
        <EmptyState
          title="No sales challans found"
          description="There are no challans created under the selected status filter."
          actionText={hasRole(['ADMIN', 'SALES']) ? 'Create Draft Challan' : undefined}
          onAction={() => navigate('/challans/new')}
        />
      ) : (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Challan Number</th>
                  <th className="py-3 px-4">Customer Name & Business</th>
                  <th className="py-3 px-4">Total Quantity</th>
                  <th className="py-3 px-4">Total Amount (₹)</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Created Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {challans.map((sc) => (
                  <tr key={sc.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-brand-300 text-sm">
                      {sc.challan_number}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-100">{sc.customer_name}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3 h-3 text-slate-500" />
                        <span>{sc.customer_business}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300 font-semibold">{sc.total_quantity} units</td>
                    <td className="py-3 px-4 font-bold text-white text-sm">
                      ₹{Number(sc.total_amount).toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4">
                      <Badge type="challan" value={sc.status} />
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">{sc.created_at}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => navigate(`/challans/${sc.id}`)}
                        className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-slate-800 bg-slate-900/40 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              Showing page <span className="font-bold text-white">{pagination.page}</span> of{' '}
              <span className="font-bold text-white">{pagination.totalPages}</span> ({pagination.total} sales challans)
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchChallans(pagination.page - 1)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 disabled:opacity-40 transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchChallans(pagination.page + 1)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 disabled:opacity-40 transition-colors flex items-center gap-1"
              >
                Next <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
