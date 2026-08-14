import { useState, useEffect } from 'react';
import { DollarSign, ShoppingBag, TrendingUp, Star } from 'lucide-react';
import Navbar from '../components/Navbar';
import { getMyAnalytics } from '../api/analytics';
import { SkeletonStatCard, SkeletonBlock } from '../components/Skeleton';

const BAR_COLORS = ['bg-blue-600', 'bg-indigo-400', 'bg-orange-400', 'bg-purple-400', 'bg-teal-400'];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyAnalytics()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <SkeletonBlock className="h-8 w-56 mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonStatCard key={i} />)}
        </div>
        <SkeletonBlock className="h-64 w-full rounded-xl mt-8" />
      </div>
    </div>
  );
}

  const stats = [
    { label: 'Total Spent', value: `$${data.totalSpent.toFixed(2)}`, icon: DollarSign },
    { label: 'Total Orders', value: data.orderCount, icon: ShoppingBag },
    { label: 'Avg. Order Value', value: `$${data.avgOrderValue.toFixed(2)}`, icon: TrendingUp },
    { label: 'Favorite Category', value: data.favoriteCategory || '—', icon: Star, isText: true },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900">Customer Insights</h1>
        <p className="text-slate-500 mt-1 mb-8">
          A real-time overview of your spending, drawn from your actual order history.
        </p>

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(({ label, value, icon: Icon, isText }) => (
            <div key={label} className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="w-9 h-9 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
                <Icon size={18} />
              </div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
              <p className={`font-bold text-slate-900 mt-1 capitalize ${isText ? 'text-xl' : 'text-2xl'}`}>
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Category spending */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 mt-8">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Category Spending</h2>

          {data.categorySpending.length === 0 ? (
            <p className="text-slate-400 text-sm">
              No completed orders yet — this will populate as you shop.
            </p>
          ) : (
            <div className="space-y-5">
              {data.categorySpending.map((cat, i) => (
                <div key={cat.category}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="font-medium text-slate-800 capitalize">{cat.category}</span>
                    <span className="text-slate-500">
                      ${cat.amount.toFixed(2)} ({cat.percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${BAR_COLORS[i % BAR_COLORS.length]}`}
                      style={{ width: `${cat.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}