import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Package, Truck, Clock, CheckCircle2, XCircle, ChevronDown, ChevronUp } from 'lucide-react';
import Navbar from '../components/Navbar';
import { useCurrency } from '../context/CurrencyContext';
import { getMyOrders } from '../api/orders';
import { addToCart } from '../api/cart';
import { SkeletonBlock } from '../components/Skeleton';
import Toast from '../components/Toast';

const STATUS_STYLES = {
  pending: { icon: Clock, badge: 'bg-amber-100 text-amber-700', iconBg: 'bg-amber-100 text-amber-600' },
  paid: { icon: CheckCircle2, badge: 'bg-blue-100 text-blue-700', iconBg: 'bg-blue-100 text-blue-600' },
  shipped: { icon: Truck, badge: 'bg-indigo-100 text-indigo-700', iconBg: 'bg-indigo-100 text-indigo-600' },
  delivered: { icon: Package, badge: 'bg-green-100 text-green-700', iconBg: 'bg-green-100 text-green-600' },
  cancelled: { icon: XCircle, badge: 'bg-red-100 text-red-700', iconBg: 'bg-red-100 text-red-600' },
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  const [toast, setToast] = useState('');
  const location = useLocation();
  const { formatPrice } = useCurrency();

  useEffect(() => {
    getMyOrders()
      .then((data) => {
        setOrders(data.orders);
        // auto-expand the order that was just placed, if we arrived from checkout
        if (location.state?.justPlacedOrderId) {
          setExpandedId(location.state.justPlacedOrderId);
        }
      })
      .finally(() => setLoading(false));
  }, [location.state]);

  const handleReorder = async (order) => {
    try {
      await Promise.all(
        order.items.map((item) => addToCart(item.productId._id, item.quantity))
      );
      setToast('Items added to your cart');
    } catch {
      setToast('Some items could not be re-added (they may no longer exist)');
    }
    setTimeout(() => setToast(''), 2500);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <Toast message={toast} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900">Order History</h1>
        <p className="text-slate-500 mt-1 mb-8">Review and track your recent purchases.</p>

        {loading ? (
  <div className="space-y-4">
    {Array.from({ length: 3 }).map((_, i) => (
      <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
        <SkeletonBlock className="w-10 h-10 rounded-lg shrink-0" />
        <div className="flex-1 space-y-2">
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-3 w-48" />
        </div>
        <SkeletonBlock className="h-6 w-20 rounded-full" />
      </div>
    ))}
  </div>
) : orders.length === 0 ? (
          <p className="text-slate-400">You haven't placed any orders yet.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const style = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
              const StatusIcon = style.icon;
              const isExpanded = expandedId === order._id;

              return (
                <div key={order._id} className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : order._id)}
                    className="w-full flex items-center gap-4 p-5 hover:bg-slate-50 transition text-left"
                  >
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${style.iconBg}`}>
                      <StatusIcon size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 text-sm">
                        #{order._id.slice(-8).toUpperCase()}
                      </p>
                      <p className="text-sm text-slate-500">
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric',
                        })}{' '}
                        • {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-slate-400">Total Amount</p>
                      <p className="font-semibold text-primary">{formatPrice(order.totalAmount)}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold capitalize shrink-0 ${style.badge}`}>
                      {order.status}
                    </span>
                    {isExpanded ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                  </button>

                  {isExpanded && (
                    <div className="border-t border-slate-200 p-5 grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="md:col-span-2">
                        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
                          Order Items
                        </h3>
                        <div className="space-y-3">
                          {order.items.map((item, i) => (
                            <div key={i} className="flex items-center gap-3 bg-slate-50 rounded-lg p-3">
                              <div className="w-12 h-12 rounded-lg bg-slate-200 overflow-hidden shrink-0">
                                {item.productId?.images?.[0] ? (
                                  <img
                                    src={item.productId.images[0]}
                                    alt=""
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                                    —
                                  </div>
                                )}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-slate-800">
                                  {item.productId?.name || 'Product no longer available'}
                                </p>
                                <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                              </div>
                              <span className="text-sm font-semibold text-slate-700">
                                {formatPrice(item.priceAtPurchase * item.quantity)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="bg-slate-50 rounded-lg p-4 h-fit">
                        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">
                          Order Summary
                        </h3>
                        <div className="flex justify-between text-sm text-slate-600 mb-3">
                          <span>Total</span>
                          <span className="font-bold text-primary">{formatPrice(order.totalAmount)}</span>
                        </div>
                        <button
                          onClick={() => handleReorder(order)}
                          className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
                        >
                          Reorder Items
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}