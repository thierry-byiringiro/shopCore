import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import ShopLayout from '../../components/ShopLayout';
import { Calendar, DollarSign, TrendingUp, ShoppingBag } from 'lucide-react';

export default function Reports() {
  const [range, setRange] = useState('daily');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [data, setData] = useState(null);

  useEffect(() => {
    fetchReport();
  }, [range, date]);

  const fetchReport = async () => {
    const res = await api.get(`/shop/reports?range=${range}&date=${date}`);
    setData(res.data);
  };

  return (
    <ShopLayout>
      <div className="p-6 space-y-6">
        {/* Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Financial Reports & Income</h2>
            <p className="text-sm text-slate-500">Track gross sales, cost of goods, and net profit margins</p>
          </div>

          <div className="flex items-center space-x-3">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="p-2 border rounded-lg text-sm font-semibold text-slate-700"
            />
            <div className="flex border rounded-lg overflow-hidden bg-white">
              {['daily', 'weekly', 'monthly', 'annual'].map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`px-3 py-1.5 text-xs font-bold uppercase transition ${
                    range === r ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Metrics Cards */}
        {data && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-xl border shadow-sm flex items-center space-x-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-lg">
                <DollarSign className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">Gross Revenue</p>
                <h3 className="text-xl font-bold text-slate-800">
                  {Number(data.totalRevenueBase).toLocaleString()} RWF
                </h3>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border shadow-sm flex items-center space-x-4">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">Net Profit (Income)</p>
                <h3 className="text-xl font-bold text-emerald-600">
                  {Number(data.netIncomeBase).toLocaleString()} RWF
                </h3>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border shadow-sm flex items-center space-x-4">
              <div className="p-3 bg-rose-50 text-rose-600 rounded-lg">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">Total Cost of Goods</p>
                <h3 className="text-xl font-bold text-slate-800">
                  {Number(data.totalCostBase).toLocaleString()} RWF
                </h3>
              </div>
            </div>

            <div className="bg-white p-5 rounded-xl border shadow-sm flex items-center space-x-4">
              <div className="p-3 bg-amber-50 text-amber-600 rounded-lg">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs text-slate-500 font-semibold">Orders Completed</p>
                <h3 className="text-xl font-bold text-slate-800">{data.orderCount}</h3>
              </div>
            </div>
          </div>
        )}

        {/* Currency Collected Breakdown */}
        {data?.currencyBreakdown && (
          <div className="bg-white p-5 rounded-xl border">
            <h3 className="text-sm font-bold text-slate-700 mb-3">Collected Native Currency Breakdown:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {Object.entries(data.currencyBreakdown).map(([curr, amt]) => (
                <div key={curr} className="p-3 bg-slate-50 rounded-lg border">
                  <span className="text-xs text-slate-400 uppercase font-bold">{curr} Collected</span>
                  <p className="text-lg font-bold text-slate-800 mt-1">
                    {Number(amt).toLocaleString()} {curr}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ShopLayout>
  );
}