import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Package, Truck, Clock, CheckCircle2, XCircle,
  ChevronDown, ChevronUp, RotateCcw, ShoppingBag,
  CreditCard, Calendar, Filter,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { Toast, useToast } from '../components/ui/Toast';
import { getMyOrders } from '../api/orders';
import { addToCart } from '../api/cart';
import { useCurrency } from '../context/CurrencyContext';

/* ─────────────────────────────────────────
   STATUS CONFIG
───────────────────────────────────────── */
const STATUS = {
  pending:   { icon: Clock,        label: 'Pending',   step: 0, bg: '#FEF3C7', color: '#D97706' },
  paid:      { icon: CreditCard,   label: 'Confirmed', step: 1, bg: '#DBEAFE', color: '#2563EB' },
  shipped:   { icon: Truck,        label: 'Shipped',   step: 2, bg: '#EDE9FE', color: '#7C3AED' },
  delivered: { icon: CheckCircle2, label: 'Delivered', step: 3, bg: '#D1FAE5', color: '#059669' },
  cancelled: { icon: XCircle,      label: 'Cancelled', step: -1,bg: '#FEE2E2', color: '#DC2626' },
};

const STEPS = [
  { label: 'Placed',    icon: ShoppingBag },
  { label: 'Confirmed', icon: CreditCard },
  { label: 'Shipped',   icon: Truck },
  { label: 'Delivered', icon: CheckCircle2 },
];

/* ─────────────────────────────────────────
   ORDER TIMELINE
───────────────────────────────────────── */
function OrderTimeline({ status }) {
  if (status === 'cancelled') {
    return (
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 10, background: '#FEE2E2' }}>
        <XCircle size={15} style={{ color: '#DC2626' }} />
        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#DC2626' }}>Order Cancelled</span>
      </div>
    );
  }

  const currentStep = STATUS[status]?.step ?? 0;

  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 0 }}>
      {STEPS.map((step, i) => {
        const done   = i <= currentStep;
        const active = i === currentStep;
        const Icon   = step.icon;
        return (
          <div key={step.label} style={{ display: 'flex', alignItems: 'center', flex: i < STEPS.length - 1 ? 1 : 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, minWidth: 0 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: done ? 'var(--accent)' : 'var(--surface-3)',
                border: active ? '2.5px solid var(--accent)' : done ? 'none' : '1.5px solid var(--border)',
                boxShadow: active ? '0 0 0 4px rgba(108,71,255,0.15)' : 'none',
                transition: 'all 0.2s',
              }}>
                <Icon size={15} color={done ? '#fff' : 'var(--text-4)'} />
              </div>
              <span style={{ fontSize: '0.6875rem', fontWeight: done ? 600 : 400, color: done ? 'var(--accent)' : 'var(--text-4)', textAlign: 'center', lineHeight: 1.3, whiteSpace: 'nowrap' }}>
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div style={{ height: 2, flex: 1, margin: '-18px 4px 0', background: i < currentStep ? 'var(--accent)' : 'var(--border)', borderRadius: 99 }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─────────────────────────────────────────
   SKELETON
───────────────────────────────────────── */
function OrderSkeleton() {
  return (
    <div style={{ borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)', padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0 }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="skeleton" style={{ height: 13, width: '35%', borderRadius: 6 }} />
          <div className="skeleton" style={{ height: 11, width: '50%', borderRadius: 6 }} />
        </div>
        <div className="skeleton" style={{ width: 70, height: 22, borderRadius: 99 }} />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   ORDERS PAGE
───────────────────────────────────────── */
export default function Orders() {
  const [orders,     setOrders]   = useState([]);
  const [loading,    setLoading]  = useState(true);
  const [expandedId, setExpanded] = useState(null);
  const [filter,     setFilter]   = useState('all');
  const { message: toast, show: showToast } = useToast();
  const location = useLocation();
  const { formatPrice } = useCurrency();

  useEffect(() => {
    getMyOrders().then(d => {
      setOrders(d.orders);
      if (location.state?.justPlacedOrderId) setExpanded(location.state.justPlacedOrderId);
    }).finally(() => setLoading(false));
  }, [location.state]);

  const reorder = async order => {
    try {
      await Promise.all(order.items.map(i => addToCart(i.productId._id, i.quantity)));
      showToast('Items added to your cart');
    } catch { showToast('Some items could not be re-added', 'error'); }
  };

  const FILTERS = ['all', 'pending', 'paid', 'shipped', 'delivered', 'cancelled'];
  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  const stats = {
    total:     orders.length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    pending:   orders.filter(o => o.status === 'pending').length,
    spent:     orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.totalAmount, 0),
  };

  return (
    <AppShell>
      <Toast message={toast} />
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>

        {/* ── PAGE HEADER ── */}
        <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '32px 0 0' }}>
          <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.5rem,3vw,2rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 6 }}>
              My Orders
            </h1>
            <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)', marginBottom: 24 }}>
              Track and manage your purchases.
            </p>

            {/* Stats row */}
            {!loading && orders.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 0 }} className="orders-stats">
              <style>{`@media(max-width:640px){.orders-stats{grid-template-columns:repeat(2,1fr)!important}}`}</style>
                {[
                  { label: 'Total Orders',   value: stats.total,             color: 'var(--accent)' },
                  { label: 'Delivered',       value: stats.delivered,         color: '#059669' },
                  { label: 'Pending',         value: stats.pending,           color: '#D97706' },
                  { label: 'Total Spent',     value: formatPrice(stats.spent), color: 'var(--text-1)' },
                ].map(({ label, value, color }, i) => (
                  <div key={label} style={{
                    padding: '16px 12px', textAlign: 'center',
                    borderRight: i < 3 ? '1px solid var(--border)' : 'none',
                    borderTop: '1px solid var(--border)',
                  }}>
                    <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-0.025em', color, lineHeight: 1 }}>{value}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', marginTop: 4, fontWeight: 500 }}>{label}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px 60px' }}>

          {/* ── STATUS FILTER TABS ── */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }} className="no-scrollbar">
            {FILTERS.map(f => {
              const s = f !== 'all' ? STATUS[f] : null;
              const count = f === 'all' ? orders.length : orders.filter(o => o.status === f).length;
              return (
                <button key={f} onClick={() => setFilter(f)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    padding: '8px 16px', borderRadius: 10, whiteSpace: 'nowrap',
                    border: `1.5px solid ${filter === f ? (s?.color || 'var(--accent)') : 'var(--border)'}`,
                    background: filter === f ? (s?.bg || 'var(--accent-light)') : 'var(--surface)',
                    color: filter === f ? (s?.color || 'var(--accent)') : 'var(--text-3)',
                    fontWeight: filter === f ? 700 : 500, fontSize: '0.8125rem',
                    cursor: 'pointer', transition: 'all 0.15s', textTransform: 'capitalize',
                  }}>
                  {f !== 'all' && s?.icon && <s.icon size={13} />}
                  {f === 'all' ? 'All Orders' : s?.label}
                  <span style={{ background: filter === f ? 'rgba(0,0,0,0.12)' : 'var(--surface-3)', borderRadius: 99, padding: '1px 7px', fontSize: '0.6875rem', fontWeight: 700 }}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* ── ORDERS LIST ── */}
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1,2,3].map(i => <OrderSkeleton key={i} />)}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '64px 24px', background: 'var(--surface)', borderRadius: 20, border: '1px solid var(--border)' }}>
              <ShoppingBag size={40} style={{ color: 'var(--text-4)', margin: '0 auto 16px' }} />
              <p style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 8 }}>No orders here</p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-3)', marginBottom: 24 }}>
                {filter === 'all' ? "You haven't placed any orders yet." : `No ${STATUS[filter]?.label?.toLowerCase()} orders found.`}
              </p>
              {filter === 'all' ? (
                <Link to="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--accent)', color: '#fff', padding: '10px 24px', borderRadius: 999, fontWeight: 700, fontSize: '0.875rem', textDecoration: 'none' }}>
                  Start Shopping
                </Link>
              ) : (
                <button onClick={() => setFilter('all')} style={{ background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 999, padding: '10px 24px', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer' }}>
                  View All Orders
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filtered.map((order, oi) => {
                const s        = STATUS[order.status] || STATUS.pending;
                const StatusIcon = s.icon;
                const expanded = expandedId === order._id;

                return (
                  <motion.div key={order._id} layout
                    initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: oi * 0.04 }}
                    style={{ borderRadius: 16, overflow: 'hidden', background: 'var(--surface)', border: `1px solid ${expanded ? 'var(--accent)' : 'var(--border)'}`, boxShadow: expanded ? '0 4px 20px rgba(108,71,255,0.1)' : 'none', transition: 'border-color 0.2s, box-shadow 0.2s' }}>

                    {/* ── SUMMARY ROW ── */}
                    <button onClick={() => setExpanded(expanded ? null : order._id)}
                      style={{ width: '100%', padding: '18px 20px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                        {/* Status icon */}
                        <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <StatusIcon size={20} style={{ color: s.color }} />
                        </div>

                        {/* Order info */}
                        <div style={{ flex: 1, minWidth: 160 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                            <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', fontFamily: 'var(--font-display)' }}>
                              #{order._id.slice(-8).toUpperCase()}
                            </span>
                            <span style={{ padding: '2px 10px', borderRadius: 99, background: s.bg, color: s.color, fontSize: '0.6875rem', fontWeight: 700 }}>
                              {s.label}
                            </span>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 4, flexWrap: 'wrap' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.8125rem', color: 'var(--text-4)' }}>
                              <Calendar size={12} />
                              {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                            <span style={{ fontSize: '0.8125rem', color: 'var(--text-4)' }}>
                              {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                            </span>
                          </div>
                        </div>

                        {/* Amount */}
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.125rem', color: 'var(--accent)', letterSpacing: '-0.02em' }}>
                            {formatPrice(order.totalAmount)}
                          </p>
                        </div>

                        {/* Expand icon */}
                        {expanded
                          ? <ChevronUp size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                          : <ChevronDown size={18} style={{ color: 'var(--text-4)', flexShrink: 0 }} />
                        }
                      </div>
                    </button>

                    {/* ── EXPANDED DETAIL ── */}
                    <AnimatePresence>
                      {expanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                          style={{ overflow: 'hidden', borderTop: '1px solid var(--border)' }}>
                          <div style={{ padding: '24px 20px' }}>

                            {/* Timeline */}
                            <div style={{ marginBottom: 28 }}>
                              <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-4)', marginBottom: 16 }}>
                                Order Progress
                              </p>
                              <OrderTimeline status={order.status} />
                            </div>

                            {/* Items + summary two-col */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 24, alignItems: 'flex-start' }} className="order-detail-grid">
                            <style>{`@media(max-width:640px){.order-detail-grid{grid-template-columns:1fr!important}}`}</style>

                              {/* Items list */}
                              <div>
                                <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-4)', marginBottom: 12 }}>
                                  Items
                                </p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                  {order.items.map((item, ii) => (
                                    <div key={ii} style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 14px', background: 'var(--surface-3)', borderRadius: 12 }}>
                                      <div style={{ width: 48, height: 48, borderRadius: 10, overflow: 'hidden', background: 'var(--surface-2)', flexShrink: 0 }}>
                                        {item.productId?.images?.[0]
                                          ? <img src={item.productId.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>🛍️</div>
                                        }
                                      </div>
                                      <div style={{ flex: 1, minWidth: 0 }}>
                                        <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-1)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                          {item.productId?.name || 'Product unavailable'}
                                        </p>
                                        <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginTop: 2 }}>
                                          Qty: {item.quantity} · {formatPrice(item.priceAtPurchase)} each
                                        </p>
                                      </div>
                                      <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', flexShrink: 0 }}>
                                        {formatPrice(item.priceAtPurchase * item.quantity)}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {/* Summary + reorder */}
                              <div style={{ width: 200, flexShrink: 0 }}>
                                <div style={{ background: 'var(--surface-3)', borderRadius: 14, padding: '16px' }}>
                                  <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-4)', marginBottom: 12 }}>
                                    Summary
                                  </p>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                                    <span style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>Total paid</span>
                                    <span style={{ fontWeight: 800, color: 'var(--accent)', fontFamily: 'var(--font-display)', fontSize: '1rem' }}>
                                      {formatPrice(order.totalAmount)}
                                    </span>
                                  </div>
                                  <button onClick={() => reorder(order)}
                                    style={{ width: '100%', padding: '10px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                                    <RotateCcw size={14} /> Reorder
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
