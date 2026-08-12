import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Users, Package, FileText, Calendar, LayoutDashboard, Command } from 'lucide-react';
import { api } from '../services/api';
import { Customer, Product, SalesChallan } from '../types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [challans, setChallans] = useState<SalesChallan[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        isOpen ? onClose() : null;
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim() || !isOpen) {
      setCustomers([]);
      setProducts([]);
      setChallans([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const [custRes, prodRes, chalRes] = await Promise.allSettled([
          api.get(`/customers?search=${encodeURIComponent(query)}&limit=4`),
          api.get(`/products?search=${encodeURIComponent(query)}&limit=4`),
          api.get(`/challans?search=${encodeURIComponent(query)}&limit=4`)
        ]);

        if (custRes.status === 'fulfilled') setCustomers(custRes.value.data.data);
        if (prodRes.status === 'fulfilled') setProducts(prodRes.value.data.data);
        if (chalRes.status === 'fulfilled') setChallans(chalRes.value.data.data);
      } catch (err) {
        console.error('Command search failed:', err);
      } finally {
        setLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query, isOpen]);

  if (!isOpen) return null;

  const handleSelect = (path: string) => {
    navigate(path);
    onClose();
    setQuery('');
  };

  const navItems = [
    { label: 'Go to Dashboard', icon: <LayoutDashboard className="w-4 h-4 text-brand-400" />, path: '/dashboard' },
    { label: 'View Customers CRM', icon: <Users className="w-4 h-4 text-emerald-400" />, path: '/customers' },
    { label: 'Manage Products', icon: <Package className="w-4 h-4 text-amber-400" />, path: '/products' },
    { label: 'Sales Challans', icon: <FileText className="w-4 h-4 text-sky-400" />, path: '/challans' },
    { label: 'CRM Follow-ups', icon: <Calendar className="w-4 h-4 text-purple-400" />, path: '/followups' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-10 animate-fade-in">
        {/* Search Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-800 bg-slate-900/60">
          <Search className="w-5 h-5 text-slate-400 shrink-0 mr-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or search customers, products, challans..."
            className="w-full bg-transparent border-none text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-0"
            autoFocus
          />
          <kbd className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold text-slate-400 bg-slate-800 border border-slate-700 rounded-md">
            ESC
          </kbd>
        </div>

        {/* Results Body */}
        <div className="max-h-[60vh] overflow-y-auto p-2 space-y-4">
          {!query && (
            <div>
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Quick Navigation</div>
              <div className="space-y-1">
                {navItems.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelect(item.path)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800/80 transition-colors text-left"
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {loading && <div className="p-4 text-center text-xs text-slate-400">Searching records...</div>}

          {query && !loading && (
            <>
              {/* Customers */}
              {customers.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Customers</div>
                  <div className="space-y-1 mt-1">
                    {customers.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => handleSelect(`/customers/${c.id}`)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2">
                          <Users className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="font-semibold text-slate-100">{c.name}</span>
                          <span className="text-slate-500">({c.business_name})</span>
                        </div>
                        <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-400">{c.status}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Products */}
              {products.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Products</div>
                  <div className="space-y-1 mt-1">
                    {products.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => handleSelect('/products')}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2">
                          <Package className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span className="font-semibold text-slate-100">{p.name}</span>
                          <span className="text-slate-500 font-mono">[{p.sku}]</span>
                        </div>
                        <span className="text-xs text-brand-300 font-semibold">₹{Number(p.unit_price).toLocaleString('en-IN')}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Challans */}
              {challans.length > 0 && (
                <div>
                  <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">Sales Challans</div>
                  <div className="space-y-1 mt-1">
                    {challans.map((sc) => (
                      <button
                        key={sc.id}
                        onClick={() => handleSelect(`/challans/${sc.id}`)}
                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-slate-800 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                          <span className="font-semibold font-mono text-slate-100">{sc.challan_number}</span>
                          <span className="text-slate-500">({sc.customer_name})</span>
                        </div>
                        <span className="text-xs font-semibold text-emerald-400">₹{Number(sc.total_amount).toLocaleString('en-IN')}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {customers.length === 0 && products.length === 0 && challans.length === 0 && (
                <div className="p-6 text-center text-xs text-slate-400">
                  No matching records found for "{query}"
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
