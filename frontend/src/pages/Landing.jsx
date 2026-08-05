import React from 'react';
import { Link } from 'react-router-dom';
import { Store, BarChart3, Package, Zap, ArrowRight, ShieldCheck, Users } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-canvas text-ink selection:bg-accent-light">
      <nav className="border-b border-border bg-canvas/80 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2.5 text-brand font-bold text-lg tracking-tight">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
                <Store size={17} />
              </div>
              shopCore
            </div>
            <Link to="/login" className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-hover transition-all">
              Sign in
            </Link>
          </div>
        </div>
      </nav>

      <main>
        {/* Hero */}
        <div className="relative pt-20 pb-24 sm:pt-28 sm:pb-32 overflow-hidden">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-brand-light text-brand px-3 py-1 text-xs font-bold tracking-wide uppercase mb-6">
                  Multi-tenant retail platform
                </div>
                <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl mb-6 leading-[1.1]">
                  Run the counter and the back office from one screen.
                </h1>
                <p className="text-lg leading-8 text-ink/60 mb-10 max-w-xl">
                  shopCore gives every shop owner a fast point of sale, live inventory,
                  and sales reporting that's actually built from real transactions —
                  not a spreadsheet duct-taped to a till.
                </p>
                <div className="flex items-center gap-4">
                  <Link to="/login" className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-brand-hover transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">
                    Sign in <ArrowRight size={18} />
                  </Link>
                </div>
              </div>

              {/* Signature: live ticket mockup */}
              <div className="relative flex justify-center lg:justify-end">
                <div className="ticket-notch bg-white rounded-2xl shadow-xl border border-border p-6 w-full max-w-sm rotate-[2deg] hover:rotate-0 transition-transform duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold tracking-widest text-ink/40 uppercase">Downtown Coffee Co.</span>
                    <span className="text-xs font-mono text-ink/40">#8841</span>
                  </div>
                  <div className="space-y-2.5 text-sm">
                    {[
                      ['House Blend 500g', 1, '$14.00'],
                      ['Oat Milk 1L', 2, '$7.00'],
                      ['Paper Filters', 1, '$5.50'],
                      ['Ceramic Pour-over', 1, '$22.00'],
                    ].map(([name, qty, price]) => (
                      <div key={name} className="flex justify-between text-ink/70">
                        <span>{name} <span className="text-ink/35">×{qty}</span></span>
                        <span className="font-medium text-ink">{price}</span>
                      </div>
                    ))}
                  </div>
                  <div className="ticket-perforation my-4" />
                  <div className="flex justify-between text-sm text-ink/50 mb-1">
                    <span>Subtotal</span><span>$48.50</span>
                  </div>
                  <div className="flex justify-between font-bold text-ink text-lg">
                    <span>Total</span><span>$52.38</span>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-success bg-success-light rounded-full px-2.5 py-1">
                    <Zap size={12} /> Synced to inventory instantly
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="bg-white py-24 sm:py-32 border-y border-border">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center mb-16">
              <h2 className="text-sm font-bold leading-7 text-accent-hover uppercase tracking-wide">Everything you need</h2>
              <p className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Built for how shops actually run
              </p>
            </div>

            <div className="mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-canvas p-8 rounded-2xl border border-border">
                <div className="h-12 w-12 rounded-xl bg-brand-light text-brand flex items-center justify-center mb-6">
                  <Package size={22} />
                </div>
                <h3 className="text-lg font-bold text-ink mb-2">Live inventory</h3>
                <p className="text-ink/60 text-sm leading-relaxed">
                  Stock levels update the moment a sale is rung up — no manual reconciliation, no surprises at close.
                </p>
              </div>

              <div className="bg-canvas p-8 rounded-2xl border border-border">
                <div className="h-12 w-12 rounded-xl bg-accent-light text-accent-hover flex items-center justify-center mb-6">
                  <Zap size={22} />
                </div>
                <h3 className="text-lg font-bold text-ink mb-2">Fast point of sale</h3>
                <p className="text-ink/60 text-sm leading-relaxed">
                  A checkout built for tapping through orders quickly, with receipts that print in one click.
                </p>
              </div>

              <div className="bg-canvas p-8 rounded-2xl border border-border">
                <div className="h-12 w-12 rounded-xl bg-success-light text-success flex items-center justify-center mb-6">
                  <BarChart3 size={22} />
                </div>
                <h3 className="text-lg font-bold text-ink mb-2">Real reporting</h3>
                <p className="text-ink/60 text-sm leading-relaxed">
                  Daily, weekly, and monthly revenue pulled straight from your sales — not a static mock.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Admin strip */}
        <div className="py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="bg-brand rounded-3xl px-8 py-14 sm:px-16 sm:py-20 relative overflow-hidden">
              <div className="absolute inset-0 opacity-[0.06]" style={{
                backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)',
                backgroundSize: '22px 22px',
              }} />
              <div className="relative grid lg:grid-cols-2 gap-10 items-center">
                <div>
                  <div className="h-12 w-12 rounded-xl bg-white/10 text-white flex items-center justify-center mb-6">
                    <ShieldCheck size={22} />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">One dashboard, every shop.</h3>
                  <p className="text-white/70 text-sm leading-relaxed max-w-md">
                    Super admins get a single view across every tenant — create shops,
                    manage owners and cashiers, and suspend access without touching a database.
                  </p>
                </div>
                <div className="flex items-center gap-4 text-white/85 text-sm justify-start lg:justify-end">
                  <div className="flex items-center gap-2">
                    <Users size={16} /> Role-based access
                  </div>
                  <div className="h-4 w-px bg-white/20" />
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} /> Isolated tenant data
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border py-8 text-center">
        <p className="text-sm text-ink/50">
          &copy; {new Date().getFullYear()} shopCore. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
