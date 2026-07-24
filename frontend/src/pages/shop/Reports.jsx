import React, { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import { Calendar, DollarSign, TrendingUp } from 'lucide-react';
import './reports.css'; 

// Extend dayjs with the isBetween plugin
dayjs.extend(isBetween);

const sales = [
  { date: '2026-07-01', revenue: 120 },
  { date: '2026-07-02', revenue: 90 },
  { date: '2026-07-03', revenue: 170 },
  { date: '2026-07-04', revenue: 150 },
];

export default function Reports() {
  const [startDate, setStartDate] = useState(dayjs('2026-07-01').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(dayjs('2026-07-04').format('YYYY-MM-DD'));

  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      const saleDate = dayjs(sale.date);
      return saleDate.isBetween(startDate, endDate, 'day', '[]');
    });
  }, [startDate, endDate]);

  const totalRevenue = useMemo(() => filteredSales.reduce((sum, item) => sum + item.revenue, 0), [filteredSales]);

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-8 font-sans text-gray-900">
      <div className="mx-auto max-w-5xl space-y-8">
        
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Sales Reports</h1>
          <p className="mt-1 text-sm text-gray-500">Filter revenue by date range and review performance.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Controls Card */}
          <div className="md:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-2 mb-6">
              <Calendar className="text-blue-600" size={20} />
              <h2 className="text-base font-semibold">Date Range</h2>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 sm:text-sm transition-all"
                />
              </div>
            </div>
          </div>

          {/* Revenue Highlight Card */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-gray-500 mb-1">Total Revenue</p>
            <h3 className="text-3xl font-bold text-gray-900">${totalRevenue.toFixed(2)}</h3>
            <p className="text-xs font-medium text-emerald-600 mt-2 flex items-center gap-1">
              <TrendingUp size={14} /> Selected Period
            </p>
          </div>
        </div>

        {/* Sales Table */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 flex items-center gap-3">
            <DollarSign className="text-emerald-600" size={20} />
            <h2 className="text-base font-semibold text-gray-900">Daily Breakdown</h2>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50 text-gray-500 font-medium border-b border-gray-100">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3 text-right">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredSales.map((sale) => (
                  <tr key={sale.date} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900">{dayjs(sale.date).format('MMMM D, YYYY')}</td>
                    <td className="px-6 py-4 text-right font-medium text-gray-900">${sale.revenue.toFixed(2)}</td>
                  </tr>
                ))}
                {filteredSales.length === 0 && (
                  <tr>
                    <td colSpan="2" className="px-6 py-8 text-center text-gray-400">No sales found for this period.</td>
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