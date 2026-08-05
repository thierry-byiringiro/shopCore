import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { ShoppingCart, Plus, Minus, Package, Search, Trash2 } from 'lucide-react';
import api from '../../services/api';
import Receipt from '../../components/Receipt';

export default function POS() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [loading, setLoading] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const [lastSale, setLastSale] = useState(null);
  const [search, setSearch] = useState('');
  const receiptRef = useRef();

  const loadProducts = async () => {
    try {
      const response = await api.get('/shop/inventory');
      setProducts(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setInitialLoad(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const addToCart = (product) => {
    if (product.quantity <= 0) return;
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.quantity) return prev;
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { productId: product.id, name: product.name, price: product.price, quantity: 1, maxStock: product.quantity }];
    });
  };

  const updateQuantity = (productId, nextQuantity) => {
    if (nextQuantity <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCart((prev) => prev.map((item) => (item.productId === productId ? { ...item, quantity: Math.min(nextQuantity, item.maxStock) } : item)));
  };

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  const itemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const filteredProducts = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  const handleProcessSale = async () => {
    if (!cart.length) return;
    setLoading(true);
    try {
      const payload = {
        items: cart.map((item) => ({ productId: item.productId, quantity: item.quantity })),
      };
      const response = await api.post('/shop/processSale', payload);
      setLastSale(response.data);
      setCart([]);
      await loadProducts();
      handlePrintReceipt();
    } catch (error) {
      console.error(error);
      alert('Sale could not be processed');
    } finally {
      setLoading(false);
    }
  };

  const handlePrintReceipt = useReactToPrint({
    contentRef: receiptRef,
    documentTitle: 'ShopCore-Receipt',
  });

  return (
    <div className="p-4 md:p-6 flex flex-col">
      <div className="mx-auto w-full max-w-7xl flex-1 grid gap-6 lg:grid-cols-[1.5fr_1fr] xl:grid-cols-[2fr_1fr]">

        {/* Left Side: Product Grid */}
        <div className="flex flex-col space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-ink">Point of Sale</h1>
              <p className="mt-1 text-sm text-ink/55">Tap an item to add it to the order.</p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/30" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products…"
                className="w-full rounded-lg border border-border bg-white pl-9 pr-3 py-2.5 text-sm focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5">
            {initialLoad && [...Array(8)].map((_, i) => (
              <div key={i} className="h-32 rounded-xl border border-border bg-white p-4 animate-pulse">
                <div className="h-4 w-3/4 bg-black/5 rounded mb-2" />
                <div className="h-3 w-1/2 bg-black/5 rounded" />
              </div>
            ))}
            {!initialLoad && filteredProducts.map((product) => {
              const outOfStock = product.quantity <= 0;
              const inCartQty = cart.find((c) => c.productId === product.id)?.quantity || 0;
              const maxedOut = inCartQty >= product.quantity;
              return (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  disabled={outOfStock || maxedOut}
                  className={`group relative flex flex-col justify-between text-left rounded-xl border p-4 h-32 transition-all ${
                    outOfStock || maxedOut
                      ? 'border-border bg-black/[0.02] opacity-50 cursor-not-allowed'
                      : 'border-border bg-white shadow-sm hover:border-brand hover:ring-1 hover:ring-brand hover:shadow-md'
                  }`}
                >
                  {inCartQty > 0 && (
                    <span className="absolute -top-2 -right-2 h-5 min-w-5 px-1 flex items-center justify-center rounded-full bg-accent text-white text-[11px] font-bold shadow-sm">
                      {inCartQty}
                    </span>
                  )}
                  <div>
                    <h3 className="font-semibold text-ink leading-tight">{product.name}</h3>
                    <span className={`inline-block mt-1.5 text-xs font-medium px-2 py-0.5 rounded-full ${
                      outOfStock ? 'bg-danger-light text-danger' : 'bg-black/[0.04] text-ink/50'
                    }`}>
                      {outOfStock ? 'Out of stock' : `${product.quantity} in stock`}
                    </span>
                  </div>
                  <div className="font-bold text-brand text-lg">
                    ${Number(product.price).toFixed(2)}
                  </div>
                </button>
              );
            })}
            {!initialLoad && filteredProducts.length === 0 && (
              <div className="col-span-full py-16 flex flex-col items-center justify-center text-ink/40 bg-white rounded-xl border border-dashed border-border">
                <Package size={28} className="mb-2 text-ink/20" />
                <p className="text-sm">{search ? 'No products match your search.' : 'No products available.'}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Cart Sidebar */}
        <div className="bg-white rounded-2xl border border-border shadow-sm flex flex-col h-[calc(100vh-3rem)] sticky top-6">
          <div className="px-6 py-5 border-b border-border flex items-center gap-3">
            <ShoppingCart className="text-brand" size={19} />
            <h2 className="text-base font-bold text-ink">Current order</h2>
            {itemCount > 0 && (
              <span className="ml-auto text-xs font-semibold text-ink/40">{itemCount} item{itemCount !== 1 ? 's' : ''}</span>
            )}
          </div>

          <div className="px-6 py-4 border-b border-border">
            <label className="block text-xs font-bold text-ink/40 uppercase tracking-wider mb-2">Customer</label>
            <input
              type="text"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              className="block w-full rounded-lg border border-border px-3 py-2 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
              placeholder="Walk-in Customer"
            />
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-ink/35">
                <ShoppingCart size={44} className="mb-4 text-ink/15" />
                <p className="text-sm">Cart is empty</p>
              </div>
            ) : (
              <div className="space-y-2 p-4">
                {cart.map((item) => (
                  <div key={item.productId} className="flex flex-col gap-2 rounded-xl border border-border bg-canvas/60 p-3">
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-semibold text-ink text-sm">{item.name}</span>
                      <span className="font-bold text-ink text-sm whitespace-nowrap">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-ink/50">${Number(item.price).toFixed(2)} each</span>
                      <div className="flex items-center bg-white rounded-lg border border-border shadow-sm overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="p-1.5 text-ink/50 hover:bg-danger-light hover:text-danger transition-colors"
                        >
                          {item.quantity === 1 ? <Trash2 size={13} /> : <Minus size={13} />}
                        </button>
                        <span className="w-7 text-center text-sm font-semibold text-ink">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          disabled={item.quantity >= item.maxStock}
                          className="p-1.5 text-ink/50 hover:bg-brand-light hover:text-brand disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink/50 transition-colors"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 border-t border-border bg-canvas rounded-b-2xl">
            <div className="flex justify-between items-center mb-4">
              <span className="font-semibold text-ink/60 text-sm">Total</span>
              <span className="font-bold text-ink text-2xl">${subtotal.toFixed(2)}</span>
            </div>
            <button
              onClick={handleProcessSale}
              disabled={!cart.length || loading}
              className="w-full flex justify-center items-center rounded-xl bg-accent px-4 py-4 text-base font-bold text-white shadow-sm hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Processing…' : 'Charge & print'}
            </button>
          </div>
        </div>
      </div>

      <div className="hidden">
        <Receipt ref={receiptRef} sale={lastSale} items={cart} customerName={customerName} />
      </div>
    </div>
  );
}
