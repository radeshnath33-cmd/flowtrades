import React, { useState, useEffect } from 'react';
import { Search, Boxes, Plus, ArrowDownLeft, ArrowUpRight, ArrowLeft, ArrowRight, Package } from 'lucide-react';
import { api } from '../services/api';
import { StockMovement, Product, Pagination } from '../types';
import { Modal } from '../components/Modal';
import { SkeletonTable } from '../components/SkeletonLoader';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const InventoryPage: React.FC = () => {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Stock In Modal State
  const [isStockInModalOpen, setIsStockInModalOpen] = useState(false);
  const [stockInForm, setStockInForm] = useState({
    product_id: '',
    quantity: 10,
    reason: 'Warehouse Purchase Order Batch Deposit'
  });
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();
  const { hasRole } = useAuth();

  useEffect(() => {
    fetchMovements(1);
    fetchProductsList();
  }, [search, typeFilter]);

  const fetchMovements = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '15',
        search,
        type: typeFilter
      });
      const res = await api.get(`/inventory/movements?${params.toString()}`);
      setMovements(res.data.data);
      setPagination(res.data.pagination);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to load stock movements', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchProductsList = async () => {
    try {
      const res = await api.get('/products?limit=100');
      setProducts(res.data.data);
      if (res.data.data.length > 0 && !stockInForm.product_id) {
        setStockInForm((prev) => ({ ...prev, product_id: res.data.data[0].id }));
      }
    } catch (err) {
      console.error('Failed to load products for stock in select:', err);
    }
  };

  const handleStockInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/inventory/stock-in', stockInForm);
      showToast(res.data.message || 'Stock added successfully!', 'success');
      setIsStockInModalOpen(false);
      fetchMovements(1);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Stock IN failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <Boxes className="w-5 h-5 text-amber-400" />
            Inventory Audit & Stock Movements
          </h1>
          <p className="text-xs text-slate-400 mt-1">Immutable ledger of all IN/OUT inventory adjustments and sales fulfillment events</p>
        </div>

        {hasRole(['ADMIN', 'WAREHOUSE']) && (
          <button
            onClick={() => setIsStockInModalOpen(true)}
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-amber-950/30 transition-all flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Record Stock IN Deposit</span>
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col md:flex-row items-center gap-3 justify-between">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product, SKU, reason, user..."
            className="w-full pl-10 pr-4 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-amber-500"
          >
            <option value="">All Movement Types</option>
            <option value="IN">Stock IN (+)</option>
            <option value="OUT">Stock OUT (-)</option>
          </select>
        </div>
      </div>

      {/* Movements Table */}
      {loading ? (
        <SkeletonTable rows={8} columns={6} />
      ) : movements.length === 0 ? (
        <EmptyState title="No stock movements logged" description="No inventory adjustment entries match your search criteria." />
      ) : (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Product / SKU</th>
                  <th className="py-3 px-4">Movement Type</th>
                  <th className="py-3 px-4">Quantity</th>
                  <th className="py-3 px-4">Reason / Reference</th>
                  <th className="py-3 px-4">Logged By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {movements.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">{m.created_at}</td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-100">{m.product_name}</div>
                      <div className="text-[11px] font-mono text-amber-400">{m.sku}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          m.movement_type === 'IN'
                            ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
                            : 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                        }`}
                      >
                        {m.movement_type === 'IN' ? <ArrowDownLeft className="w-3 h-3" /> : <ArrowUpRight className="w-3 h-3" />}
                        {m.movement_type}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold font-mono text-sm">
                      <span className={m.movement_type === 'IN' ? 'text-emerald-400' : 'text-rose-400'}>
                        {m.movement_type === 'IN' ? '+' : '-'}{m.quantity} units
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300 max-w-xs truncate">{m.reason}</td>
                    <td className="py-3 px-4 font-semibold text-slate-400">{m.creator_name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-slate-800 bg-slate-900/40 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              Showing page <span className="font-bold text-white">{pagination.page}</span> of{' '}
              <span className="font-bold text-white">{pagination.totalPages}</span> ({pagination.total} audit logs)
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchMovements(pagination.page - 1)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 disabled:opacity-40 transition-colors flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Prev
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchMovements(pagination.page + 1)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 disabled:opacity-40 transition-colors flex items-center gap-1"
              >
                Next <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Stock IN Modal */}
      <Modal isOpen={isStockInModalOpen} onClose={() => setIsStockInModalOpen(false)} title="Record Manual Stock IN Deposit">
        <form onSubmit={handleStockInSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Select Catalog Product *</label>
            <select
              required
              value={stockInForm.product_id}
              onChange={(e) => setStockInForm({ ...stockInForm, product_id: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} (SKU: {p.sku}) — Current Stock: {p.current_stock}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Stock Deposit Quantity *</label>
            <input
              type="number"
              min={1}
              required
              value={stockInForm.quantity}
              onChange={(e) => setStockInForm({ ...stockInForm, quantity: Number(e.target.value) })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Reason / Purchase Order Note *</label>
            <textarea
              required
              rows={2}
              value={stockInForm.reason}
              onChange={(e) => setStockInForm({ ...stockInForm, reason: e.target.value })}
              placeholder="e.g. Received shipment batch PO-2026-889"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsStockInModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-500 rounded-xl shadow-lg shadow-amber-950/30 disabled:opacity-50"
            >
              {submitting ? 'Processing Deposit...' : 'Record Stock IN'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
