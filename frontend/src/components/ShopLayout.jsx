import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShoppingCart, Package, BarChart3, Settings, ShieldAlert, LogOut, Store } from 'lucide-react';

export default function ShopLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const isShopAdmin = user?.role === 'SHOP_ADMIN';

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-800">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col justify-between hidden md:flex">
        <div>
          <div className="p-6 border-b border-slate-800 flex items-center space-x-3">
            <Store className="w-7 h-7 text-indigo-400" />
            <div>
              <h1 className="font-bold text-lg leading-tight">ShopCore POS</h1>
              <p className="text-xs text-slate-400">{user?.shop?.name || 'System Admin'}</p>
            </div>
          </div>

          <nav className="p-4 space-y-1">
            {isSuperAdmin && (
              <Link
                to="/admin/dashboard"
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                  location.pathname.startsWith('/admin') ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <ShieldAlert className="w-5 h-5" />
                <span>Super Admin</span>
              </Link>
            )}

            {!isSuperAdmin && (
              <>
                <Link
                  to="/pos"
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                    location.pathname === '/pos' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <ShoppingCart className="w-5 h-5" />
                  <span>POS Terminal</span>
                </Link>

                {isShopAdmin && (
                  <>
                    <Link
                      to="/inventory"
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                        location.pathname === '/inventory' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <Package className="w-5 h-5" />
                      <span>Stock & Inventory</span>
                    </Link>

                    <Link
                      to="/reports"
                      className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                        location.pathname === '/reports' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      <BarChart3 className="w-5 h-5" />
                      <span>Financial Reports</span>
                    </Link>
                  </>
                )}

                <Link
                  to="/settings"
                  className={`flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
                    location.pathname === '/settings' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <Settings className="w-5 h-5" />
                  <span>Settings & Rates</span>
                </Link>
              </>
            )}
          </nav>
        </div>

        {/* User Card */}
        <div className="p-4 border-t border-slate-800 flex items-center justify-between">
          <div className="truncate">
            <p className="text-sm font-semibold truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 uppercase">{user?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="text-slate-400 hover:text-rose-400 p-1 rounded-lg transition"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {children}
      </main>
    </div>
  );
}