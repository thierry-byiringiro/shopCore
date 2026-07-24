import React, { forwardRef } from 'react';

const Receipt = forwardRef(function Receipt({ sale, items, customerName = 'Walk-in Customer' }, ref) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  return (
    <div ref={ref} className="max-w-md rounded border border-gray-300 bg-white p-6 text-sm text-gray-800">
      <div className="text-center">
        <h2 className="text-lg font-semibold">ShopCore POS</h2>
        <p className="text-xs text-gray-500">Official receipt</p>
      </div>

      <div className="mt-4 space-y-1 text-xs">
        <p>Receipt #: {sale?.id ?? '---'}</p>
        <p>Customer: {customerName}</p>
        <p>Date: {new Date().toLocaleString()}</p>
      </div>

      <div className="mt-4 border-t border-b border-gray-200 py-2">
        {items.map((item) => (
          <div key={item.productId} className="flex justify-between py-1">
            <span>{item.name} x {item.quantity}</span>
            <span>${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 space-y-1 text-xs">
        <div className="flex justify-between"><span>Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
        <div className="flex justify-between"><span>Tax</span><span>${tax.toFixed(2)}</span></div>
        <div className="flex justify-between font-semibold"><span>Total</span><span>${total.toFixed(2)}</span></div>
      </div>

      <div className="mt-4 border-t border-gray-200 pt-3 text-center text-[11px] text-gray-500">
        <p>Thank you for shopping with ShopCore.</p>
      </div>
    </div>
  );
});

export default Receipt;
