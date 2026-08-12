import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Lock, Mail, ShieldAlert, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('admin@flowtrades.com');
  const [password, setPassword] = useState('Password123!');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate('/dashboard');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Login failed. Please check credentials.';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (roleEmail: string) => {
    setEmail(roleEmail);
    setPassword('Password123!');
    setErrorMsg('');
  };

  const demoAccounts = [
    { role: 'Admin', email: 'admin@flowtrades.com', desc: 'Full System Access & Users Admin' },
    { role: 'Sales', email: 'sales@flowtrades.com', desc: 'Customers, Challans & Follow-ups' },
    { role: 'Warehouse', email: 'warehouse@flowtrades.com', desc: 'Products, Inventory & Stock Movement' },
    { role: 'Accounts', email: 'accounts@flowtrades.com', desc: 'Sales Challans & Financial Summary' }
  ];

  return (
    <div className="min-h-screen bg-[#0b1120] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow effects */}
      <div className="absolute -top-40 -left-40 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 gap-8 bg-slate-900/80 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl relative z-10">
        {/* Left Side: Brand & Quick Access */}
        <div className="flex flex-col justify-between pr-0 md:pr-6 border-b md:border-b-0 md:border-r border-slate-800 pb-6 md:pb-0">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-black shadow-lg shadow-brand-900/50">
                <Zap className="w-6 h-6 fill-white" />
              </div>
              <div>
                <h1 className="text-xl font-extrabold text-white tracking-tight">FlowTrades ERP</h1>
                <p className="text-xs text-brand-400 font-semibold">Wholesale Operations & CRM Portal</p>
              </div>
            </div>

            <p className="text-xs text-slate-400 mt-4 leading-relaxed">
              Enterprise management suite for wholesale distribution, multi-warehouse stock deduction, sales challans, and customer CRM operations.
            </p>
          </div>

          {/* Quick Demo Pre-fill Buttons */}
          <div className="mt-8">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-3">
              ⚡ 1-Click Role Access (Evaluation Demo)
            </div>
            <div className="space-y-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleQuickLogin(acc.email)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left border transition-all ${
                    email === acc.email
                      ? 'bg-brand-950/80 border-brand-500/80 text-white shadow-md'
                      : 'bg-slate-800/40 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold flex items-center gap-1.5">
                      <span>{acc.role}</span>
                      {email === acc.email && <CheckCircle className="w-3.5 h-3.5 text-brand-400" />}
                    </div>
                    <div className="text-[10px] text-slate-400">{acc.desc}</div>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">{acc.email.split('@')[0]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="flex flex-col justify-center pl-0 md:pl-2">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-white">Sign In to Operations Portal</h2>
            <p className="text-xs text-slate-400 mt-1">Enter your credential details to authenticate</p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Work Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="name@flowtrades.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800/60 border border-slate-700/80 rounded-xl text-slate-100 text-xs focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-brand-900/40 transition-all flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              {loading ? (
                'Authenticating Session...'
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-slate-800/60 text-center">
            <p className="text-[10px] text-slate-400">
              Demo Default Password: <code className="bg-slate-800 text-amber-300 px-1.5 py-0.5 rounded font-mono">Password123!</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
