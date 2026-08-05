import React, { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { Calendar, DollarSign, TrendingUp, ShoppingBag, AlertCircle, Award } from 'lucide-react';
import api from '../../services/api';

export default function Reports() {
  const [startDate, setStartDate] = useState(dayjs().subtract(6, 'day').format('YYYY-MM-DD'));
  const [endDate, setEndDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/shop/reports', { params: { startDate, endDate } });
      setData(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApply = (e) => {
    e.preventDefault();
    loadReports();
  };

  const maxDailyRevenue = useMemo(() => {
    if (!data?.dailyBreakdown?.length) return 0;
    return Math.max(...data.dailyBreakdown.map((d) => d.revenue));
  }, [data]);

  const presets = [
    { label: '7 days', days: 6 },
    { label: '30 days', days: 29 },
    { label: '90 days', days: 89 },
  ];

  const applyPreset = (days) => {
    const newStart = dayjs().subtract(days, 'day').format('YYYY-MM-DD');
    const newEnd = dayjs().format('YYYY-MM-DD');
    setStartDate(newStart);
    setEndDate(newEnd);
  };

  return (
    <div className="p-6 md:p-8">
      <div className="mx-auto max-w-5xl space-y-6">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-ink">Sales reports</h1>
            <p className="mt-1 text-sm text-ink/55">Real revenue, pulled straight from your sales.</p>
          </div>
          <div className="flex gap-1.5 bg-white border border-border rounded-lg p-1">
            {presets.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.days)}
                className="px-3 py-1.5 text-xs font-semibold text-ink/60 hover:bg-canvas hover:text-ink rounded-md transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-3 rounded-lg bg-danger-light p-4 border border-danger/15 text-danger">
            <AlertCircle size={18} />
            <p className="text-sm font-medium">{error}</p>
          </div>
        )}

        {/* Date Range + Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <form onSubmit={handleApply} className="md:col-span-2 bg-white rounded-xl border border-border shadow-sm p-6">
            <div className="flex items-center gap-2 mb-5">
              <Calendar className="text-brand" size={18} />
              <h2 className="text-sm font-bold text-ink">Date range</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-sm font-semibold text-ink/70 mb-1.5">Start date</label>
                <input
                  type="date"
                  value={startDate}
                  max={endDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="block w-full rounded-lg border border-border px-3 py-2 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-ink/70 mb-1.5">End date</label>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  max={dayjs().format('YYYY-MM-DD')}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="block w-full rounded-lg border border-border px-3 py-2 text-ink focus:border-brand focus:outline-none focus:ring-4 focus:ring-brand-light sm:text-sm transition-all"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-hover transition-all"
              >
                Apply
              </button>
            </div>
          </form>

          <div className="bg-white rounded-xl border border-border shadow-sm p-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-ink/50 mb-1">Total revenue</p>
            <h3 className="text-3xl font-bold text-ink">
              ${(data?.summary?.totalRevenue ?? 0).toFixed(2)}
            </h3>
            <p className="text-xs font-semibold text-success mt-2 flex items-center gap-1">
              <TrendingUp size={13} /> Selected period
            </p>
          </div>
        </div>

        {/* Secondary stats */}
        <div className="grid grid-cols-2 gap-5">
          <div className="bg-white rounded-xl border border-border shadow-sm p-5 flex items-center gap-4">
            <div className="p-2.5 bg-accent-light text-accent-hover rounded-lg shrink-0">
              <ShoppingBag size={18} />
            </div>
            <div>
              <p className="text-xs font-semibold text-ink/50">Orders</p>
              <p className="text-xl font-bold text-ink">{data?.summary?.totalOrders ?? 0}</p>
            </div>
          </div>
          <div className="bg-white rounded-xl border border-border shadow-sm p-5 flex items-center gap-4">
            <div className="p-2.5 bg-brand-light text-brand rounded-lg shrink-0">
              <DollarSign size={18} />
            </div>
            <div>
              <p className="text-xs font-semibold text-ink/50">Average order value</p>
              <p className="text-xl font-bold text-ink">${(data?.summary?.averageOrderValue ?? 0).toFixed(2)}</p>
            </div>
          </div>
        </div>

        {/* Daily revenue chart */}
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-border flex items-center gap-3">
            <DollarSign className="text-success" size={18} />
            <h2 className="text-sm font-bold text-ink">Daily breakdown</h2>
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              {[...Array(4)].map((_, i) => <div key={i} className="h-4 bg-black/5 rounded animate-pulse" />)}
            </div>
          ) : data?.dailyBreakdown?.length ? (
            <>
              <div className="px-6 pt-6 pb-2 flex items-end gap-2 h-40">
                {data.dailyBreakdown.map((day) => (
                  <div key={day.date} className="flex-1 flex flex-col items-center justify-end h-full group">
                    <div
                      className="w-full bg-brand-light group-hover:bg-brand rounded-t-md transition-colors relative"
                      style={{ height: maxDailyRevenue > 0 ? `${Math.max((day.revenue / maxDailyRevenue) * 100, 3)}%` : '3%' }}
                      title={`$${day.revenue.toFixed(2)}`}
                    />
                  </div>
                ))}
              </div>
              <div className="overflow-x-auto border-t border-border">
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-canvas text-ink/50 font-semibold border-b border-border">
                    <tr>
                      <th className="px-6 py-3">Date</th>
                      <th className="px-6 py-3 text-right">Orders</th>
                      <th className="px-6 py-3 text-right">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.dailyBreakdown.map((day) => (
                      <tr key={day.date} className="hover:bg-canvas/60 transition-colors">
                        <td className="px-6 py-3 font-medium text-ink">{dayjs(day.date).format('MMMM D, YYYY')}</td>
                        <td className="px-6 py-3 text-right text-ink/60">{day.orders}</td>
                        <td className="px-6 py-3 text-right font-semibold text-ink">${day.revenue.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="px-6 py-16 text-center text-ink/40 text-sm">
              No sales found for this period.
            </div>
          )}
        </div>

        {/* Top products */}
        {!loading && data?.topProducts?.length > 0 && (
          <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
            <div className="px-6 py-5 border-b border-border flex items-center gap-3">
              <Award className="text-accent-hover" size={18} />
              <h2 className="text-sm font-bold text-ink">Top products</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-canvas text-ink/50 font-semibold border-b border-border">
                  <tr>
                    <th className="px-6 py-3">Product</th>
                    <th className="px-6 py-3 text-right">Units sold</th>
                    <th className="px-6 py-3 text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.topProducts.map((product) => (
                    <tr key={product.productId} className="hover:bg-canvas/60 transition-colors">
                      <td className="px-6 py-3 font-medium text-ink">{product.name}</td>
                      <td className="px-6 py-3 text-right text-ink/60">{product.quantitySold}</td>
                      <td className="px-6 py-3 text-right font-semibold text-ink">${product.revenue.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
