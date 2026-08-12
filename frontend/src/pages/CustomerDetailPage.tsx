import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Phone,
  Mail,
  MapPin,
  FileText,
  Calendar,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  FileSpreadsheet
} from 'lucide-react';
import { api } from '../services/api';
import { Customer, CustomerFollowup, SalesChallan } from '../types';
import { Badge } from '../components/Badge';
import { Modal } from '../components/Modal';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

export const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  // Add Followup Modal State
  const [isFollowupModalOpen, setIsFollowupModalOpen] = useState(false);
  const [followupNotes, setFollowupNotes] = useState('');
  const [followupDate, setFollowupDate] = useState('');
  const [contactMode, setContactMode] = useState('Phone');
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchCustomerDetails();
  }, [id]);

  const fetchCustomerDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/customers/${id}`);
      setCustomer(res.data.data);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to load customer profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/followups', {
        customer_id: id,
        notes: followupNotes,
        followup_date: followupDate,
        status: 'PENDING',
        contact_mode: contactMode
      });
      showToast('Follow-up scheduled successfully!', 'success');
      setIsFollowupModalOpen(false);
      setFollowupNotes('');
      setFollowupDate('');
      fetchCustomerDetails();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to record follow-up', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400 text-xs">Loading customer profile...</div>;
  }

  if (!customer) {
    return (
      <div className="p-8 text-center text-slate-400">
        <p>Customer profile not found.</p>
        <button onClick={() => navigate('/customers')} className="mt-4 text-xs text-brand-400 underline">
          Return to Customer List
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto animate-fade-in">
      {/* Top Back Nav & Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/customers')}
          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Customers</span>
        </button>

        {hasRole(['ADMIN', 'SALES']) && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsFollowupModalOpen(true)}
              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-xl shadow-md transition-all flex items-center gap-1.5"
            >
              <Calendar className="w-4 h-4" />
              <span>Schedule Follow-up</span>
            </button>
            <button
              onClick={() => navigate(`/challans/new?customer=${customer.id}`)}
              className="px-3.5 py-2 bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold rounded-xl shadow-md transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Create Challan</span>
            </button>
          </div>
        )}
      </div>

      {/* Header Profile Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl bg-brand-950 border border-brand-800 text-brand-400 font-extrabold text-xl flex items-center justify-center shrink-0 shadow-lg">
              {customer.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold text-white tracking-tight">{customer.name}</h1>
                <Badge type="customer" value={customer.status} />
                <span className="text-xs bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full border border-slate-700">
                  {customer.customer_type}
                </span>
              </div>
              <div className="text-xs font-semibold text-slate-400 flex items-center gap-2 mt-1">
                <Building2 className="w-3.5 h-3.5 text-slate-500" />
                <span>{customer.business_name}</span>
                {customer.gst_number && (
                  <span className="font-mono text-[11px] text-slate-500 ml-2 bg-slate-800/80 px-2 py-0.5 rounded">
                    GST: {customer.gst_number}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t md:border-t-0 md:border-l border-slate-800 pt-4 md:pt-0 md:pl-6 text-xs text-slate-300">
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500">Contact Number</div>
              <div className="font-semibold text-white flex items-center gap-1.5 mt-0.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>{customer.mobile}</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500">Email Address</div>
              <div className="font-semibold text-white flex items-center gap-1.5 mt-0.5">
                <Mail className="w-3.5 h-3.5 text-slate-400" />
                <span>{customer.email}</span>
              </div>
            </div>
            <div>
              <div className="text-[10px] uppercase font-bold text-slate-500">Next Scheduled Follow-up</div>
              <div className="font-bold text-purple-400 flex items-center gap-1.5 mt-0.5 font-mono">
                <Clock className="w-3.5 h-3.5 text-purple-400" />
                <span>{customer.next_followup_date || 'None'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Address Banner */}
        <div className="mt-4 pt-4 border-t border-slate-800/60 text-xs text-slate-400 flex items-start gap-2">
          <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
          <span>{customer.address}</span>
        </div>
      </div>

      {/* Bottom Grid: CRM Timeline History + Sales Challans History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: CRM Follow-up Timeline */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-400" />
              CRM Activity & Follow-up Timeline
            </h3>
            <span className="text-xs text-slate-500">{customer.followups?.length || 0} Records</span>
          </div>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-800">
            {customer.followups?.map((f) => (
              <div key={f.id} className="relative group">
                <div
                  className={`absolute -left-6 top-1 w-3.5 h-3.5 rounded-full border-2 bg-slate-900 ${
                    f.status === 'COMPLETED'
                      ? 'border-emerald-500 bg-emerald-500'
                      : f.status === 'PENDING'
                      ? 'border-purple-500'
                      : 'border-slate-600'
                  }`}
                />

                <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-200">{f.followup_date}</span>
                    <Badge type="followup" value={f.status} />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{f.notes}</p>
                  <div className="text-[10px] text-slate-500 flex items-center justify-between pt-1 border-t border-slate-800/60">
                    <span>Contact Mode: {f.contact_mode}</span>
                    <span>Logged by: {f.creator_name}</span>
                  </div>
                </div>
              </div>
            ))}
            {(!customer.followups || customer.followups.length === 0) && (
              <div className="p-6 text-center text-slate-500 text-xs">No follow-up history recorded yet.</div>
            )}
          </div>
        </div>

        {/* Right: Sales Challans History */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-brand-400" />
              Customer Sales Challans History
            </h3>
            <span className="text-xs text-slate-500">{customer.challans?.length || 0} Orders</span>
          </div>

          <div className="space-y-3">
            {customer.challans?.map((sc) => (
              <div
                key={sc.id}
                onClick={() => navigate(`/challans/${sc.id}`)}
                className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-800/80 hover:bg-slate-800/80 cursor-pointer transition-colors flex items-center justify-between gap-4 text-xs"
              >
                <div>
                  <div className="font-mono font-bold text-brand-300">{sc.challan_number}</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{sc.total_quantity} units total</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-white text-sm">₹{Number(sc.total_amount).toLocaleString('en-IN')}</div>
                  <div className="mt-1">
                    <Badge type="challan" value={sc.status} />
                  </div>
                </div>
              </div>
            ))}
            {(!customer.challans || customer.challans.length === 0) && (
              <div className="p-6 text-center text-slate-500 text-xs">No sales challans generated for this client yet.</div>
            )}
          </div>
        </div>
      </div>

      {/* Schedule Follow-up Modal */}
      <Modal
        isOpen={isFollowupModalOpen}
        onClose={() => setIsFollowupModalOpen(false)}
        title={`Schedule Follow-up for ${customer.name}`}
      >
        <form onSubmit={handleAddFollowup} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Follow-up Date *</label>
            <input
              type="date"
              required
              value={followupDate}
              onChange={(e) => setFollowupDate(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Mode *</label>
            <select
              value={contactMode}
              onChange={(e) => setContactMode(e.target.value)}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
            >
              <option value="Phone">Phone Call</option>
              <option value="Email">Email</option>
              <option value="In-Person Meeting">In-Person Meeting</option>
              <option value="WhatsApp">WhatsApp</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Follow-up Notes / Agenda *</label>
            <textarea
              required
              rows={3}
              value={followupNotes}
              onChange={(e) => setFollowupNotes(e.target.value)}
              placeholder="e.g. Discuss bulk order pricing for 3-Phase Motors..."
              className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsFollowupModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 text-xs font-bold text-white bg-purple-600 hover:bg-purple-500 rounded-xl shadow-lg shadow-purple-900/30 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : 'Save Follow-up'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
