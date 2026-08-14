import { useState, useEffect } from 'react';
import { DollarSign, ShoppingBag, Users, Package, Activity } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { getAdminAnalytics, getAllOrders, getAllUsers } from '../api/admin';
import { SkeletonStatCard, SkeletonBlock } from '../components/Skeleton';

const BAR_COLORS = ['bg-primary', 'bg-indigo-400', 'bg-orange-400', 'bg-purple-400', 'bg-teal-400'];

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-700',
  paid: 'bg-blue-100 text-blue-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getAdminAnalytics(), getAllOrders(), getAllUsers()])
      .then(([analyticsData, orderData, userData]) => {
        setAnalytics(analyticsData);
        setRecentOrders(orderData.orders.slice(0, 5)); // already sorted newest-first by backend
        setRecentUsers(userData.users.slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !analytics) {
  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto px-6 py-8">
        <SkeletonBlock className="h-8 w-64 mb-8" />
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => <SkeletonStatCard key={i} />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <SkeletonBlock className="h-64 w-full rounded-xl" />
          <SkeletonBlock className="h-64 w-full rounded-xl" />
        </div>
      </div>
    </AdminLayout>
  );
}

  const stats = [
    { label: 'Total Revenue', value: `$${analytics.totalRevenue.toFixed(2)}`, icon: DollarSign },
    { label: 'Total Orders', value: analytics.totalOrders, icon: ShoppingBag },
    { label: 'Total Users', value: analytics.totalUsers, icon: Users },
    { label: 'Total Products', value: analytics.totalProducts, icon: Package },
    { label: 'Active Users (7d)', value: analytics.activeUsersLast7Days, icon: Activity },
  ];

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-slate-500 mt-1 mb-8">Here's what's happening with SmartCart today.</p>

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                <Icon size={18} />
              </div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
              <p className="text-xl font-bold text-slate-900 mt-1">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          {/* Top categories */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-5">Top Product Categories</h2>
            {analytics.topCategories.length === 0 ? (
              <p className="text-slate-400 text-sm">No purchase data yet.</p>
            ) : (
              <div className="space-y-4">
                {analytics.topCategories.map((cat, i) => {
                  const maxCount = analytics.topCategories[0].purchaseCount;
                  const pct = Math.round((cat.purchaseCount / maxCount) * 100);
                  return (
                    <div key={cat._id}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="font-medium text-slate-800 capitalize">{cat._id}</span>
                        <span className="text-slate-500">{cat.purchaseCount} purchases</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${BAR_COLORS[i % BAR_COLORS.length]}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent orders */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-5">Recent Orders</h2>
            {recentOrders.length === 0 ? (
              <p className="text-slate-400 text-sm">No orders yet.</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs text-slate-400 uppercase tracking-wide">
                    <th className="pb-2 font-semibold">Order</th>
                    <th className="pb-2 font-semibold">Customer</th>
                    <th className="pb-2 font-semibold">Amount</th>
                    <th className="pb-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="border-t border-slate-100">
                      <td className="py-2.5 font-medium text-slate-700">
                        #{order._id.slice(-6).toUpperCase()}
                      </td>
                      <td className="py-2.5 text-slate-600">{order.userId?.name || '—'}</td>
                      <td className="py-2.5 font-semibold text-slate-800">
                        ${order.totalAmount.toFixed(2)}
                      </td>
                      <td className="py-2.5">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${STATUS_BADGE[order.status]}`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Recent users, full width */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 mt-6">
          <h2 className="text-lg font-bold text-slate-900 mb-5">New Registrations</h2>
          {recentUsers.length === 0 ? (
            <p className="text-slate-400 text-sm">No users yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400 uppercase tracking-wide">
                  <th className="pb-2 font-semibold">User</th>
                  <th className="pb-2 font-semibold">Email</th>
                  <th className="pb-2 font-semibold">Date Joined</th>
                  <th className="pb-2 font-semibold">Role</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.map((u) => (
                  <tr key={u._id} className="border-t border-slate-100">
                    <td className="py-2.5 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 text-xs font-bold flex items-center justify-center">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      {u.name}
                    </td>
                    <td className="py-2.5 text-slate-600">{u.email}</td>
                    <td className="py-2.5 text-slate-600">
                      {new Date(u.createdAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric',
                      })}
                    </td>
                    <td className="py-2.5">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${
                          u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}