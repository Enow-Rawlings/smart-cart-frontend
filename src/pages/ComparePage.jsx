import { Link } from 'react-router-dom';
import { Star, ShoppingCart, X, Check, Minus, ArrowLeft } from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { useCompare } from '../context/CompareContext';
import { useCurrency } from '../context/CurrencyContext';
import { addToCart } from '../api/cart';
import { Toast, useToast } from '../components/ui/Toast';
import { notify } from '../api/notifications';

/* ─── feature row ─── */
function Row({ label, values, renderValue }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: `200px repeat(${values.length}, 1fr)`, gap: 0, borderBottom: '1px solid var(--border)' }}>
      <div style={{ padding: '14px 16px', background: 'var(--surface-3)', fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-2)', display: 'flex', alignItems: 'center' }}>
        {label}
      </div>
      {values.map((v, i) => (
        <div key={i} style={{ padding: '14px 16px', fontSize: '0.9rem', color: 'var(--text-1)', display: 'flex', alignItems: 'center', borderLeft: '1px solid var(--border)', background: i === 0 ? 'var(--accent-light)' : 'transparent' }}>
          {renderValue ? renderValue(v, i) : (v ?? <Minus size={14} style={{ color: 'var(--text-4)' }} />)}
        </div>
      ))}
    </div>
  );
}

export default function ComparePage() {
  const { items, remove, clear } = useCompare();
  const { formatPrice } = useCurrency();
  const { message: toast, show: showToast } = useToast();

  const handleAdd = async (id, name) => {
    try {
      await addToCart(id, 1);
      notify.addedToCart(name);
      showToast('Added to cart');
    } catch { showToast('Could not add to cart', 'error'); }
  };

  if (items.length === 0) return (
    <AppShell>
      <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24, textAlign: 'center' }}>
        <div style={{ width: 72, height: 72, borderRadius: 20, background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <X size={32} style={{ color: 'var(--text-4)' }} />
        </div>
        <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem', color: 'var(--text-1)', letterSpacing: '-0.025em' }}>
          Nothing to compare
        </h2>
        <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)', maxWidth: 340 }}>
          Go to the shop and click "Compare" on 2–3 products to see them side by side.
        </p>
        <Link to="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 24px', background: 'var(--accent)', color: '#fff', borderRadius: 999, fontWeight: 700, fontSize: '0.9rem', textDecoration: 'none' }}>
          <ArrowLeft size={15} /> Back to Shop
        </Link>
      </div>
    </AppShell>
  );

  const best = {
    price:   items.reduce((best, p) => p.price < best.price ? p : best, items[0])._id,
    rating:  items.reduce((best, p) => p.avgRating > best.avgRating ? p : best, items[0])._id,
    stock:   items.reduce((best, p) => p.stock > best.stock ? p : best, items[0])._id,
  };

  return (
    <AppShell>
      <Toast message={toast} />
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        {/* Header */}
        <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '20px 0' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.375rem,3vw,1.75rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 4 }}>
                Compare Products
              </h1>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-4)' }}>
                {items.length} product{items.length !== 1 ? 's' : ''} selected
              </p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={clear}
                style={{ padding: '8px 18px', borderRadius: 999, border: '1.5px solid var(--border)', background: 'transparent', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', cursor: 'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--rose)'; e.currentTarget.style.color = 'var(--rose)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}>
                Clear All
              </button>
              <Link to="/shop" style={{ padding: '8px 18px', borderRadius: 999, background: 'var(--surface-3)', border: '1.5px solid var(--border)', fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5 }}>
                <ArrowLeft size={14} /> Add more
              </Link>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 24px 64px', overflowX: 'auto' }}>
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, overflow: 'hidden', minWidth: 600 }}>

            {/* Product images + names header */}
            <div style={{ display: 'grid', gridTemplateColumns: `200px repeat(${items.length}, 1fr)`, gap: 0, borderBottom: '2px solid var(--border)' }}>
              <div style={{ padding: '20px 16px', background: 'var(--surface-3)' }} />
              {items.map((p, i) => (
                <div key={p._id} style={{ padding: '20px 16px', borderLeft: '1px solid var(--border)', background: i === 0 ? 'var(--accent-light)' : 'transparent', position: 'relative' }}>
                  {/* Remove */}
                  <button onClick={() => remove(p._id)}
                    style={{ position: 'absolute', top: 10, right: 10, width: 26, height: 26, borderRadius: '50%', background: 'var(--surface)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <X size={12} style={{ color: 'var(--text-3)' }} />
                  </button>
                  {/* Image */}
                  <div style={{ width: '100%', paddingBottom: '75%', borderRadius: 12, overflow: 'hidden', background: 'var(--surface-3)', position: 'relative', marginBottom: 12 }}>
                    <div style={{ position: 'absolute', inset: 0 }}>
                      {p.images?.[0]
                        ? <img src={p.images[0]} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>🛍️</div>
                      }
                    </div>
                  </div>
                  <Link to={`/products/${p._id}`}
                    style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-1)', textDecoration: 'none', display: 'block', lineHeight: 1.35, marginBottom: 6 }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--text-1)'}
                  >
                    {p.name}
                  </Link>
                  {p.brand && <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', marginBottom: 8 }}>{p.brand}</p>}
                  <button onClick={() => handleAdd(p._id, p.name)}
                    disabled={p.stock === 0}
                    style={{ width: '100%', padding: '9px', background: p.stock === 0 ? 'var(--surface-3)' : 'var(--accent)', color: p.stock === 0 ? 'var(--text-4)' : '#fff', border: 'none', borderRadius: 999, fontWeight: 700, fontSize: '0.875rem', cursor: p.stock === 0 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'background 0.12s' }}
                    onMouseEnter={e => { if (p.stock > 0) e.currentTarget.style.background = 'var(--accent-hover)'; }}
                    onMouseLeave={e => { if (p.stock > 0) e.currentTarget.style.background = 'var(--accent)'; }}
                  >
                    <ShoppingCart size={14} /> {p.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                </div>
              ))}
            </div>

            {/* Comparison rows */}
            <Row label="Price"
              values={items.map(p => p)}
              renderValue={(p) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.125rem', color: p._id === best.price ? '#059669' : 'var(--text-1)', letterSpacing: '-0.02em' }}>
                    {formatPrice(p.promotion ? p.promotion.finalPrice : p.price)}
                  </span>
                  {p._id === best.price && (
                    <span style={{ padding: '2px 8px', borderRadius: 99, background: '#D1FAE5', color: '#059669', fontSize: '0.6875rem', fontWeight: 700 }}>Lowest</span>
                  )}
                </div>
              )}
            />

            <Row label="Rating"
              values={items.map(p => p)}
              renderValue={(p) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {p.ratingCount > 0 ? (
                    <>
                      <div style={{ display: 'flex', gap: 2 }}>
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} size={13} fill={s <= Math.round(p.avgRating) ? '#F59E0B' : 'none'} stroke={s <= Math.round(p.avgRating) ? '#F59E0B' : '#CBD5E1'} />
                        ))}
                      </div>
                      <span style={{ fontSize: '0.875rem', fontWeight: p._id === best.rating ? 700 : 400, color: p._id === best.rating ? '#059669' : 'var(--text-2)' }}>
                        {p.avgRating.toFixed(1)} ({p.ratingCount})
                      </span>
                      {p._id === best.rating && <span style={{ padding: '2px 8px', borderRadius: 99, background: '#D1FAE5', color: '#059669', fontSize: '0.6875rem', fontWeight: 700 }}>Highest</span>}
                    </>
                  ) : <span style={{ color: 'var(--text-4)', fontSize: '0.875rem' }}>No reviews</span>}
                </div>
              )}
            />

            <Row label="Stock"
              values={items.map(p => p)}
              renderValue={(p) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.stock === 0 ? 'var(--rose)' : p.stock <= 5 ? 'var(--amber)' : '#059669', display: 'inline-block', flexShrink: 0 }} />
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-1)' }}>
                    {p.stock === 0 ? 'Out of stock' : p.stock <= 5 ? `${p.stock} left` : `${p.stock} in stock`}
                  </span>
                </div>
              )}
            />

            <Row label="Category"
              values={items.map(p => p.category)}
              renderValue={(v) => <span style={{ fontSize: '0.875rem', color: 'var(--text-2)', textTransform: 'capitalize' }}>{v || '—'}</span>}
            />

            <Row label="Brand"
              values={items.map(p => p.brand)}
              renderValue={(v) => <span style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>{v || '—'}</span>}
            />

            <Row label="Promotion"
              values={items.map(p => p)}
              renderValue={(p) => p.promotion
                ? <span style={{ padding: '3px 10px', borderRadius: 99, background: '#FEE2E2', color: '#DC2626', fontSize: '0.8125rem', fontWeight: 700 }}>
                    -{p.promotion.discountType === 'percentage' ? `${p.promotion.discountValue}%` : formatPrice(p.price - p.promotion.finalPrice)} off
                  </span>
                : <span style={{ color: 'var(--text-4)', fontSize: '0.875rem' }}>None</span>
              }
            />

            {/* Description row */}
            <Row label="Description"
              values={items.map(p => p.description)}
              renderValue={(v) => <span style={{ fontSize: '0.8125rem', color: 'var(--text-3)', lineHeight: 1.6 }}>{v || '—'}</span>}
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
