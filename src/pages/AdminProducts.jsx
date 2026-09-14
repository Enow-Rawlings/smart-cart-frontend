import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, Star, Package, Filter, RefreshCw } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import AdminLayout from '../layouts/AdminLayout';
import { getProducts } from '../api/products';
import { deleteProduct } from '../api/adminProducts';
import ProductFormModal from '../components/ProductFormModal';
import { SkeletonTableRow } from '../components/ui/Skeleton';
import { ConfirmModal } from '../components/ui/Modal';

const stockBadge = (s) =>
  s === 0 ? { label: 'Out of Stock', bg: '#FEE2E2', color: '#DC2626' }
: s <= 5  ? { label: 'Low Stock',    bg: '#FEF3C7', color: '#D97706' }
:           { label: 'In Stock',     bg: '#D1FAE5', color: '#059669' };

export default function AdminProducts() {
  const [products, setProducts]       = useState([]);
  const [pagination, setPagination]   = useState({ total: 0, page: 1, pages: 1 });
  const [page, setPage]               = useState(1);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState('');
  const [editing, setEditing]         = useState(null);
  const [modalOpen, setModalOpen]     = useState(false);
  const [confirmId, setConfirmId]     = useState(null);
  const [confirmName, setConfirmName] = useState('');

  const load = () => {
    setLoading(true);
    const params = { page, limit: 10 };
    if (search) params.search = search;
    getProducts(params)
      .then(d => { setProducts(d.products); setPagination(d.pagination); })
      .finally(() => setLoading(false));
  };
  useEffect(load, [page, search]);

  const handleDelete = async () => { await deleteProduct(confirmId); setConfirmId(null); load(); };

  return (
    <AdminLayout>
      <style>{`
        .ap-row { transition: background 0.12s; }
        .ap-row:hover { background: var(--surface-2) !important; }
        .ap-action { opacity: 0; transition: opacity 0.12s; }
        .ap-row:hover .ap-action { opacity: 1; }
        @media (max-width: 768px) {
          .ap-hide-mobile { display: none !important; }
          .ap-action { opacity: 1 !important; }
        }
      `}</style>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 20px 60px' }}>

        {/* ── Header ── */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, gap: 16, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.4rem,3vw,1.875rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 4 }}>
              Products
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-3)' }}>
              {pagination.total} products in your catalogue
            </p>
          </div>
          <button
            onClick={() => { setEditing(null); setModalOpen(true); }}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 12, background: 'var(--accent)', color: '#fff', border: 'none', fontWeight: 700, fontSize: '0.9375rem', cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(108,71,255,0.35)', transition: 'background 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}>
            <Plus size={16} /> Add Product
          </button>
        </div>

        {/* ── Toolbar ── */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 18, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 220 }}>
            <Search size={14} style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', pointerEvents: 'none' }} />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search products…"
              style={{ width: '100%', padding: '10px 13px 10px 38px', borderRadius: 11, border: '1.5px solid var(--border)', background: 'var(--surface)', fontSize: '0.9rem', color: 'var(--text-1)', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }}
            />
          </div>
          <button onClick={load} style={{ padding: '10px 14px', borderRadius: 11, border: '1.5px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.875rem', color: 'var(--text-3)', fontFamily: 'inherit' }}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>

        {/* ── Table ── */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, boxShadow: '0 1px 12px rgba(0,0,0,0.06)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ background: 'var(--surface-2)', borderBottom: '1px solid var(--border)' }}>
                  {['Product', 'Category', 'Price', 'Stock', 'Rating', 'Status', ''].map((h, i) => (
                    <th key={i} style={{ padding: '13px 16px', textAlign: i === 6 ? 'right' : 'left', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.04em', textTransform: 'uppercase', color: 'var(--text-4)', whiteSpace: 'nowrap' }}
                      className={[2,3,4].includes(i) ? 'ap-hide-mobile' : ''}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 6 }).map((_, i) => (
                      <tr key={i}><td colSpan={7} style={{ padding: '14px 16px' }}>
                        <div style={{ height: 14, borderRadius: 7, background: 'var(--surface-3)', animation: 'pulse 1.5s ease-in-out infinite', opacity: 0.5 + (i % 3) * 0.15 }} />
                      </td></tr>
                    ))
                  : products.length === 0
                    ? <tr><td colSpan={7}>
                        <div style={{ padding: '56px 20px', textAlign: 'center' }}>
                          <Package size={36} style={{ color: 'var(--text-4)', marginBottom: 12, opacity: 0.5 }} />
                          <p style={{ color: 'var(--text-4)', fontSize: '0.9375rem' }}>No products found.</p>
                        </div>
                      </td></tr>
                    : products.map(p => {
                        const s = stockBadge(p.stock);
                        return (
                          <tr key={p._id} className="ap-row" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                            {/* Product */}
                            <td style={{ padding: '14px 16px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                                <div style={{ width: 44, height: 44, borderRadius: 12, overflow: 'hidden', flexShrink: 0, background: 'var(--surface-3)', border: '1px solid var(--border)' }}>
                                  {p.images?.[0]
                                    ? <img src={p.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                    : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Package size={18} style={{ color: 'var(--text-4)' }} /></div>
                                  }
                                </div>
                                <div>
                                  <p style={{ fontWeight: 600, color: 'var(--text-1)', fontSize: '0.9rem', marginBottom: 2 }}>{p.name}</p>
                                  <p style={{ fontSize: '0.75rem', color: 'var(--text-4)' }}>{p.brand || '—'}</p>
                                </div>
                              </div>
                            </td>
                            {/* Category */}
                            <td style={{ padding: '14px 16px' }}>
                              <span style={{ padding: '4px 10px', borderRadius: 99, background: 'var(--accent-light)', color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 700, textTransform: 'capitalize' }}>
                                {p.category}
                              </span>
                            </td>
                            {/* Price */}
                            <td className="ap-hide-mobile" style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--text-1)', fontSize: '0.9375rem', fontFamily: 'var(--font-display)' }}>
                              ${p.price.toFixed(2)}
                            </td>
                            {/* Stock */}
                            <td className="ap-hide-mobile" style={{ padding: '14px 16px', color: 'var(--text-2)' }}>
                              {p.stock} units
                            </td>
                            {/* Rating */}
                            <td className="ap-hide-mobile" style={{ padding: '14px 16px' }}>
                              {p.ratingCount > 0
                                ? <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#D97706', fontWeight: 700, fontSize: '0.875rem' }}>
                                    <Star size={13} fill="currentColor" /> {p.avgRating?.toFixed(1)}
                                    <span style={{ color: 'var(--text-4)', fontWeight: 400, fontSize: '0.75rem' }}>({p.ratingCount})</span>
                                  </span>
                                : <span style={{ color: 'var(--text-4)' }}>—</span>
                              }
                            </td>
                            {/* Status */}
                            <td style={{ padding: '14px 16px' }}>
                              <span style={{ padding: '4px 10px', borderRadius: 99, background: s.bg, color: s.color, fontSize: '0.75rem', fontWeight: 700 }}>
                                {s.label}
                              </span>
                            </td>
                            {/* Actions */}
                            <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                              <div className="ap-action" style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                                <button onClick={() => { setEditing(p); setModalOpen(true); }}
                                  style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.12s' }}
                                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
                                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'inherit'; }}>
                                  <Pencil size={13} />
                                </button>
                                <button onClick={() => { setConfirmId(p._id); setConfirmName(p.name); }}
                                  style={{ width: 32, height: 32, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-4)', transition: 'all 0.12s' }}
                                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#FCA5A5'; e.currentTarget.style.background = '#FEE2E2'; e.currentTarget.style.color = '#DC2626'; }}
                                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface)'; e.currentTarget.style.color = 'var(--text-4)'; }}>
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                }
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderTop: '1px solid var(--border)', flexWrap: 'wrap', gap: 10 }}>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)' }}>
                Page {pagination.page} of {pagination.pages} · {pagination.total} total
              </p>
              <div style={{ display: 'flex', gap: 4 }}>
                <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                  style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', cursor: page <= 1 ? 'not-allowed' : 'pointer', opacity: page <= 1 ? 0.4 : 1, fontSize: '0.875rem', color: 'var(--text-2)', fontFamily: 'inherit' }}>‹ Prev</button>
                {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => i + 1).map(n => (
                  <button key={n} onClick={() => setPage(n)}
                    style={{ width: 32, height: 32, borderRadius: 8, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '0.875rem', fontFamily: 'inherit', background: n === page ? 'var(--accent)' : 'transparent', color: n === page ? '#fff' : 'var(--text-2)' }}>
                    {n}
                  </button>
                ))}
                <button disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)}
                  style={{ padding: '6px 12px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--surface)', cursor: page >= pagination.pages ? 'not-allowed' : 'pointer', opacity: page >= pagination.pages ? 0.4 : 1, fontSize: '0.875rem', color: 'var(--text-2)', fontFamily: 'inherit' }}>Next ›</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <ProductFormModal product={editing} onClose={() => setModalOpen(false)} onSaved={() => { setModalOpen(false); load(); }} />
        )}
      </AnimatePresence>

      <ConfirmModal
        open={Boolean(confirmId)} onClose={() => setConfirmId(null)} onConfirm={handleDelete}
        title="Delete Product"
        description={`"${confirmName}" will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete" danger
      />
    </AdminLayout>
  );
}
