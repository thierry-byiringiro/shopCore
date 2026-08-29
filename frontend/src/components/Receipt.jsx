import React from 'react';

export default function Receipt({ order }) {
  if (!order) return null;

  // Split totals per currency
  const currencyTotals = order.items.reduce((acc, it) => {
    acc[it.currencyCode] = (acc[it.currencyCode] || 0) + Number(it.unitPrice) * it.quantity;
    return acc;
  }, {});

  return (
    <div id="thermal-receipt" className="font-mono text-xs text-slate-900 leading-relaxed border p-4 bg-white">
      <div className="text-center border-b pb-3">
        <h2 className="font-extrabold text-sm uppercase">ShopCore Store</h2>
        <p>Order: #{order.orderNumber}</p>
        <p>{new Date(order.createdAt).toLocaleString()}</p>
        <p>Payment: {order.paymentMethod}</p>
      </div>

      <div className="py-3 border-b space-y-1">
        {order.items.map((it, idx) => (
          <div key={idx} className="flex justify-between">
            <span className="truncate max-w-[150px]">
              {it.quantity}x {it.productName}
            </span>
            <span>
              {(Number(it.unitPrice) * it.quantity).toLocaleString()} {it.currencyCode}
            </span>
          </div>
        ))}
      </div>

      {/* Multi-Currency Subtotals */}
      <div className="py-2 border-b space-y-1">
        <p className="font-bold uppercase text-[10px] text-slate-500">Totals by Currency:</p>
        {Object.entries(currencyTotals).map(([curr, amt]) => (
          <div key={curr} className="flex justify-between">
            <span>{curr} Total:</span>
            <span className="font-bold">{amt.toLocaleString()} {curr}</span>
          </div>
        ))}
      </div>

      <div className="pt-2 flex justify-between font-extrabold text-sm">
        <span>Grand Total (Base):</span>
        <span>{Number(order.totalBaseCurrency).toLocaleString()} RWF</span>
      </div>

      <p className="text-center text-[10px] text-slate-400 mt-4">Thank you for shopping with us!</p>
    </div>
  );
}