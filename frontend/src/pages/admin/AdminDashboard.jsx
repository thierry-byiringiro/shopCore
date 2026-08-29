import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import ShopLayout from '../../components/ShopLayout';
import { Store, Plus, Shield, Ban, CheckCircle } from 'lucide-react';

export default function AdminDashboard() {
  const [shops, setShops] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    ownerName: '',
    phone: '',
    baseCurrency: 'RWF',
    adminEmail: '',
    adminPassword: '',
  });

  useEffect(() => {
    loadShops();
  }, []);

  const loadShops = async () => {
    const res = await api.get('/admin/shops');
    setShops(res.data);
  };

  const handleToggle = async (shop) => {
    const nextStatus = shop.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    if (!window.confirm(`Are you sure you want to change ${shop.name} to ${nextStatus}?`)) return;

    await api.patch(`/admin/shops/${shop.id}/status`, { status: nextStatus });
    loadShops();
  };

  const handleCreateShop = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/shops', formData);
      setShowModal(false);
      loadShops();
      alert('Shop registered successfully!');
    } catch (err) {
      alert('Failed to register shop');
    }
  };

  return (
    <ShopLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Super Admin Panel</h2>
            <p className="text-sm text-slate-500">Manage all tenant shops, subscriptions, and system-wide access</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg flex items-center space-x-2 text-sm shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Onboard New Shop</span>
          </button>
        </div>

        {/* Shops List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {shops.map((s) => (
            <div key={s.id} className="bg-white border rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div className="flex items-center space-x-3">
                  <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Store className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">{s.name}</h3>
                    <p className="text-xs text-slate-400">{s.ownerName} • {s.phone}</p>
                  </div>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                  s.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                }`}>
                  {s.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs py-2 bg-slate-50 rounded-lg">
                <div>
                  <p className="text-slate-400">Products</p>
                  <p className="font-bold text-sm text-slate-700">{s._count.products}</p>
                </div>
                <div>
                  <p className="text-slate-400">Orders</p>
                  <p className="font-bold text-sm text-slate-700">{s._count.orders}</p>
                </div>
                <div>
                  <p className="text-slate-400">Base Curr</p>
                  <p className="font-bold text-sm text-slate-700">{s.baseCurrency}</p>
                </div>
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  onClick={() => handleToggle(s)}
                  className={`w-full py-2 rounded-lg text-xs font-bold flex items-center justify-center space-x-1.5 transition ${
                    s.status === 'ACTIVE'
                      ? 'border border-rose-300 text-rose-600 hover:bg-rose-50'
                      : 'bg-emerald-600 text-white hover:bg-emerald-700'
                  }`}
                >
                  {s.status === 'ACTIVE' ? <Ban className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                  <span>{s.status === 'ACTIVE' ? 'Block Access' : 'Activate Shop'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Onboard Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleCreateShop} className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="font-bold text-lg text-slate-800">Register New Tenant Shop</h3>
            <div>
              <label className="text-xs font-semibold">Shop Name:</label>
              <input
                type="text"
                required
                className="w-full mt-1 p-2 border rounded-lg text-sm"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Owner Name:</label>
              <input
                type="text"
                required
                className="w-full mt-1 p-2 border rounded-lg text-sm"
                value={formData.ownerName}
                onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold">Phone:</label>
                <input
                  type="text"
                  className="w-full mt-1 p-2 border rounded-lg text-sm"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs font-semibold">Base Currency:</label>
                <input
                  type="text"
                  required
                  className="w-full mt-1 p-2 border rounded-lg text-sm"
                  value={formData.baseCurrency}
                  onChange={(e) => setFormData({ ...formData, baseCurrency: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold">Admin Login Email:</label>
              <input
                type="email"
                required
                className="w-full mt-1 p-2 border rounded-lg text-sm"
                value={formData.adminEmail}
                onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-semibold">Admin Password:</label>
              <input
                type="password"
                required
                className="w-full mt-1 p-2 border rounded-lg text-sm"
                value={formData.adminPassword}
                onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
              />
            </div>
            <div className="flex space-x-3 pt-3">
              <button
                type="submit"
                className="flex-1 py-2 bg-indigo-600 text-white font-bold rounded-lg text-sm"
              >
                Save Shop
              </button>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="flex-1 py-2 border font-bold rounded-lg text-slate-600 text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </ShopLayout>
  );
}