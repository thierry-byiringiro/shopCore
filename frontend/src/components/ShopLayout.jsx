import React, { useContext, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Store, Package, BarChart3, Settings, LogOut, ShoppingCart, Menu, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

export default function ShopLayout() {
  const { logout, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Point of Sale', path: '/shop/pos', icon: ShoppingCart },
    { name: 'Inventory', path: '/shop/inventory', icon: Package },
    { name: 'Reports', path: '/shop/reports', icon: BarChart3 },
    { name: 'Settings', path: '/shop/settings', icon: Settings },
  ];

  const initials = (user?.name || 'Shop Owner')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const SidebarContent = () => (
    <>
      <div className="h-16 flex items-center px-6 border-b border-border shrink-0">
        <div className="flex items-center gap-2.5 text-brand font-bold text-lg tracking-tight">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">
            <Store size={17} />
          </div>
          <span>shopCore</span>
        </div>
      </div>

      {user?.shopName && (
        <div className="px-6 py-3 border-b border-border">
          <p className="text-[11px] font-bold text-ink/40 uppercase tracking-wider">Shop</p>
          <p className="text-sm font-semibold text-ink truncate">{user.shopName}</p>
        </div>
      )}

      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-brand-light text-brand'
                  : 'text-ink/60 hover:bg-black/[0.03] hover:text-ink'
              }`
            }
          >
            <item.icon size={18} strokeWidth={2.25} />
            {item.name}
          </NavLink>
        ))}
      </div>

      <div className="p-4 border-t border-border shrink-0">
        <div className="flex items-center gap-3 px-3 py-2 mb-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-light text-accent-hover text-xs font-bold">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink truncate">{user?.name || 'Shop Owner'}</p>
            <p className="text-xs text-ink/50 truncate">{user?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold text-danger hover:bg-danger-light transition-colors"
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 flex-shrink-0 bg-white border-r border-border flex-col">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-50 w-64 bg-white border-r border-border flex flex-col">
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <div className="md:hidden h-14 flex items-center justify-between px-4 border-b border-border bg-white shrink-0">
          <div className="flex items-center gap-2 text-brand font-bold tracking-tight">
            <Store size={18} />
            <span>shopCore</span>
          </div>
          <button onClick={() => setMobileOpen(true)} className="p-2 text-ink/60 hover:text-ink">
            <Menu size={22} />
          </button>
        </div>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}