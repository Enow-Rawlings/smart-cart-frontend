import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User, Mail, Shield, Calendar, Package, Heart,
  BarChart3, Settings, Edit3, Check, X, Sparkles,
  TrendingUp, Tag, ChevronRight,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { Toast, useToast } from '../components/ui/Toast';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { getMyOrders } from '../api/orders';
import { getMyAnalytics } from '../api/analytics';
import { useWishlist } from '../context/WishlistContext';
import { getCategories } from '../api/categories';
import { updatePreferences } from '../api/auth';

/* ─── Skeleton helpers ─── */
function Skeleton({ style, className }) {
  return <div className={`skeleton ${className || ''}`} style={style} />;
}

/* ─── Stat mini-card ─── */
function MiniStat({ icon: Icon, label, value, color, bg, to }) {
  const content = (
    <div style={{
      padding: '18px 20px', borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', gap: 10,
      transition: 'box-shadow 0.15s, transform 0.15s',
      cursor: to ? 'pointer' : 'default',
      textDecoration: 'none',
    }}
      onMouseEnter={e => { if (to) { e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'; e.currentTarget.style.transform = 'translateY(-2px)'; } }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
    >
      <div style={{ width: 38, height: 38, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Icon size={18} style={{ color }} />
      </div>
      <div>
        <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', fontWeight: 500, marginBottom: 3 }}>{label}</p>
        <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.375rem', color: 'var(--text-1)', letterSpacing: '-0.025em', lineHeight: 1 }}>
          {value}
        </p>
      </div>
      {to && <ChevronRight size={14} style={{ color: 'var(--text-4)', alignSelf: 'flex-end', marginTop: 'auto' }} />}
    </div>
  );
  return to ? <Link to={to} style={{ textDecoration: 'none' }}>{content}</Link> : content;
}

/* ─────────────────────────────────────────
   PROFILE PAGE
───────────────────────────────────────── */
export default function Profile() {
  const { user }        = useAuth();
  const { formatPrice } = useCurrency();
  const { wishlist }    = useWishlist();
  const { message: toast, show: showToast } = useToast();

  const [orders,     setOrders]     = useState([]);
  const [analytics,  setAnalytics]  = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);

  /* Preferences edit state */
  const [editingPrefs, setEditingPrefs] = useState(false);
  const [selCats,      setSelCats]      = useState([]);
  const [savingPrefs,  setSavingPrefs]  = useState(false);

  useEffect(() => {
    setSelCats(user?.preferences?.categories || []);
  }, [user]);

  useEffect(() => {
    setLoading(true);
    Promise.all([getMyOrders(), getMyAnalytics(), getCategories()])
      .then(([o, a, c]) => {
        setOrders(o.orders.slice(0, 3));
        setAnalytics(a);
        setCategories(c.categories);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleCat = name => setSelCats(p => p.includes(name) ? p.filter(c => c !== name) : [...p, name]);

  const savePrefs = async () => {
    setSavingPrefs(true);
    try {
      await updatePreferences(selCats, user?.preferences?.brands || []);
      showToast('Preferences updated');
      setEditingPrefs(false);
    } catch { showToast('Could not save preferences', 'error'); }
    finally { setSavingPrefs(false); }
  };

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : '?';

  const joinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : 'N/A';

  const STATUS_COLORS = {
    pending:   { color: '#D97706', bg: '#FEF3C7' },
    paid:      { color: '#2563EB', bg: '#DBEAFE' },
    shipped:   { color: '#7C3AED', bg: '#EDE9FE' },
    delivered: { color: '#059669', bg: '#D1FAE5' },
    cancelled: { color: '#DC2626', bg: '#FEE2E2' },
  };

  return (
    <AppShell>
      <Toast message={toast} />
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>

        {/* ── Hero banner ── */}
        <div style={{ background: 'linear-gradient(135deg, var(--accent) 0%, #7C3AED 100%)', padding: '40px 0 80px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: -40, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
          <div style={{ position: 'absolute', bottom: -20, left: '30%', width: 140, height: 140, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
          <div className="page-container" style={{ maxWidth: 1000, position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 20, flexWrap: 'wrap' }}>
              {/* Avatar */}
              <div style={{
                width: 80, height: 80, borderRadius: '50%',
                background: 'rgba(255,255,255,0.2)', border: '3px solid rgba(255,255,255,0.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.75rem', color: '#fff',
                flexShrink: 0,
              }}>
                {initials}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4, flexWrap: 'wrap' }}>
                  <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.5rem, 3vw, 2rem)', color: '#fff', letterSpacing: '-0.025em' }}>
                    {user?.name}
                  </h1>
                  {user?.role === 'admin' && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 12px', borderRadius: 999, background: 'rgba(255,255,255,0.2)', color: '#fff', fontSize: '0.75rem', fontWeight: 700 }}>
                      <Shield size={11} /> Admin
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.875rem', color: 'rgba(255,255,255,0.75)' }}>
                    <Mail size={14} /> {user?.email}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.875rem', color: 'rgba(255,255,255,0.6)' }}>
                    <Calendar size={14} /> Member since {joinDate}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── Main content — lifted over banner ── */}
        <div className="page-container" style={{ maxWidth: 1000, marginTop: -40, position: 'relative', zIndex: 2, paddingBottom: 60, paddingLeft: 16, paddingRight: 16 }}>
          <style>{`@media(max-width:767px){.profile-grid{grid-template-columns:1fr!important}}`}</style>

          {/* ── STATS ROW ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14, marginBottom: 28 }}>
            {loading ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} style={{ padding: '18px 20px', borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <Skeleton style={{ width: 38, height: 38, borderRadius: 10, marginBottom: 12 }} />
                <Skeleton style={{ height: 11, width: '55%', borderRadius: 6, marginBottom: 8 }} />
                <Skeleton style={{ height: 24, width: '45%', borderRadius: 8 }} />
              </div>
            )) : [
              { icon: Package,   label: 'Total Orders',   value: analytics?.orderCount || 0,      color: 'var(--accent)',  bg: 'var(--accent-light)',  to: '/orders' },
              { icon: Tag,       label: 'Total Spent',    value: analytics ? formatPrice(analytics.totalSpent) : '$0', color: '#D97706', bg: '#FEF3C7', to: '/analytics' },
              { icon: Heart,     label: 'Wishlist Items', value: wishlist?.length || 0,            color: '#DC2626',        bg: '#FEE2E2',              to: '/wishlist' },
              { icon: TrendingUp,label: 'Avg. Order',     value: analytics ? formatPrice(analytics.avgOrderValue) : '$0', color: '#059669', bg: '#D1FAE5', to: '/analytics' },
            ].map(p => <MiniStat key={p.label} {...p} />)}
          </div>

          {/* ── TWO-COLUMN LAYOUT ── */}
          <style>{`@media(max-width:767px){.profile-grid{grid-template-columns:1fr!important}}`}</style>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }} className="profile-grid">

            {/* ── Account details ── */}
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.06, duration: 0.4, ease: [0.16,1,0.3,1] }}>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, overflow: 'hidden' }}>
                <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <User size={16} style={{ color: 'var(--accent)' }} /> Account Details
                  </h2>
                </div>
                <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {[
                    { label: 'Full Name', value: user?.name || '—', icon: User },
                    { label: 'Email Address', value: user?.email || '—', icon: Mail },
                    { label: 'Role', value: user?.role || 'customer', icon: Shield },
                    { label: 'Member Since', value: joinDate, icon: Calendar },
                  ].map(({ label, value, icon: Icon }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                        <Icon size={15} style={{ color: 'var(--accent)' }} />
                      </div>
                      <div>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', fontWeight: 500, marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
                        <p style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-1)', textTransform: label === 'Role' ? 'capitalize' : 'none' }}>{value}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={{ padding: '14px 22px', borderTop: '1px solid var(--border)' }}>
                  <Link to="/forgot-password"
                    style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-3)', textDecoration: 'none', transition: 'color 0.12s' }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
                  >
                    <Settings size={14} /> Change Password
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* ── Category preferences ── */}
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.4, ease: [0.16,1,0.3,1] }}>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, overflow: 'hidden' }}>
                <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Sparkles size={16} style={{ color: 'var(--accent)' }} /> Category Preferences
                  </h2>
                  {!editingPrefs ? (
                    <button onClick={() => setEditingPrefs(true)}
                      style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-3)', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', transition: 'all 0.12s' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}
                    >
                      <Edit3 size={13} /> Edit
                    </button>
                  ) : (
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => { setEditingPrefs(false); setSelCats(user?.preferences?.categories || []); }}
                        style={{ width: 30, height: 30, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <X size={14} style={{ color: 'var(--text-3)' }} />
                      </button>
                      <button onClick={savePrefs} disabled={savingPrefs}
                        style={{ width: 30, height: 30, borderRadius: 8, border: 'none', background: 'var(--accent)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Check size={14} color="#fff" />
                      </button>
                    </div>
                  )}
                </div>
                <div style={{ padding: '18px 22px' }}>
                  {!editingPrefs ? (
                    (user?.preferences?.categories?.length > 0) ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {user.preferences.categories.map(cat => (
                          <span key={cat} style={{ padding: '6px 14px', borderRadius: 999, background: 'var(--accent-light)', border: '1px solid var(--accent-border)', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--accent)', textTransform: 'capitalize' }}>
                            {cat}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '16px 0' }}>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-3)', marginBottom: 12 }}>No preferences set yet.</p>
                        <button onClick={() => setEditingPrefs(true)}
                          style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer' }}>
                          Set your preferences →
                        </button>
                      </div>
                    )
                  ) : (
                    <div>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', marginBottom: 12 }}>Select categories you're interested in:</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {categories.map(cat => {
                          const selected = selCats.includes(cat.name);
                          return (
                            <button key={cat._id} onClick={() => toggleCat(cat.name)}
                              style={{ padding: '6px 14px', borderRadius: 999, fontSize: '0.8125rem', fontWeight: 600, border: `1.5px solid ${selected ? 'var(--accent)' : 'var(--border)'}`, background: selected ? 'var(--accent)' : 'var(--surface-3)', color: selected ? '#fff' : 'var(--text-2)', cursor: 'pointer', transition: 'all 0.14s', textTransform: 'capitalize' }}>
                              {cat.name}
                            </button>
                          );
                        })}
                      </div>
                      {savingPrefs && <p style={{ fontSize: '0.8125rem', color: 'var(--accent)', marginTop: 10 }}>Saving…</p>}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>

          {/* ── RECENT ORDERS ── */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, duration: 0.4, ease: [0.16,1,0.3,1] }}
            style={{ marginTop: 20 }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, overflow: 'hidden' }}>
              <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Package size={16} style={{ color: 'var(--accent)' }} /> Recent Orders
                </h2>
                <Link to="/orders"
                  style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4 }}>
                  View all <ChevronRight size={14} />
                </Link>
              </div>

              {loading ? (
                <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[1,2,3].map(i => (
                    <div key={i} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                      <Skeleton style={{ width: 40, height: 40, borderRadius: 10, flexShrink: 0 }} />
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 7 }}>
                        <Skeleton style={{ height: 12, width: '40%', borderRadius: 6 }} />
                        <Skeleton style={{ height: 11, width: '60%', borderRadius: 6 }} />
                      </div>
                      <Skeleton style={{ width: 60, height: 22, borderRadius: 99 }} />
                    </div>
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div style={{ padding: '32px 22px', textAlign: 'center' }}>
                  <Package size={32} style={{ color: 'var(--text-4)', margin: '0 auto 12px' }} />
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-3)', marginBottom: 14 }}>No orders yet.</p>
                  <Link to="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '9px 20px', background: 'var(--accent)', color: '#fff', borderRadius: 999, fontWeight: 700, fontSize: '0.875rem', textDecoration: 'none' }}>
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div style={{ padding: '8px 12px 12px' }}>
                  {orders.map((order, i) => {
                    const s = STATUS_COLORS[order.status] || STATUS_COLORS.pending;
                    return (
                      <Link key={order._id} to="/orders"
                        style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 10px', borderRadius: 12, textDecoration: 'none', transition: 'background 0.12s', marginBottom: i < orders.length - 1 ? 4 : 0 }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Package size={18} style={{ color: s.color }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-1)' }}>
                            #{order._id.slice(-8).toUpperCase()}
                          </p>
                          <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginTop: 2 }}>
                            {order.items.length} item{order.items.length !== 1 ? 's' : ''} · {new Date(order.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </p>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 5 }}>
                          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '0.9375rem', color: 'var(--accent)', letterSpacing: '-0.015em' }}>
                            {formatPrice(order.totalAmount)}
                          </span>
                          <span style={{ padding: '2px 9px', borderRadius: 99, background: s.bg, color: s.color, fontSize: '0.6875rem', fontWeight: 700, textTransform: 'capitalize' }}>
                            {order.status}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>

          {/* ── QUICK LINKS ── */}
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.4, ease: [0.16,1,0.3,1] }}
            style={{ marginTop: 20 }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, overflow: 'hidden' }}>
              <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)' }}>
                <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)' }}>Quick Actions</h2>
              </div>
              <div style={{ padding: '10px 12px 12px', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 6 }}>
                {[
                  { to: '/shop',       icon: Package,   label: 'Browse Shop',       color: 'var(--accent)',   bg: 'var(--accent-light)' },
                  { to: '/orders',     icon: TrendingUp,label: 'Order History',      color: '#7C3AED',          bg: '#EDE9FE' },
                  { to: '/wishlist',   icon: Heart,     label: 'My Wishlist',        color: '#DC2626',          bg: '#FEE2E2' },
                  { to: '/analytics',  icon: BarChart3, label: 'Spending Insights',  color: '#059669',          bg: '#D1FAE5' },
                  { to: '/onboarding', icon: Settings,  label: 'Update Preferences', color: '#D97706',          bg: '#FEF3C7' },
                  { to: '/contact',    icon: Sparkles,  label: 'Contact Support',    color: 'var(--sky)',       bg: 'var(--sky-light)' },
                ].map(({ to, icon: Icon, label, color, bg }) => (
                  <Link key={to} to={to}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 12, textDecoration: 'none', transition: 'background 0.12s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <div style={{ width: 34, height: 34, borderRadius: 9, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon size={16} style={{ color }} />
                    </div>
                    <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-1)' }}>{label}</span>
                    <ChevronRight size={13} style={{ color: 'var(--text-4)', marginLeft: 'auto' }} />
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>

        </div>
      </div>
    </AppShell>
  );
}
