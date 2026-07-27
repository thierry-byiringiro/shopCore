import React from 'react';
import { Link } from 'react-router-dom';
import { Store, BarChart3, Package, Zap, ArrowRight, ShieldCheck } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-white font-sans text-gray-900 selection:bg-blue-100">
      <nav className="border-b border-gray-100 bg-white">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2 text-blue-600 font-bold text-xl tracking-tight">
              <Store size={28} />
              <span>shopCore</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
                Sign In
              </Link>
              <Link to="/login" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition-all">
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main>
        <div className="relative pt-24 pb-32 sm:pt-32 sm:pb-40 overflow-hidden">
          <div className="mx-auto max-w-7xl px-6 lg:px-8 text-center">
            <div className="mx-auto max-w-3xl">
              <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-6xl mb-8">
                The complete platform for <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">modern retail.</span>
              </h1>
              <p className="mt-6 text-lg leading-8 text-gray-600 mb-10">
                Manage your inventory, process sales, and track your store's performance from one beautiful, lightning-fast dashboard. Built for shop owners who want to scale.
              </p>
              <div className="flex items-center justify-center gap-4">
                <Link to="/login" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-blue-500 transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                  Access Your Dashboard <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-50 py-24 sm:py-32">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center mb-16">
              <h2 className="text-base font-semibold leading-7 text-blue-600">Everything you need</h2>
              <p className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                Streamline your daily operations
              </p>
            </div>
            
            <div className="mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                <div className="h-12 w-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-6">
                  <Package size={24} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Smart Inventory</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Track stock levels in real-time, get low-stock alerts, and manage product variations effortlessly.
                </p>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                <div className="h-12 w-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6">
                  <Zap size={24} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Fast POS</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  A lightning-fast point of sale interface designed to get your customers checked out in seconds.
                </p>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                <div className="h-12 w-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-6">
                  <BarChart3 size={24} />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Actionable Reports</h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Generate instant reports on sales trends, best-selling items, and revenue growth.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white py-8 border-t border-gray-100 text-center">
        <p className="text-sm text-gray-500">
          &copy; {new Date().getFullYear()} shopCore Inc. All rights reserved.
        </p>
      </footer>
    </div>
  );
}