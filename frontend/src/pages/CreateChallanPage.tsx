import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, AlertTriangle, FileText, CheckCircle2, UserCheck, Package } from 'lucide-react';
import { api } from '../services/api';
import { Customer, Product } from '../types';
import { useToast } from '../context/ToastContext';

interface ChallanItemInput {
  product_id: string;
  quantity: number;
}

export const CreateChallanPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const prefillCustomerId = searchParams.get('customer') || '';

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState(prefillCustomerId);
  const [items, setItems] = useState<ChallanItemInput[]>([{ product_id: '', quantity: 1 }]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [custRes, prodRes] = await Promise.all([
        api.get('/customers?limit=100'),
        api.get('/products?limit=100')
      ]);

      setCustomers(custRes.data.data);
      setProducts(prodRes.data.data);

      if (custRes.data.data.length > 0 && !selectedCustomerId) {
        setSelectedCustomerId(custRes.data.data[0].id);
      }
      if (prodRes.data.data.length > 0) {
        setItems([{ product_id: prodRes.data.data[0].id, quantity: 1 }]);
      }
    } catch (err: any) {
      showToast('Failed to load customers/products list', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAddItemRow = () => {
    if (products.length === 0) return;
    setItems((prev) => [...prev, { product_id: products[0].id, quantity: 1 }]);
  };

  const handleRemoveItemRow = (index: number) => {
    if (items.length <= 1) {
      showToast('At least one product line item is required.', 'warning');
      return;
    }
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleProductChange = (index: number, productId: string) => {
    const updated = [...items];
    updated[index].product_id = productId;
    setItems(updated);
  };

  const handleQuantityChange = (index: number, qty: number) => {
    const updated = [...items];
    updated[index].quantity = Math.max(1, qty);
    setItems(updated);
  };

  // Calculations & Stock validation warnings
  let totalQty = 0;
  let totalAmount = 0;
  let hasStockShortageWarning = false;

  const itemDetails = items.map((item) => {
    const product = products.find((p) => p.id === item.product_id);
    const unitPrice = product ? Number(product.unit_price) : 0;
    const availableStock = product ? product.current_stock : 0;
    const lineTotal = unitPrice * item.quantity;
    const isShortage = item.quantity > availableStock;

    totalQty += item.quantity;
    totalAmount += lineTotal;
    if (isShortage) hasStockShortageWarning = true;

    return {
      ...item,
      product,
      unitPrice,
      availableStock,
      lineTotal,
      isShortage
    };
  });

  const handleSubmitDraft = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedCustomerId) {
      showToast('Please select a customer', 'warning');
      return;
    }

    if (items.some((i) => !i.product_id || i.quantity <= 0)) {
      showToast('Please verify product selection and quantities', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customer_id: selectedCustomerId,
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity }))
      };

      const res = await api.post('/challans', payload);
      showToast(res.data.message || 'Draft Challan created successfully!', 'success');
      navigate(`/challans/${res.data.data.id}`);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to create sales challan', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-400 text-xs">Initializing Challan Builder...</div>;
  }

  const selectedCustomer = customers.find((c) => c.id === selectedCustomerId);

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto animate-fade-in">
      {/* Back Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/challans')}
          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Sales Challans</span>
        </button>

        <span className="text-xs text-amber-400 bg-amber-950/60 border border-amber-800 px-3 py-1 rounded-xl font-medium">
          ℹ️ Draft mode creates record without deducting stock.
        </span>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
        <div className="border-b border-slate-800 pb-4">
          <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <FileText className="w-5 h-5 text-brand-400" />
            Create Sales Delivery Challan
          </h1>
          <p className="text-xs text-slate-400 mt-1">Select wholesale client and specify product item quantities</p>
        </div>

        <form onSubmit={handleSubmitDraft} className="space-y-6">
          {/* Customer Selection Section */}
          <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800 space-y-3">
            <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider">
              1. Select Customer / Wholesale Client *
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select
                required
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500 font-semibold"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.business_name} ({c.customer_type})
                  </option>
                ))}
              </select>

              {selectedCustomer && (
                <div className="text-xs text-slate-300 space-y-1 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                  <div className="font-bold text-white flex items-center justify-between">
                    <span>{selectedCustomer.business_name}</span>
                    <span className="text-[10px] text-brand-400 font-mono">GST: {selectedCustomer.gst_number || 'N/A'}</span>
                  </div>
                  <div className="text-[11px] text-slate-400">{selectedCustomer.address}</div>
                </div>
              )}
            </div>
          </div>

          {/* Product Items Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-200 uppercase tracking-wider">
                2. Challan Product Items *
              </label>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition-colors flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> Add Item Line
              </button>
            </div>

            <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/40">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-800/80 text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Product Catalog Item</th>
                    <th className="py-3 px-4">Available Stock</th>
                    <th className="py-3 px-4">Unit Price</th>
                    <th className="py-3 px-4 w-28">Quantity</th>
                    <th className="py-3 px-4">Line Total</th>
                    <th className="py-3 px-4 text-center">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {itemDetails.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/60 transition-colors">
                      <td className="py-3 px-4">
                        <select
                          value={item.product_id}
                          onChange={(e) => handleProductChange(idx, e.target.value)}
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-brand-500 font-semibold"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} [{p.sku}] — ₹{Number(p.unit_price).toLocaleString('en-IN')}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3 px-4 font-mono font-bold">
                        <span className={item.isShortage ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
                          {item.availableStock} units
                        </span>
                        {item.isShortage && (
                          <div className="text-[10px] text-rose-400 flex items-center gap-1 mt-0.5 font-sans font-medium">
                            <AlertTriangle className="w-3 h-3" /> Shortage Warning
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono text-slate-300">
                        ₹{item.unitPrice.toLocaleString('en-IN')}
                      </td>

                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => handleQuantityChange(idx, Number(e.target.value))}
                          className="w-full px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-mono font-bold text-white focus:outline-none focus:border-brand-500"
                        />
                      </td>

                      <td className="py-3 px-4 font-bold text-white font-mono text-sm">
                        ₹{item.lineTotal.toLocaleString('en-IN')}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(idx)}
                          className="p-1.5 text-slate-400 hover:text-rose-400 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {hasStockShortageWarning && (
              <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-800 text-amber-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  <strong>Inventory Warning:</strong> One or more requested item quantities exceed current available stock. You can save this challan as a <strong>Draft</strong>, but stock must be restocked before confirmation.
                </span>
              </div>
            )}
          </div>

          {/* Challan Summary Card */}
          <div className="p-5 rounded-2xl bg-slate-800/50 border border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-400 font-medium">Summary Breakdown</div>
              <div className="text-sm font-bold text-white mt-0.5">
                Total Items: <span className="text-brand-300 font-mono">{items.length}</span> • Total Units:{' '}
                <span className="text-brand-300 font-mono">{totalQty}</span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-slate-400 font-medium">Estimated Invoice Total</div>
              <div className="text-2xl font-black text-emerald-400 font-mono">₹{totalAmount.toLocaleString('en-IN')}</div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => navigate('/challans')}
              className="px-4 py-2.5 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-xl"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-brand-900/40 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {submitting ? (
                'Generating Draft...'
              ) : (
                <>
                  <FileText className="w-4 h-4" />
                  <span>Save as Draft Challan</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
