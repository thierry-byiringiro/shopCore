import React, { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Store, ArrowRight } from 'lucide-react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', form);
      const { token, user } = response.data;

      login({ ...user, token });
      localStorage.setItem('token', token);

      if (user.role === 'SUPER_ADMIN') {
        navigate('/admin');
      } else {
        navigate('/shop/pos');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex">
      {/* Left: form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2.5 text-brand font-bold text-lg tracking-tight mb-10">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
              <Store size={17} />
            </div>
            shopCore
          </Link>

          <h1 className="text-2xl font-bold tracking-tight text-ink">Welcome back</h1>
          <p className="mt-2 text-sm text-ink/60">
            Sign in to reach your register, stockroom, and reports.
          </p>

          {error && (
            <div className="mt-6 flex items-center gap-3 rounded-lg bg-danger-light p-4 border border-danger/15 text-danger">
              <AlertCircle size={18} className="shrink-0" />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label className="block text-sm font-semibold text-ink/80 mb-1.5">Email address</label>
              <input
                type="email"
                required
                autoFocus
                className="block w-full appearance-none rounded-lg border border-border bg-white px-3.5 py-2.5 text-ink placeholder-ink/30 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-sm font-semibold text-ink/80">Password</label>
              </div>
              <input
                type="password"
                required
                className="block w-full appearance-none rounded-lg border border-border bg-white px-3.5 py-2.5 text-ink placeholder-ink/30 focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Signing in…' : 'Sign in'}
              {!loading && <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-ink/60">
            Don't have credentials yet? Ask your shop administrator to set up your account.
          </p>
        </div>
      </div>

      {/* Right: brand panel */}
      <div className="hidden lg:flex flex-1 bg-brand items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07]" style={{
          backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }} />
        <div className="relative max-w-sm">
          <div className="ticket-notch bg-white rounded-2xl shadow-2xl p-6 rotate-[-3deg]">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-bold tracking-widest text-ink/40 uppercase">Today's ticket</span>
              <span className="text-xs font-mono text-ink/40">#0412</span>
            </div>
            <div className="space-y-2.5">
              {[
                ['Espresso Beans 1kg', '$18.00'],
                ['Ceramic Mug', '$12.50'],
                ['Filter Papers ×3', '$9.00'],
              ].map(([label, price]) => (
                <div key={label} className="flex justify-between text-sm text-ink/70">
                  <span>{label}</span>
                  <span className="font-medium text-ink">{price}</span>
                </div>
              ))}
            </div>
            <div className="ticket-perforation my-4" />
            <div className="flex justify-between font-bold text-ink">
              <span>Total</span>
              <span>$39.50</span>
            </div>
          </div>
          <p className="text-white/80 text-sm mt-8 text-center leading-relaxed">
            Every sale, every product, every store — one platform built for the counter, not the boardroom.
          </p>
        </div>
      </div>
    </div>
  );
}
