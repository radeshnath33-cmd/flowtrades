import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  FileText,
  Building2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Printer,
  ShieldAlert,
  Boxes
} from 'lucide-react';
import { api } from '../services/api';
import { SalesChallan } from '../types';
import { Badge } from '../components/Badge';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const ChallanDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [challan, setChallan] = useState<SalesChallan | null>(null);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const { showToast } = useToast();
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchChallanDetail();
  }, [id]);

  const fetchChallanDetail = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/challans/${id}`);
      setChallan(res.data.data);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to load sales challan invoice', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmChallan = async () => {
    setActionLoading(true);
    try {
      const res = await api.post(`/challans/${id}/confirm`);
      showToast(res.data.message || 'Sales Challan confirmed & stock deducted!', 'success');
      setIsConfirmModalOpen(false);
      fetchChallanDetail();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Challan confirmation rejected due to stock deficiency.';
      showToast(msg, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelChallan = async () => {
    setActionLoading(true);
    try {
      const res = await api.post(`/challans/${id}/cancel`);
      showToast(res.data.message || 'Challan cancelled.', 'info');
      setIsCancelModalOpen(false);
      fetchChallanDetail();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to cancel challan', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400 text-xs">Loading Challan Invoice...</div>;
  }

  if (!challan) {
    return (
      <div className="p-8 text-center text-slate-400">
        <p>Sales Challan not found.</p>
        <button onClick={() => navigate('/challans')} className="mt-4 text-xs text-brand-400 underline">
          Back to Sales Challans
        </button>
      </div>
    );
  }

  // Check if any product has live stock < required
  const stockShortages = challan.items?.filter((item) => (item.live_current_stock ?? 0) < item.quantity) || [];

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto animate-fade-in">
      {/* Back & Actions Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          onClick={() => navigate('/challans')}
          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5 self-start"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Challans</span>
        </button>

        <div className="flex items-center gap-2">
          {challan.status === 'DRAFT' && hasRole(['ADMIN', 'SALES', 'ACCOUNTS']) && (
            <button
              onClick={() => setIsConfirmModalOpen(true)}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-emerald-950/40 transition-all flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Confirm Challan & Deduct Stock</span>
            </button>
          )}

          {challan.status !== 'CANCELLED' && hasRole(['ADMIN', 'SALES']) && (
            <button
              onClick={() => setIsCancelModalOpen(true)}
              className="px-3.5 py-2 bg-slate-800 hover:bg-rose-950 text-slate-300 hover:text-rose-300 border border-slate-700 hover:border-rose-800 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5"
            >
              <XCircle className="w-4 h-4" />
              <span>Cancel Challan</span>
            </button>
          )}

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print Invoice</span>
          </button>
        </div>
      </div>

      {/* Stock Shortage Warning Alert for DRAFT */}
      {challan.status === 'DRAFT' && stockShortages.length > 0 && (
        <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-800 text-rose-200 text-xs space-y-1">
          <div className="font-bold flex items-center gap-2 text-rose-300">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>Stock Shortage Alert: Confirmation will fail until stock is replenished!</span>
          </div>
          <ul className="list-disc list-inside text-[11px] text-rose-300/80 pl-2">
            {stockShortages.map((item) => (
              <li key={item.id}>
                {item.product_name_snapshot} ({item.sku_snapshot}) — Requested: {item.quantity} units, Current Warehouse Stock: {item.live_current_stock ?? 0} units.
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Printable Invoice Container */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-8 space-y-8 shadow-2xl">
        {/* Invoice Top Header */}
        <div className="flex flex-col sm:flex-row justify-between gap-6 border-b border-slate-800 pb-6">
          <div>
            <div className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              FlowTrades <span className="text-xs bg-brand-950 text-brand-400 px-2 py-0.5 rounded border border-brand-800 font-mono">SC</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">Wholesale Distribution & Delivery Challan</p>
            <div className="text-xs text-slate-500 mt-3 font-mono">
              Challan #: <span className="text-brand-300 font-bold text-base">{challan.challan_number}</span>
            </div>
          </div>

          <div className="sm:text-right space-y-2">
            <div>
              <Badge type="challan" value={challan.status} className="text-sm px-3 py-1" />
            </div>
            <div className="text-xs text-slate-400 font-mono">Created Date: {challan.created_at}</div>
            {challan.confirmed_at && (
              <div className="text-xs text-emerald-400 font-mono">Confirmed Date: {challan.confirmed_at}</div>
            )}
            <div className="text-xs text-slate-500">Prepared by: {challan.creator_name}</div>
          </div>
        </div>

        {/* Customer Information Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 rounded-2xl bg-slate-800/40 border border-slate-800">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Billed & Shipped To Client</div>
            <div className="font-bold text-white text-sm">{challan.customer_name}</div>
            <div className="text-xs text-brand-400 font-semibold mt-0.5">{challan.customer_business}</div>
            <div className="text-xs text-slate-400 mt-2">{challan.customer_address}</div>
          </div>

          <div className="sm:text-right space-y-1 text-xs">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Tax & Contact Identifiers</div>
            <div className="text-slate-300 font-mono">GSTIN: {challan.customer_gst || 'N/A'}</div>
            <div className="text-slate-300">Phone: {challan.customer_mobile}</div>
            <div className="text-slate-300">Email: {challan.customer_email}</div>
          </div>
        </div>

        {/* Product Items Table with Snapshots */}
        <div>
          <div className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
            Product Line Items (Historic Snapshot Records)
          </div>

          <div className="border border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/80 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">#</th>
                  <th className="py-3 px-4">Product Name (Snapshot)</th>
                  <th className="py-3 px-4">SKU Code</th>
                  <th className="py-3 px-4">Unit Price</th>
                  <th className="py-3 px-4">Quantity</th>
                  <th className="py-3 px-4 text-right">Line Total (₹)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {challan.items?.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono text-slate-500">{idx + 1}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-100">{item.product_name_snapshot}</td>
                    <td className="py-3.5 px-4 font-mono text-amber-400">{item.sku_snapshot}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">₹{Number(item.unit_price_snapshot).toLocaleString('en-IN')}</td>
                    <td className="py-3.5 px-4 font-bold text-white font-mono">{item.quantity} units</td>
                    <td className="py-3.5 px-4 text-right font-bold text-white font-mono">
                      ₹{Number(item.line_total).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Totals Summary Card */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-6 rounded-2xl bg-slate-800/60 border border-slate-700/80">
          <div>
            <div className="text-xs text-slate-400">Total Challan Quantity</div>
            <div className="text-lg font-bold text-white font-mono mt-0.5">{challan.total_quantity} Total Units</div>
          </div>

          <div className="sm:text-right">
            <div className="text-xs text-slate-400">Total Invoice Amount</div>
            <div className="text-3xl font-black text-emerald-400 font-mono">
              ₹{Number(challan.total_amount).toLocaleString('en-IN')}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmDialog
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleConfirmChallan}
        title={`Confirm Sales Challan ${challan.challan_number}?`}
        message="Confirming this sales challan will validate inventory availability for all products and atomically deduct stock units. OUT stock movement records will be written to the ledger."
        confirmText="Confirm & Deduct Stock"
        loading={actionLoading}
      />

      {/* Cancellation Modal */}
      <ConfirmDialog
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={handleCancelChallan}
        title={`Cancel Sales Challan ${challan.challan_number}?`}
        message={
          challan.status === 'CONFIRMED'
            ? 'Warning: This challan was previously CONFIRMED. Cancelling it will automatically restock all items back into warehouse inventory.'
            : 'Are you sure you want to cancel this draft sales challan?'
        }
        confirmText="Cancel Challan"
        isDangerous={true}
        loading={actionLoading}
      />
    </div>
  );
};
