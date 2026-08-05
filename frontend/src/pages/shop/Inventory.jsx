import React, { useEffect, useState } from 'react';
import { AlertCircle, Edit, Trash2, Package, Plus, X, Search } from 'lucide-react';
import api from '../../services/api';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: '', price: '', quantity: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState('');

  const loadProducts = async () => {
    try {
      const response = await api.get('/shop/inventory');
      setProducts(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load inventory');
    } finally {
      setInitialLoad(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const resetForm = () => {
    setForm({ name: '', price: '', quantity: '' });
    setEditingId(null);
    setFormOpen(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (editingId) {
        await api.put(`/shop/products/${editingId}`, form);
      } else {
        await api.post('/shop/products', form);
      }
      resetForm();
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to save product');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({ name: product.name, price: product.price, quantity: product.quantity });
    setFormOpen(true);
  };

  const handleDelete = async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/shop/products/${productId}`);
      await loadProducts();
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete product');
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const lowStockCount = products.filter((p) => p.quantity <= 10).length;

  return (
    <div className="p-6 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">Inventory</h1>
            <p className="mt-1 text-sm text-ink/55">
              {products.length} product{products.length !== 1 ? 's' : ''} tracked
              {lowStockCount > 0 && (
                <span className="text-accent-hover font-medium"> · {lowStockCount} running low</span>
              )}
            </p>
          </div>
          <button
            onClick={() => { resetForm(); setFormOpen(true); }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-hover transition-all"
          >
            <Plus size={16} /> Add product
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-lg bg-danger-light p-4 border border-danger/15 text-danger">
            <AlertCircle size={18} />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Add/Edit Form */}
        {formOpen && (
          <div className="bg-white rounded-xl border border-border shadow-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-bold text-ink">{editingId ? 'Edit product' : 'New product'}</h2>
              <button onClick={resetForm} className="text-ink/40 hover:text-ink transition-colors">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="md:col-span-1">
                <label className="block text-sm font-semibold text-ink/70 mb-1.5">Product name</label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="block w-full rounded-lg border border-border px-3.5 py-2.5 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                  placeholder="e.g. Wireless Mouse"
                />
              </div>
              <div className="md:col-span-1">
                <label className="block text-sm font-semibold text-ink/70 mb-1.5">Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="block w-full rounded-lg border border-border px-3.5 py-2.5 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                  placeholder="0.00"
                />
              </div>
              <div className="md:col-span-1">
                <label className="block text-sm font-semibold text-ink/70 mb-1.5">Stock quantity</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  className="block w-full rounded-lg border border-border px-3.5 py-2.5 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                  placeholder="0"
                />
              </div>
              <div className="md:col-span-1 flex gap-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-hover disabled:opacity-50 transition-all"
                >
                  {loading ? 'Saving…' : editingId ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Inventory Table */}
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-brand-light text-brand rounded-lg">
                <Package size={18} />
              </div>
              <h2 className="text-sm font-bold text-ink">Current stock</h2>
            </div>
            <div className="relative w-full max-w-xs">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/30" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products…"
                className="w-full rounded-lg border border-border pl-9 pr-3 py-2 text-sm focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light transition-all"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-canvas text-ink/50 font-semibold border-b border-border">
                <tr>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Price</th>
                  <th className="px-6 py-3">Stock level</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {initialLoad && (
                  [...Array(3)].map((_, i) => (
                    <tr key={i}>
                      <td className="px-6 py-4"><div className="h-4 w-32 bg-black/5 rounded animate-pulse" /></td>
                      <td className="px-6 py-4"><div className="h-4 w-16 bg-black/5 rounded animate-pulse" /></td>
                      <td className="px-6 py-4"><div className="h-6 w-20 bg-black/5 rounded-full animate-pulse" /></td>
                      <td className="px-6 py-4" />
                    </tr>
                  ))
                )}
                {!initialLoad && filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-canvas/60 transition-colors">
                    <td className="px-6 py-4 font-semibold text-ink">{product.name}</td>
                    <td className="px-6 py-4 text-ink/70">${Number(product.price).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                        product.quantity > 10
                          ? 'bg-success-light text-success'
                          : product.quantity > 0
                          ? 'bg-accent-light text-accent-hover'
                          : 'bg-danger-light text-danger'
                      }`}>
                        {product.quantity === 0 ? 'Out of stock' : `${product.quantity} in stock`}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1">
                        <button
                          onClick={() => handleEdit(product)}
                          className="p-2 text-ink/40 hover:text-brand hover:bg-brand-light rounded-lg transition-colors"
                        >
                          <Edit size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-ink/40 hover:text-danger hover:bg-danger-light rounded-lg transition-colors"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!initialLoad && filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan="4" className="px-6 py-16 text-center">
                      <Package size={28} className="mx-auto mb-3 text-ink/20" />
                      <p className="text-ink/50 text-sm">
                        {search ? 'No products match your search.' : 'No products yet. Add your first one above.'}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
