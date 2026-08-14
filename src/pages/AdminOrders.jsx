import { useState, useEffect, useMemo } from 'react';
import AdminLayout from '../layouts/AdminLayout';
import { getAllOrders, updateOrderStatus } from '../api/admin';
import { SkeletonTableRow } from '../components/Skeleton';


const STATUS_TABS = ['all', 'pending', 'paid', 'shipped', 'delivered', 'cancelled'];

const STATUS_BADGE = {
  pending: 'bg-amber-100 text-amber-700',
  paid: 'bg-blue-100 text-blue-700',
  shipped: 'bg-indigo-100 text-indigo-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);

  const loadOrders = () => {
    setLoading(true);
    getAllOrders()
      .then((data) => setOrders(data.orders))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(
    () => (activeTab === 'all' ? orders : orders.filter((o) => o.status === activeTab)),
    [orders, activeTab]
  );

  // real stats, computed from the actual order list we already have
  const stats = useMemo(() => {
    const today = new Date().toDateString();
    const todaysRevenue = orders
      .filter((o) => new Date(o.createdAt).toDateString() === today && o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const pendingCount = orders.filter((o) => o.status === 'pending').length;
    return { todaysRevenue, pendingCount, totalOrders: orders.length };
  }, [orders]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatus(orderId, newStatus);
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900">Order Management</h1>
        <p className="text-slate-500 mt-1 mb-6">Manage and track customer orders.</p>

        {/* Status tabs */}
        <div className="flex gap-1 bg-slate-100 rounded-full p-1 w-fit mb-6">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition ${
                activeTab === tab ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          {loading ? (
  <table className="w-full text-sm">
    <tbody>
      {Array.from({ length: 5 }).map((_, i) => <SkeletonTableRow key={i} cols={5} />)}
    </tbody>
  </table>
) : filteredOrders.length === 0 ? (
            <p className="text-center text-slate-400 py-16">No orders in this category.</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-400 uppercase tracking-wide bg-slate-50">
                  <th className="px-5 py-3 font-semibold">Order ID</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Total</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order._id} className="border-t border-slate-100">
                    <td className="px-5 py-3 font-medium text-slate-700">
                      #{order._id.slice(-6).toUpperCase()}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-800">{order.userId?.name || '—'}</p>
                      <p className="text-xs text-slate-400">{order.userId?.email || ''}</p>
                    </td>
                    <td className="px-5 py-3 text-slate-600">
                      {new Date(order.createdAt).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric',
                      })}
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-800">
                      ${order.totalAmount.toFixed(2)}
                    </td>
                    <td className="px-5 py-3">
                      <select
                        value={order.status}
                        disabled={updatingId === order._id}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold capitalize border-0 outline-none cursor-pointer ${STATUS_BADGE[order.status]}`}
                      >
                        {STATUS_TABS.filter((s) => s !== 'all').map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Real stats from actual order data */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Today's Revenue</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">${stats.todaysRevenue.toFixed(2)}</p>
          </div>
          <div className="bg-white rounded-xl border border-l-4 border-amber-400 border-slate-200 p-5">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Pending Orders</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.pendingCount}</p>
          </div>
          <div className="bg-blue-600 rounded-xl p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-wide opacity-80">Total Orders</p>
            <p className="text-2xl font-bold mt-1">{stats.totalOrders}</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}