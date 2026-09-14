import { useState, useEffect, useMemo } from 'react';
import { ShoppingBag, DollarSign, Clock, TrendingUp, Search } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { getAllOrders, updateOrderStatus } from '../api/admin';
import { SkeletonTableRow } from '../components/ui/Skeleton';

const TABS = ['all', 'pending', 'paid', 'shipped', 'delivered', 'cancelled'];

const STATUS = {
  pending:   { bg: '#FEF3C7', color: '#D97706', dot: '#F59E0B' },
  paid:      { bg: '#DBEAFE', color: '#2563EB', dot: '#3B82F6' },
  shipped:   { bg: '#EDE9FE', color: '#7C3AED', dot: '#8B5CF6' },
  delivered: { bg: '#D1FAE5', color: '#059669', dot: '#10B981' },
  cancelled: { bg: '#FEE2E2', color: '#DC2626', dot: '#EF4444' },
};

export default function AdminOrders() {
  const [orders, setOrders]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [tab, setTab]             = useState('all');
  const [search, setSearch]       = useState('');
  const [updatingId, setUpdating] = useState(null);

  useEffect(() => {
    setLoading(true);
    getAllOrders().then(d => setOrders(d.orders)).finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let list = tab === 'all' ? orders : orders.filter(o => o.status === tab);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(o =>
        o._id.toLowerCase().includes(q) ||
        o.userId?.name?.toLowerCase().includes(q) ||
        o.userId?.email?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [orders, tab, search]);

  const stats = useMemo(() => ({
    total:     orders.length,
    pending:   orders.filter(o => o.status === 'pending').length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    revenue:   orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + o.totalAmount, 0),
  }), [orders]);

  const handleStatus = async (id, status) => {
    setUpdating(id);
    try { await updateOrderStatus(id, status); setOrders(prev => prev.map(o => o._id === id ? { ...o, status } : o)); }
    finally { setUpdating(null); }
  };

  const tabCounts = TABS.reduce((acc, t) => {
    acc[t] = t === 'all' ? orders.length : orders.filter(o => o.status === t).length;
    return acc;
  }, {});

  return (
    <AdminLayout>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px 60px' }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.4rem,3vw,1.875rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 4 }}>Orders</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-3)' }}>Track and manage customer orders</p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 14, marginBottom: 28 }}>
          {[
            { label: 'Total Revenue', value: `$${stats.revenue.toFixed(2)}`, icon: DollarSign, color: 'var(--accent)', bg: 'var(--accent-light)' },
            { label: 'Total Orders',  value: stats.total,                    icon: ShoppingBag, color: '#D97706',       bg: '#FEF3C7' },
            { label: 'Pending',       value: stats.pending,                  icon: Clock,       color: '#DC2626',       bg: '#FEE2E2' },
            { label: 'Delivered',     value: stats.delivered,                icon: TrendingUp,  color: '#059669',       bg: '#D1FAE5' },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '18px 20px', boxShadow: '0 1px 8px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-4)' }}>{s.label}</p>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <s.icon size={16} style={{ color: s.color }} />
                </div>
              </div>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.625rem', color: 'var(--text-1)', letterSpacing: '-0.025em' }}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Tabs + Search */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 4, padding: '4px', borderRadius: 12, background: 'var(--surface-3)', flexWrap: 'wrap' }}>
            {TABS.map(t => (
              <button key={t} onClick={() => setTab(t)}
                style={{ padding: '7px 14px', borderRadius: 9, border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '0.8125rem', fontFamily: 'inherit', textTransform: 'capitalize', transition: 'all 0.13s',
                  background: tab === t ? 'var(--surface)' : 'transparent',
                  color: tab === t ? 'var(--text-1)' : 'var(--text-4)',
                  boxShadow: tab === t ? '0 1px 6px rgba(0,0,0,0.08)' : 'none',
                }}>
                {t}
                {tabCounts[t] > 0 && (
                  <span style={{ marginLeft: 6, padding: '1px 6px', borderRadius: 99, fontSize: '0.7rem', background: tab === t ? 'var(--accent-light)' : 'transparent', color: tab === t ? 'var(--accent)' : 'var(--text-4)' }}>
                    {tabCounts[t]}
                  </span>
                )}
              </button>
            ))}
          </div>
          <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
            <Search size={13} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', pointerEvents: 'none' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search orders…"
              style={{ width: '100%', padding: '9px 12px 9px 33px', borderRadius: 10, border: '1.5px solid var(--border)', background: 'var(--surface)', fontSize: '0.875rem', color: 'var(--text-1)', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
          </div>
        </div>

        {/* Table */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, boxShadow: '0 1px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                  {['Order', 'Customer', 'Date', 'Items', 'Total', 'Status'].map((h, i) => (
                    <th key={i} style={{ padding: '13px 16px', textAlign: 'left', fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-4)', whiteSpace: 'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 6 }).map((_, i) => <SkeletonTableRow key={i} cols={6} />)
                  : filtered.length === 0
                    ? <tr><td colSpan={6}>
                        <div style={{ padding: '56px 20px', textAlign: 'center' }}>
                          <ShoppingBag size={36} style={{ color: 'var(--text-4)', margin: '0 auto 12px', opacity: 0.4 }} />
                          <p style={{ color: 'var(--text-4)' }}>No orders found.</p>
                        </div>
                      </td></tr>
                    : filtered.map(o => {
                        const s = STATUS[o.status] || STATUS.pending;
                        return (
                          <tr key={o._id} style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background 0.1s' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                            <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--accent)', fontFamily: 'monospace', fontSize: '0.875rem' }}>
                              #{o._id.slice(-6).toUpperCase()}
                            </td>
                            <td style={{ padding: '14px 16px' }}>
                              <p style={{ fontWeight: 600, color: 'var(--text-1)', fontSize: '0.875rem' }}>{o.userId?.name || '—'}</p>
                              <p style={{ fontSize: '0.75rem', color: 'var(--text-4)' }}>{o.userId?.email}</p>
                            </td>
                            <td style={{ padding: '14px 16px', color: 'var(--text-3)', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>
                              {new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </td>
                            <td style={{ padding: '14px 16px', color: 'var(--text-2)' }}>{o.items?.length}</td>
                            <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--text-1)', fontFamily: 'var(--font-display)', fontSize: '0.9375rem' }}>
                              ${o.totalAmount.toFixed(2)}
                            </td>
                            <td style={{ padding: '14px 16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <div style={{ width: 7, height: 7, borderRadius: '50%', background: s.dot, flexShrink: 0 }} />
                                <select value={o.status} disabled={updatingId === o._id}
                                  onChange={e => handleStatus(o._id, e.target.value)}
                                  style={{ padding: '4px 8px', borderRadius: 8, border: `1px solid ${s.dot}40`, background: s.bg, color: s.color, fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer', outline: 'none', fontFamily: 'inherit', opacity: updatingId === o._id ? 0.6 : 1 }}>
                                  {TABS.filter(t => t !== 'all').map(t => <option key={t} value={t}>{t}</option>)}
                                </select>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                }
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
