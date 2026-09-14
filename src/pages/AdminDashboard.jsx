import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign, ShoppingBag, Users, Package, Activity,
  TrendingUp, ArrowUpRight, BarChart2,
} from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { getAdminAnalytics, getAllOrders, getAllUsers } from '../api/admin';
import { SkeletonStat } from '../components/ui/Skeleton';
import { Skeleton } from '../components/ui/Skeleton';

/* ─────────────────────────────────────────────
   MINI SVG SPARKLINE (revenue over 30 days)
───────────────────────────────────────────── */
function Sparkline({ data, color = 'var(--accent)', height = 56 }) {
  if (!data || data.length < 2) return (
    <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <span style={{ fontSize: '0.75rem', color: 'var(--text-4)' }}>No data yet</span>
    </div>
  );

  const W = 260;
  const H = height;
  const pad = 4;

  const values = data.map(d => d.revenue);
  const minV   = Math.min(...values);
  const maxV   = Math.max(...values, 1);
  const range  = maxV - minV || 1;

  const pts = data.map((d, i) => {
    const x = pad + (i / (data.length - 1)) * (W - pad * 2);
    const y = H - pad - ((d.revenue - minV) / range) * (H - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });

  const polyline = pts.join(' ');
  const areaPath = `M ${pts[0]} L ${pts.join(' L ')} L ${(W - pad).toFixed(1)},${H} L ${pad},${H} Z`;

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="sparkGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {/* Area fill */}
      <path d={areaPath} fill="url(#sparkGrad)" />
      {/* Line */}
      <polyline points={polyline} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {/* Last point dot */}
      {pts[pts.length - 1] && (() => {
        const [lx, ly] = pts[pts.length - 1].split(',').map(Number);
        return <circle cx={lx} cy={ly} r="3.5" fill={color} />;
      })()}
    </svg>
  );
}

/* ─────────────────────────────────────────────
   STATUS BADGE
───────────────────────────────────────────── */
const STATUS_S = {
  pending:   { bg: '#FEF3C7', color: '#D97706' },
  paid:      { bg: '#DBEAFE', color: '#2563EB' },
  shipped:   { bg: '#EDE9FE', color: '#7C3AED' },
  delivered: { bg: '#D1FAE5', color: '#059669' },
  cancelled: { bg: '#FEE2E2', color: '#DC2626' },
};
const BAR_COLORS = ['var(--accent)', 'var(--amber)', 'var(--emerald)', '#C084FC', 'var(--sky)'];

/* ─────────────────────────────────────────────
   STAT CARD
───────────────────────────────────────────── */
function StatCard({ label, value, icon: Icon, color, bg, trend }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
      style={{ padding: '20px 22px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, boxShadow: 'var(--shadow-sm)', transition: 'box-shadow 0.15s' }}
      whileHover={{ boxShadow: '0 8px 28px rgba(0,0,0,0.09)' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 16 }}>
        <div style={{ width: 40, height: 40, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={18} style={{ color }} />
        </div>
        {trend && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.75rem', fontWeight: 700, color: '#059669', background: '#D1FAE5', padding: '3px 8px', borderRadius: 99 }}>
            <ArrowUpRight size={12} /> {trend}
          </span>
        )}
      </div>
      <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-4)', marginBottom: 6 }}>{label}</p>
      <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.875rem', letterSpacing: '-0.03em', color: 'var(--text-1)', lineHeight: 1 }}>{value}</p>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   ADMIN DASHBOARD PAGE
───────────────────────────────────────────── */
export default function AdminDashboard() {
  const [analytics,    setAnalytics]    = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentUsers,  setRecentUsers]  = useState([]);
  const [loading,      setLoading]      = useState(true);

  useEffect(() => {
    Promise.all([getAdminAnalytics(), getAllOrders(), getAllUsers()])
      .then(([a, o, u]) => {
        setAnalytics(a);
        setRecentOrders(o.orders.slice(0, 5));
        setRecentUsers(u.users.slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading || !analytics) return (
    <AdminLayout>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
        <Skeleton style={{ height: 32, width: 220, borderRadius: 10, marginBottom: 8 }} />
        <Skeleton style={{ height: 14, width: 300, borderRadius: 6, marginBottom: 32 }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16, marginBottom: 24 }}>
          {Array.from({length: 5}).map((_,i) => <SkeletonStat key={i} />)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <Skeleton style={{ height: 300, borderRadius: 18 }} />
          <Skeleton style={{ height: 300, borderRadius: 18 }} />
        </div>
      </div>
    </AdminLayout>
  );

  const stats = [
    { label: 'Total Revenue',   value: `$${analytics.totalRevenue.toFixed(2)}`,   icon: DollarSign,  color: 'var(--accent)',  bg: 'var(--accent-light)',  trend: null },
    { label: 'Total Orders',    value: analytics.totalOrders,                      icon: ShoppingBag, color: 'var(--amber)',   bg: 'var(--amber-light)',   trend: null },
    { label: 'Total Users',     value: analytics.totalUsers,                       icon: Users,       color: '#7C3AED',        bg: '#EDE9FE',              trend: null },
    { label: 'Products',        value: analytics.totalProducts,                    icon: Package,     color: '#D97706',        bg: '#FEF3C7',              trend: null },
    { label: 'Active (7 days)', value: analytics.activeUsersLast7Days,             icon: Activity,    color: '#059669',        bg: '#D1FAE5',              trend: null },
  ];

  /* Build a 30-day label array matching dailyRevenue */
  const revenueData = analytics.dailyRevenue || [];

  return (
    <AdminLayout>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px 60px' }}>

        {/* Page header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 32 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.5rem,3vw,2rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 4 }}>
            Dashboard
          </h1>
          <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)' }}>
            Welcome back — here's what's happening today.
          </p>
        </motion.div>

        {/* Stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(190px,1fr))', gap: 16, marginBottom: 24 }}>
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}>
              <StatCard {...s} />
            </motion.div>
          ))}
        </div>

        {/* ── Revenue chart + Top Categories ── */}
        <div className="dash-chart-grid" style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20, marginBottom: 20 }}>

          {/* Revenue sparkline */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: '22px 24px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <TrendingUp size={17} style={{ color: 'var(--accent)' }} />
                <h2 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Revenue (Last 30 Days)</h2>
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.125rem', color: 'var(--accent)', letterSpacing: '-0.02em' }}>
                ${revenueData.reduce((s, d) => s + d.revenue, 0).toFixed(0)}
              </span>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginBottom: 18 }}>
              {revenueData.length} days with orders · {revenueData.reduce((s, d) => s + d.orders, 0)} total orders
            </p>
            <Sparkline data={revenueData} color="var(--accent)" height={90} />
            {revenueData.length > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
                <span style={{ fontSize: '0.6875rem', color: 'var(--text-4)' }}>{revenueData[0]?._id}</span>
                <span style={{ fontSize: '0.6875rem', color: 'var(--text-4)' }}>{revenueData[revenueData.length - 1]?._id}</span>
              </div>
            )}
          </motion.div>

          {/* Top categories */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: '22px 24px', boxShadow: 'var(--shadow-sm)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              <BarChart2 size={17} style={{ color: 'var(--amber)' }} />
              <h2 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Top Categories</h2>
            </div>
            {analytics.topCategories.length === 0
              ? <p style={{ fontSize: '0.9rem', color: 'var(--text-4)' }}>No purchase data yet.</p>
              : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {analytics.topCategories.map((cat, i) => {
                    const max = analytics.topCategories[0].purchaseCount;
                    const pct = Math.round((cat.purchaseCount / max) * 100);
                    return (
                      <div key={cat._id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                          <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)', textTransform: 'capitalize' }}>{cat._id}</span>
                          <span style={{ fontSize: '0.8125rem', color: 'var(--text-4)' }}>{cat.purchaseCount} sold</span>
                        </div>
                        <div style={{ height: 6, background: 'var(--surface-3)', borderRadius: 99, overflow: 'hidden' }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ delay: 0.35 + i * 0.08, duration: 0.7, ease: [0.16,1,0.3,1] }}
                            style={{ height: '100%', borderRadius: 99, background: BAR_COLORS[i % BAR_COLORS.length] }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            }
          </motion.div>
        </div>

        {/* ── Top Products by Units Sold ── */}
        {analytics.topProducts && analytics.topProducts.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, marginBottom: 20, boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
            <div style={{ padding: '18px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Package size={17} style={{ color: 'var(--emerald)' }} />
              <h2 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Top Products by Units Sold</h2>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th style={{ textAlign: 'right' }}>Units Sold</th>
                    <th style={{ textAlign: 'right' }}>Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.topProducts.map((p, i) => (
                    <tr key={p._id}>
                      <td>
                        <span style={{ width: 26, height: 26, borderRadius: '50%', background: i === 0 ? 'var(--amber)' : i === 1 ? 'var(--surface-3)' : 'var(--surface-3)', color: i === 0 ? '#fff' : 'var(--text-3)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 800 }}>
                          {i + 1}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{ width: 40, height: 40, borderRadius: 10, overflow: 'hidden', flexShrink: 0, background: 'var(--surface-3)' }}>
                            {p.image
                              ? <img src={p.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                              : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>🛍️</div>
                            }
                          </div>
                          <span style={{ fontWeight: 600, color: 'var(--text-1)', fontSize: '0.9rem' }}>{p.name}</span>
                        </div>
                      </td>
                      <td>
                        <span style={{ padding: '3px 10px', borderRadius: 99, background: 'var(--accent-light)', color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize' }}>
                          {p.category}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>
                        {p.unitsSold.toLocaleString()}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 700, color: 'var(--accent)', fontFamily: 'var(--font-display)', letterSpacing: '-0.015em' }}>
                        ${p.revenue.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* ── Recent Orders + Recent Users ── */}
        <div className="dash-bottom-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

          {/* Recent orders */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: '20px 22px', boxShadow: 'var(--shadow-sm)' }}>
            <h2 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)', marginBottom: 18 }}>Recent Orders</h2>
            {recentOrders.length === 0
              ? <p style={{ fontSize: '0.9rem', color: 'var(--text-4)' }}>No orders yet.</p>
              : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {recentOrders.map(o => {
                    const s = STATUS_S[o.status] || STATUS_S.pending;
                    return (
                      <div key={o._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, borderBottom: '1px solid var(--border-subtle)' }}>
                        <div>
                          <p style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-1)' }}>#{o._id.slice(-6).toUpperCase()}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', marginTop: 2 }}>{o.userId?.name || '—'}</p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-1)' }}>${o.totalAmount.toFixed(2)}</p>
                          <span style={{ padding: '2px 8px', borderRadius: 99, background: s.bg, color: s.color, fontSize: '0.6875rem', fontWeight: 700, marginTop: 3, display: 'inline-block' }}>
                            {o.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            }
          </motion.div>

          {/* Recent users */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: '20px 22px', boxShadow: 'var(--shadow-sm)' }}>
            <h2 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)', marginBottom: 18 }}>New Registrations</h2>
            {recentUsers.length === 0
              ? <p style={{ fontSize: '0.9rem', color: 'var(--text-4)' }}>No users yet.</p>
              : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {recentUsers.map(u => (
                    <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 12, paddingBottom: 12, borderBottom: '1px solid var(--border-subtle)' }}>
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.875rem', color: '#fff', flexShrink: 0 }}>
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email}</p>
                      </div>
                      <span style={{ padding: '2px 8px', borderRadius: 99, background: u.role === 'admin' ? 'var(--accent-light)' : 'var(--surface-3)', color: u.role === 'admin' ? 'var(--accent)' : 'var(--text-3)', fontSize: '0.6875rem', fontWeight: 700, flexShrink: 0 }}>
                        {u.role}
                      </span>
                    </div>
                  ))}
                </div>
              )
            }
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
}
