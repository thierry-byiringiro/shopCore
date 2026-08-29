import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import ShopLayout from '../../components/ShopLayout';
import { PlusCircle, PackagePlus, AlertTriangle } from 'lucide-react';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    productId: '',
    sku: '',
    name: '',
    costPrice: '',
    sellingPrice: '',
    defaultCurrency: 'RWF',
    quantity: '',
    supplierName: '',
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    const res = await api.get('/shop/products');
    setProducts(res.data);
  };

  const handleSelectExisting = (prodId) => {
    if (!prodId) {
      setFormData({ ...formData, productId: '', name: '', sku: '', costPrice: '', sellingPrice: '', defaultCurrency: 'RWF' });
      return;
    }
    const found = products.find((p) => p.id === parseInt(prodId, 10));
    if (found) {
      setFormData({
        ...formData,
        productId: found.id,
        name: found.name,
        sku: found.sku || '',
        costPrice: found.costPrice,
        sellingPrice: found.sellingPrice,
        defaultCurrency: found.defaultCurrency,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/shop/stock-in', formData);
      setShowModal(false);
      loadProducts();
      alert('Stock-In logged successfully!');
    } catch (err) {
      alert('Failed: ' + (err.response?.data?.error || err.message));
    }
  };

  return (
    <ShopLayout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Inventory & Stock-In</h2>
            <p className="text-sm text-slate-500">Monitor quantities, reorder points, and log purchases</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg flex items-center space-x-2 text-sm"
          >
            <PackagePlus className="w-4 h-4" />
            <span>Record Stock-In</span>
          </button>
        </div>

        {/* Inventory Table */}
        <div className="bg-white border rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b text-slate-600 uppercase text-xs">
              <tr>
                <th className="px-6 py-4">Item Name</th>
                <th className="px-6 py-4">SKU</th>
                <th className="px-6 py-4">Cost Price</th>
                <th className="px-6 py-4">Selling Price</th>
                <th className="px-6 py-4">Current Stock</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-bold text-slate-800">{p.name}</td>
                  <td className="px-6 py-4 font-mono text-slate-500">{p.sku || '-'}</td>
                  <td className="px-6 py-4">{Number(p.costPrice).toLocaleString()} {p.defaultCurrency}</td>
                  <td className="px-6 py-4 font-semibold text-indigo-600">{Number(p.sellingPrice).toLocaleString()} {p.defaultCurrency}</td>
                  <td className="px-6 py-4 font-bold">{p.currentStock}</td>
                  <td className="px-6 py-4">
                    {p.currentStock <= p.minStockAlert ? (
                      <span className="px-2.5 py-1 bg-rose-50 text-rose-600 rounded-full text-xs font-semibold flex items-center space-x-1 w-fit">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Low Stock</span>
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-semibold">
                        In Stock
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock-In Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="font-bold text-lg text-slate-800">Add or Restock Items</h3>

            <div>
              <label className="text-xs font-semibold text-slate-600">Select Existing (or Create New):</label>
              <select
                onChange={(e) => handleSelectExisting(e.target.value)}
                className="w-full mt-1 p-2 border rounded-lg text-sm"
              >
                <option value="">-- Create Brand New Item --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.currentStock} in stock)</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">Item Name:</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">SKU:</label>
                <input
                  type="text"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs font-semibold text-slate-600">Cost Price:</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.costPrice}
                  onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Selling Price:</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.sellingPrice}
                  onChange={(e) => setFormData({ ...formData, sellingPrice: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Currency:</label>
                <select
                  value={formData.defaultCurrency}
                  onChange={(e) => setFormData({ ...formData, defaultCurrency: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg text-sm"
                >
                  <option value="RWF">RWF</option>
                  <option value="USD">USD</option>
                  <option value="CDF">CDF</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">Quantity to Add:</label>
                <input
                  type="number"
                  required
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Supplier Name:</label>
                <input
                  type="text"
                  value={formData.supplierName}
                  onChange={(e) => setFormData({ ...formData, supplierName: e.target.value })}
                  className="w-full mt-1 p-2 border rounded-lg text-sm"
                />
              </div>
            </div>

            <div className="flex space-x-3 pt-3">
              <button
                type="submit"
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-sm"
              >
                Confirm Stock-In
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