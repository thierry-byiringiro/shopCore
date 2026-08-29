import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import ShopLayout from '../../components/ShopLayout';
import Receipt from '../../components/Receipt';
import { Search, PauseCircle, PlayCircle, Plus, Trash2, Printer, CheckCircle } from 'lucide-react';

export default function POS() {
  const [products, setProducts] = useState([]);
  const [exchangeRates, setExchangeRates] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [waitingOrders, setWaitingOrders] = useState([]);
  const [completedOrder, setCompletedOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('CASH');

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    const [prodRes, rateRes, waitRes] = await Promise.all([
      api.get('/shop/products'),
      api.get('/shop/exchange-rates'),
      api.get('/shop/orders/waiting'),
    ]);
    setProducts(prodRes.data);
    setExchangeRates(rateRes.data);
    setWaitingOrders(waitRes.data);
  };

  const getRate = (currency) => {
    const r = exchangeRates.find((e) => e.currencyCode === currency);
    return r ? Number(r.rateToBase) : 1;
  };

  const addToCart = (product) => {
    if (product.currentStock <= 0) {
      alert('Product is out of stock!');
      return;
    }
    const exists = cart.find((item) => item.productId === product.id);
    if (exists) {
      if (exists.quantity + 1 > product.currentStock) {
        alert('Cannot add more than existing stock');
        return;
      }
      setCart(cart.map((i) => (i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i)));
    } else {
      setCart([
        ...cart,
        {
          productId: product.id,
          productName: product.name,
          unitPrice: Number(product.sellingPrice),
          currencyCode: product.defaultCurrency,
          quantity: 1,
        },
      ]);
    }
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  // Grouped multi-currency breakdown
  const currencyTotals = cart.reduce((acc, item) => {
    acc[item.currencyCode] = (acc[item.currencyCode] || 0) + item.unitPrice * item.quantity;
    return acc;
  }, {});

  // Grand total in Base Currency (e.g. RWF)
  const grandTotalBase = cart.reduce((total, item) => {
    return total + item.unitPrice * item.quantity * getRate(item.currencyCode);
  }, 0);

  const handleHoldOrder = async () => {
    if (cart.length === 0) return;
    try {
      await api.post('/shop/orders', {
        items: cart,
        status: 'PENDING_PAYMENT',
        paymentMethod: 'HOLD',
      });
      setCart([]);
      fetchInitialData();
      alert('Order placed in waiting queue.');
    } catch (err) {
      alert('Failed to park order: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    try {
      const res = await api.post('/shop/orders', {
        items: cart,
        status: 'PAID',
        paymentMethod,
      });
      setCompletedOrder(res.data);
      setCart([]);
      fetchInitialData();
    } catch (err) {
      alert('Checkout failed: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleResumeOrder = async (order) => {
    try {
      await api.patch(`/shop/orders/${order.id}/complete`, { paymentMethod });
      setCompletedOrder(order);
      fetchInitialData();
      alert('Parked order paid and completed!');
    } catch (err) {
      alert('Failed to complete parked order');
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.sku && p.sku.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <ShopLayout>
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Product Catalog & Scanner */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800">Point of Sale</h2>
            <div className="relative w-72">
              <Search className="w-5 h-5 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search products or scan SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 overflow-y-auto max-h-[650px] p-1">
            {filteredProducts.map((p) => (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                disabled={p.currentStock <= 0}
                className={`p-4 rounded-xl border text-left flex flex-col justify-between transition ${
                  p.currentStock <= 0
                    ? 'opacity-40 bg-slate-100 cursor-not-allowed'
                    : 'bg-white hover:border-indigo-500 hover:shadow-md'
                }`}
              >
                <div>
                  <span className="text-xs text-slate-400 font-mono">{p.sku || 'NO-SKU'}</span>
                  <h3 className="font-semibold text-slate-800 mt-1 line-clamp-2">{p.name}</h3>
                </div>
                <div className="mt-4 flex justify-between items-end">
                  <span className="font-bold text-indigo-600">
                    {Number(p.sellingPrice).toLocaleString()} {p.defaultCurrency}
                  </span>
                  <span className="text-xs text-slate-500">{p.currentStock} in stock</span>
                </div>
              </button>
            ))}
          </div>

          {/* Waiting Queue List */}
          {waitingOrders.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <h3 className="text-sm font-bold text-amber-800 flex items-center space-x-2">
                <PauseCircle className="w-4 h-4" />
                <span>Waiting Queue ({waitingOrders.length} Parked Carts)</span>
              </h3>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                {waitingOrders.map((ord) => (
                  <div key={ord.id} className="bg-white p-3 rounded-lg border flex justify-between items-center">
                    <div>
                      <p className="text-xs font-mono font-bold">{ord.orderNumber}</p>
                      <p className="text-xs text-slate-500">{ord.items.length} items</p>
                    </div>
                    <button
                      onClick={() => handleResumeOrder(ord)}
                      className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded text-xs font-semibold flex items-center space-x-1"
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>Pay</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Multi-Currency Cart & Terminal */}
        <div className="bg-white border rounded-xl p-5 flex flex-col justify-between shadow-sm h-fit">
          <div>
            <h3 className="font-bold text-lg text-slate-800 border-b pb-3">Active Order</h3>
            <div className="divide-y max-h-80 overflow-y-auto mt-2">
              {cart.length === 0 ? (
                <p className="text-center py-10 text-slate-400 text-sm">Cart is empty</p>
              ) : (
                cart.map((item, idx) => (
                  <div key={idx} className="py-2.5 flex justify-between items-center">
                    <div>
                      <p className="font-semibold text-sm text-slate-800">{item.productName}</p>
                      <p className="text-xs text-slate-500">
                        {item.quantity} x {item.unitPrice.toLocaleString()} {item.currencyCode}
                      </p>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="font-mono text-sm font-bold">
                        {(item.quantity * item.unitPrice).toLocaleString()} {item.currencyCode}
                      </span>
                      <button
                        onClick={() => removeFromCart(idx)}
                        className="text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="border-t pt-4 mt-6 space-y-4">
            {/* Multi-Currency Totals Display */}
            <div className="bg-slate-50 p-3 rounded-lg space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Currency Itemized Breakdown:
              </span>
              {Object.entries(currencyTotals).map(([curr, total]) => (
                <div key={curr} className="flex justify-between text-sm">
                  <span>{curr} Total:</span>
                  <span className="font-bold">
                    {total.toLocaleString()} {curr}
                  </span>
                </div>
              ))}
              <div className="border-t pt-2 flex justify-between text-base font-extrabold text-indigo-700">
                <span>Grand Total (Base):</span>
                <span>{grandTotalBase.toLocaleString()} RWF</span>
              </div>
            </div>

            {/* Payment Mode Selector */}
            <div className="flex space-x-2">
              {['CASH', 'MOMO', 'CARD', 'SPLIT'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setPaymentMethod(mode)}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg border transition ${
                    paymentMethod === mode ? 'bg-indigo-600 text-white border-indigo-600' : 'text-slate-600'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>

            {/* Checkout & Hold Action Buttons */}
            <div className="flex space-x-3">
              <button
                onClick={handleHoldOrder}
                className="flex-1 py-3 border border-amber-500 text-amber-600 hover:bg-amber-50 font-bold rounded-xl text-sm flex items-center justify-center space-x-1"
              >
                <PauseCircle className="w-4 h-4" />
                <span>Hold Cart</span>
              </button>

              <button
                onClick={handleCheckout}
                className="flex-[2] py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm shadow-md flex items-center justify-center space-x-1"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Complete Payment</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Receipt Modal */}
      {completedOrder && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full">
            <Receipt order={completedOrder} />
            <div className="mt-4 flex space-x-3">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2 bg-indigo-600 text-white font-bold rounded-lg flex items-center justify-center space-x-1 text-sm"
              >
                <Printer className="w-4 h-4" />
                <span>Print</span>
              </button>
              <button
                onClick={() => setCompletedOrder(null)}
                className="flex-1 py-2 border font-bold rounded-lg text-slate-600 text-sm"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </ShopLayout>
  );
}