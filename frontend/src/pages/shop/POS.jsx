import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { ShoppingCart, Plus, Minus, Package } from 'lucide-react';
import api from '../../services/api';
import Receipt from '../../components/Receipt';

export default function POS() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [loading, setLoading] = useState(false);
  const [lastSale, setLastSale] = useState(null);
  const receiptRef = useRef();

  const loadProducts = async () => {
    try {
      const response = await api.get('/shop/inventory');
      setProducts(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const addToCart = (product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.productId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { productId: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
  };

  const updateQuantity = (productId, nextQuantity) => {
    if (nextQuantity <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCart((prev) => prev.map((item) => (item.productId === productId ? { ...item, quantity: nextQuantity } : item)));
  };

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);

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
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 font-sans text-gray-900 flex flex-col">
      <div className="mx-auto w-full max-w-7xl flex-1 grid gap-6 lg:grid-cols-[1.5fr_1fr] xl:grid-cols-[2fr_1fr]">
        
        {/* Left Side: Product Grid */}
        <div className="flex flex-col space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">Point of Sale</h1>
            <p className="mt-1 text-sm text-gray-500">Tap items to add them to the current transaction.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {products.map((product) => (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                className="group flex flex-col justify-between text-left rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:border-blue-500 hover:ring-1 hover:ring-blue-500 hover:shadow-md transition-all h-32"
              >
                <div>
                  <h3 className="font-semibold text-gray-900 leading-tight">{product.name}</h3>
                  <span className="inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                    Stock: {product.quantity}
                  </span>
                </div>
                <div className="font-bold text-blue-600 text-lg">
                  ${Number(product.price).toFixed(2)}
                </div>
              </button>
            ))}
            {products.length === 0 && (
              <div className="col-span-full py-12 flex flex-col items-center justify-center text-gray-400 bg-white rounded-xl border border-dashed border-gray-300">
                <Package size={32} className="mb-2 text-gray-300" />
                <p>No products available.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Cart Sidebar */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm flex flex-col h-[calc(100vh-3rem)] sticky top-6">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
            <ShoppingCart className="text-blue-600" size={20} />
            <h2 className="text-lg font-semibold text-gray-900">Current Order</h2>
          </div>

          <div className="px-6 py-4 border-b border-gray-100">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Customer</label>
            <input
              type="text"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm transition-all"
              placeholder="Walk-in Customer"
            />
          </div>

          <div className="flex-1 overflow-y-auto p-2">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <ShoppingCart size={48} className="mb-4 text-gray-200" />
                <p>Cart is empty</p>
              </div>
            ) : (
              <div className="space-y-2 p-4">
                {cart.map((item) => (
                  <div key={item.productId} className="flex flex-col gap-2 rounded-xl border border-gray-100 bg-gray-50/50 p-3">
                    <div className="flex justify-between items-start">
                      <span className="font-medium text-gray-900">{item.name}</span>
                      <span className="font-semibold text-gray-900">${(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">${Number(item.price).toFixed(2)} each</span>
                      <div className="flex items-center bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <button 
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="p-1.5 text-gray-500 hover:bg-gray-50 hover:text-red-600 transition-colors"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm font-medium text-gray-900">{item.quantity}</span>
                        <button 
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="p-1.5 text-gray-500 hover:bg-gray-50 hover:text-blue-600 transition-colors"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
            <div className="flex justify-between items-center mb-4 text-lg">
              <span className="font-semibold text-gray-600">Total</span>
              <span className="font-bold text-gray-900 text-2xl">${subtotal.toFixed(2)}</span>
            </div>
            <button
              onClick={handleProcessSale}
              disabled={!cart.length || loading}
              className="w-full flex justify-center items-center rounded-xl bg-blue-600 px-4 py-4 text-base font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? 'Processing...' : 'Charge & Print'}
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