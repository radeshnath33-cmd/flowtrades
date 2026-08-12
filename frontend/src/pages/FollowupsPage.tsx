import React, { useState, useEffect } from 'react';
import { Search, Calendar, Plus, CheckCircle2, Clock, XCircle, ArrowLeft, ArrowRight, UserCheck } from 'lucide-react';
import { api } from '../services/api';
import { CustomerFollowup, Pagination, Customer } from '../types';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { SkeletonTable } from '../components/SkeletonLoader';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const FollowupsPage: React.FC = () => {
  const [followups, setFollowups] = useState<CustomerFollowup[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    customer_id: '',
    notes: '',
    followup_date: '',
    status: 'PENDING',
    contact_mode: 'Phone'
  });
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();
  const { hasRole } = useAuth();

  useEffect(() => {
    fetchFollowups(1);
    fetchCustomersList();
  }, [statusFilter]);

  const fetchFollowups = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '15',
        status: statusFilter
      });
      const res = await api.get(`/followups?${params.toString()}`);
      setFollowups(res.data.data);
      setPagination(res.data.pagination);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to load follow-ups', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomersList = async () => {
    try {
      const res = await api.get('/customers?limit=100');
      setCustomers(res.data.data);
      if (res.data.data.length > 0 && !formData.customer_id) {
        setFormData((prev) => ({ ...prev, customer_id: res.data.data[0].id }));
      }
    } catch (err) {
      console.error('Failed to load customers for followup:', err);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/followups/${id}/status`, { status });
      showToast(`Follow-up marked as ${status}`, 'success');
      fetchFollowups(pagination.page);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/followups', formData);
      showToast('Follow-up scheduled successfully!', 'success');
      setIsModalOpen(false);
      fetchFollowups(1);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save follow-up', 'error');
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
            <Calendar className="w-5 h-5 text-purple-400" />
            CRM Follow-up Scheduler
          </h1>
          <p className="text-xs text-slate-400 mt-1">Track client communications, phone logs, and upcoming reminders</p>
        </div>

        {hasRole(['ADMIN', 'SALES']) && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-xl shadow-lg shadow-purple-950/30 transition-all flex items-center gap-2 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>New Follow-up Reminder</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-purple-500"
        >
          <option value="">All Follow-up Statuses</option>
          <option value="PENDING">Pending Reminders</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <SkeletonTable rows={8} columns={6} />
      ) : followups.length === 0 ? (
        <EmptyState title="No follow-up records" description="No scheduled follow-up tasks match the criteria." />
      ) : (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-800/60 text-slate-400 font-semibold border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Scheduled Date</th>
                  <th className="py-3 px-4">Customer & Business</th>
                  <th className="py-3 px-4">Contact Mode</th>
                  <th className="py-3 px-4">Notes & Agenda</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Assigned To</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {followups.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-purple-300">{f.followup_date}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-100">{f.customer_name}</div>
                      <div className="text-[11px] text-slate-400">{f.customer_business}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="bg-slate-800 px-2 py-0.5 rounded text-[11px] text-slate-300 border border-slate-700">
                        {f.contact_mode}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-xs leading-relaxed">{f.notes}</td>
                    <td className="py-3.5 px-4">
                      <Badge type="followup" value={f.status} />
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 font-medium">{f.creator_name}</td>
                    <td className="py-3.5 px-4 text-right">
                      {f.status === 'PENDING' && hasRole(['ADMIN', 'SALES']) && (
                        <button
                          onClick={() => handleUpdateStatus(f.id, 'COMPLETED')}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800/80 rounded-lg transition-colors inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Mark Done
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="p-4 border-t border-slate-800 bg-slate-900/40 flex items-center justify-between">
            <div className="text-xs text-slate-400">
              Page <span className="font-bold text-white">{pagination.page}</span> of{' '}
              <span className="font-bold text-white">{pagination.totalPages}</span> ({pagination.total} follow-up reminders)
            </div>
            <div className="flex items-center gap-2">
              <button
                disabled={pagination.page <= 1}
                onClick={() => fetchFollowups(pagination.page - 1)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 disabled:opacity-40 transition-colors"
              >
                Prev
              </button>
              <button
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchFollowups(pagination.page + 1)}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 disabled:opacity-40 transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Schedule New CRM Follow-up">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Select Customer *</label>
            <select
              required
              value={formData.customer_id}
              onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
            >
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.business_name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Follow-up Date *</label>
            <input
              type="date"
              required
              value={formData.followup_date}
              onChange={(e) => setFormData({ ...formData, followup_date: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Mode *</label>
            <select
              value={formData.contact_mode}
              onChange={(e) => setFormData({ ...formData, contact_mode: e.target.value })}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
            >
              <option value="Phone">Phone Call</option>
              <option value="Email">Email</option>
              <option value="In-Person Meeting">In-Person Meeting</option>
              <option value="WhatsApp">WhatsApp</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Notes & Discussion Agenda *</label>
            <textarea
              required
              rows={3}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="e.g. Check on planetary gearbox quotation feedback..."
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 rounded-xl shadow-lg shadow-purple-950/30 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Follow-up'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
