import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Minus, Plus, Trash2, ShoppingBag, Tag, Truck,
  ShieldCheck, RotateCcw, Lock, ArrowRight, Package,
  ChevronRight, Sparkles, Star,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { Toast, useToast } from '../components/ui/Toast';
import { getCart, updateCartItem, removeCartItem } from '../api/cart';
import { getTrending } from '../api/recommendations';
import { addToCart } from '../api/cart';
import { useCurrency } from '../context/CurrencyContext';

/* ─────────────────────────────────────────
   LOADING SKELETON
───────────────────────────────────────── */
function CartSkeleton() {
  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px 60px', display: 'grid', gridTemplateColumns: '1fr 360px', gap: 28 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {[1,2,3].map(i => (
          <div key={i} style={{ display: 'flex', gap: 18, padding: 20, borderRadius: 18, background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="skeleton" style={{ width: 100, height: 110, borderRadius: 14, flexShrink: 0 }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="skeleton" style={{ height: 12, width: '55%', borderRadius: 6 }} />
              <div className="skeleton" style={{ height: 14, width: '80%', borderRadius: 6 }} />
              <div className="skeleton" style={{ height: 12, width: '35%', borderRadius: 6 }} />
              <div style={{ display: 'flex', gap: 12, marginTop: 'auto' }}>
                <div className="skeleton" style={{ height: 34, width: 106, borderRadius: 10 }} />
                <div className="skeleton" style={{ height: 34, width: 80, borderRadius: 10 }} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
              <div className="skeleton" style={{ height: 20, width: 64, borderRadius: 6 }} />
              <div className="skeleton" style={{ height: 14, width: 44, borderRadius: 6 }} />
            </div>
          </div>
        ))}
      </div>
      <div className="skeleton" style={{ height: 380, borderRadius: 20 }} />
    </div>
  );
}

/* ─────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────── */
function EmptyCart() {
  return (
    <div style={{ maxWidth: 520, margin: '80px auto', textAlign: 'center', padding: '0 24px' }}>
      <div style={{ width: 100, height: 100, borderRadius: 28, background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 28px' }}>
        <ShoppingBag size={42} style={{ color: 'var(--text-4)' }} />
      </div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 12 }}>
        Your cart is empty
      </h2>
      <p style={{ fontSize: '1rem', color: 'var(--text-3)', lineHeight: 1.7, marginBottom: 32 }}>
        Looks like you haven't added anything yet. Browse the shop and find something you love.
      </p>
      <Link to="/shop" style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        padding: '13px 32px', background: 'var(--accent)', color: '#fff',
        borderRadius: 999, fontWeight: 700, fontSize: '1rem',
        textDecoration: 'none', transition: 'background 0.15s',
      }}
        onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
        onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
      >
        Start Shopping <ArrowRight size={17} />
      </Link>
    </div>
  );
}

/* ─────────────────────────────────────────
   CART PAGE
───────────────────────────────────────── */
export default function Cart() {
  const [cart,    setCart]    = useState(null);
  const [recs,    setRecs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState(null);
  const { message: toast, show: showToast } = useToast();
  const navigate     = useNavigate();
  const { formatPrice } = useCurrency();

  useEffect(() => {
    setLoading(true);
    Promise.all([getCart(), getTrending(6)])
      .then(([c, t]) => { setCart(c.cart); setRecs(t.products || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  /* Optimistic qty update */
  const updateQty = async (pid, qty) => {
    if (qty < 1) return;
    setCart(p => ({ ...p, items: p.items.map(i => i.productId._id === pid ? { ...i, quantity: qty } : i) }));
    try { await updateCartItem(pid, qty); } catch { showToast('Could not update quantity', 'error'); }
  };

  /* Animated remove */
  const remove = async (pid) => {
    setRemovingId(pid);
    await new Promise(r => setTimeout(r, 180));
    setCart(p => ({ ...p, items: p.items.filter(i => i.productId._id !== pid) }));
    setRemovingId(null);
    try { await removeCartItem(pid); } catch {}
    showToast('Item removed from cart');
  };

  /* Add rec to cart */
  const addRec = async (pid) => {
    try {
      await addToCart(pid, 1);
      const c = await getCart();
      setCart(c.cart);
      showToast('Added to cart');
    } catch { showToast('Could not add item', 'error'); }
  };

  const items     = cart?.items || [];
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);
  const getPrice  = i => i.productId.promotion ? i.productId.promotion.finalPrice : i.productId.price;
  const subtotal  = items.reduce((s, i) => s + getPrice(i) * i.quantity, 0);
  const origTotal = items.reduce((s, i) => s + i.productId.price * i.quantity, 0);
  const savings   = origTotal - subtotal;

  /* Responsive grid breakpoint via JS for now — two-col on >= 900px */
  const isWide = typeof window !== 'undefined' && window.innerWidth >= 900;

  return (
    <AppShell>
      <Toast message={toast} />
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>

        {/* ── PAGE HEADER ── */}
        <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '28px 0' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
            {/* Breadcrumb */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
              <Link to="/" style={{ fontSize: '0.8125rem', color: 'var(--text-4)', textDecoration: 'none', transition: 'color 0.12s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-4)'}
              >Home</Link>
              <ChevronRight size={13} style={{ color: 'var(--text-4)' }} />
              <Link to="/shop" style={{ fontSize: '0.8125rem', color: 'var(--text-4)', textDecoration: 'none', transition: 'color 0.12s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-4)'}
              >Shop</Link>
              <ChevronRight size={13} style={{ color: 'var(--text-4)' }} />
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-1)', fontWeight: 500 }}>Cart</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14 }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.5rem,3vw,2rem)', letterSpacing: '-0.03em', color: 'var(--text-1)' }}>
                Shopping Cart
              </h1>
              {!loading && items.length > 0 && (
                <span style={{ fontSize: '1rem', color: 'var(--text-4)', fontWeight: 500, marginBottom: 3 }}>
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ── BODY ── */}
        {loading ? (
          <CartSkeleton />
        ) : items.length === 0 ? (
          <EmptyCart />
        ) : (
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px 64px' }}>

            {/* ── RESPONSIVE GRID ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 360px', gap: 28, alignItems: 'flex-start' }}
              className="cart-grid">
              <style>{`
                @media (max-width: 860px) { .cart-grid { grid-template-columns: 1fr !important; } }
                @media (max-width: 600px) {
                  .cart-item-row { grid-template-columns: 1fr !important; gap: 12px !important; }
                  .cart-header   { display: none !important; }
                  .cart-trust    { grid-template-columns: 1fr !important; }
                }
              `}</style>

              {/* ══════════════════════════════════════
                  LEFT — CART ITEMS
              ══════════════════════════════════════ */}
              <div>
                {/* Items header */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 100px', gap: 8, padding: '0 20px 10px', borderBottom: '1px solid var(--border)', marginBottom: 12 }} className="cart-header">
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-4)' }}>Product</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-4)', textAlign: 'center' }}>Qty</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-4)', textAlign: 'right' }}>Total</span>
                </div>

                {/* Items list */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <AnimatePresence>
                    {items.map(item => {
                      const linePrice  = getPrice(item) * item.quantity;
                      const origLine   = item.productId.price * item.quantity;
                      const hasDeal    = !!item.productId.promotion;
                      const isRemoving = removingId === item.productId._id;

                      return (
                        <motion.div key={item.productId._id}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: isRemoving ? 0.4 : 1, y: 0, scale: isRemoving ? 0.98 : 1 }}
                          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          style={{
                            borderRadius: 18,
                            background: 'var(--surface)',
                            border: '1px solid var(--border)',
                            overflow: 'hidden',
                            transition: 'box-shadow 0.15s',
                          }}
                          onMouseEnter={e => e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.07)'}
                          onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
                        >
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px 100px', gap: 8, padding: '16px 20px', alignItems: 'center' }} className="cart-item-row">

                            {/* Product info */}
                            <div style={{ display: 'flex', gap: 16, alignItems: 'center', minWidth: 0 }}>
                              {/* Image */}
                              <Link to={`/products/${item.productId._id}`}
                                style={{ width: 88, height: 88, borderRadius: 14, overflow: 'hidden', flexShrink: 0, background: 'var(--surface-3)', display: 'block', textDecoration: 'none', position: 'relative' }}>
                                {hasDeal && (
                                  <span style={{ position: 'absolute', top: 6, left: 6, zIndex: 1, background: 'var(--rose)', color: '#fff', fontSize: '0.5625rem', fontWeight: 700, padding: '2px 6px', borderRadius: 5 }}>
                                    -{item.productId.promotion.discountType === 'percentage'
                                      ? `${item.productId.promotion.discountValue}%`
                                      : formatPrice(item.productId.price - item.productId.promotion.finalPrice)}
                                  </span>
                                )}
                                {item.productId.images?.[0]
                                  ? <img src={item.productId.images[0]} alt={item.productId.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s' }}
                                      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
                                      onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'} />
                                  : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem' }}>🛍️</div>
                                }
                              </Link>

                              {/* Text info */}
                              <div style={{ flex: 1, minWidth: 0 }}>
                                {item.productId.brand && (
                                  <span style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--accent)', display: 'block', marginBottom: 3 }}>
                                    {item.productId.brand}
                                  </span>
                                )}
                                <Link to={`/products/${item.productId._id}`}
                                  style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-1)', textDecoration: 'none', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.4, marginBottom: 4 }}
                                  onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-1)'}
                                >
                                  {item.productId.name}
                                </Link>
                                <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', textTransform: 'capitalize' }}>
                                  {item.productId.category}
                                </p>

                                {/* Unit price */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                                  <span style={{ fontSize: '0.875rem', fontWeight: 700, color: hasDeal ? 'var(--rose)' : 'var(--text-2)' }}>
                                    {formatPrice(getPrice(item))}
                                  </span>
                                  {hasDeal && (
                                    <span style={{ fontSize: '0.8125rem', color: 'var(--text-4)', textDecoration: 'line-through' }}>
                                      {formatPrice(item.productId.price)}
                                    </span>
                                  )}
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-4)' }}>/ unit</span>
                                </div>

                                {/* Remove button */}
                                <button onClick={() => remove(item.productId._id)} disabled={isRemoving}
                                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 8, padding: '5px 10px', borderRadius: 8, border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-4)', transition: 'all 0.12s' }}
                                  onMouseEnter={e => { e.currentTarget.style.color = '#DC2626'; e.currentTarget.style.background = '#FEE2E2'; }}
                                  onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-4)'; e.currentTarget.style.background = 'transparent'; }}
                                >
                                  <Trash2 size={13} />
                                  {isRemoving ? 'Removing…' : 'Remove'}
                                </button>
                              </div>
                            </div>

                            {/* Qty stepper */}
                            <div style={{ display: 'flex', justifyContent: 'center' }}>
                              <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border)', borderRadius: 12, overflow: 'hidden', background: 'var(--surface-3)' }}>
                                <button onClick={() => updateQty(item.productId._id, item.quantity - 1)}
                                  disabled={item.quantity <= 1}
                                  style={{ width: 34, height: 36, border: 'none', background: 'transparent', cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: item.quantity <= 1 ? 0.4 : 1, color: 'var(--text-2)', transition: 'background 0.12s' }}
                                  onMouseEnter={e => { if (item.quantity > 1) e.currentTarget.style.background = 'var(--border)'; }}
                                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                >
                                  <Minus size={13} />
                                </button>
                                <motion.span
                                  key={item.quantity}
                                  initial={{ scale: 1.2, opacity: 0 }}
                                  animate={{ scale: 1, opacity: 1 }}
                                  transition={{ duration: 0.14 }}
                                  style={{ width: 40, textAlign: 'center', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', borderLeft: '1.5px solid var(--border)', borderRight: '1.5px solid var(--border)', lineHeight: '36px' }}
                                >
                                  {item.quantity}
                                </motion.span>
                                <button onClick={() => updateQty(item.productId._id, item.quantity + 1)}
                                  style={{ width: 34, height: 36, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-2)', transition: 'background 0.12s' }}
                                  onMouseEnter={e => e.currentTarget.style.background = 'var(--border)'}
                                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                >
                                  <Plus size={13} />
                                </button>
                              </div>
                            </div>

                            {/* Line total */}
                            <div style={{ textAlign: 'right' }}>
                              <motion.p
                                key={linePrice}
                                initial={{ scale: 1.08, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ duration: 0.18 }}
                                style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.0625rem', letterSpacing: '-0.02em', color: hasDeal ? 'var(--rose)' : 'var(--text-1)', lineHeight: 1 }}
                              >
                                {formatPrice(linePrice)}
                              </motion.p>
                              {hasDeal && (
                                <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', textDecoration: 'line-through', marginTop: 3 }}>
                                  {formatPrice(origLine)}
                                </p>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* ── TRUST BADGES ── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginTop: 24 }} className="cart-trust">
                  {[
                    { icon: Truck,       label: 'Free Delivery',  sub: 'On all orders' },
                    { icon: ShieldCheck, label: 'Secure Payment', sub: 'SSL encrypted' },
                    { icon: RotateCcw,   label: 'Easy Returns',   sub: '30-day policy' },
                  ].map(({ icon: Icon, label, sub }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 14, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Icon size={17} style={{ color: 'var(--accent)' }} />
                      </div>
                      <div>
                        <p style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-1)', lineHeight: 1.2 }}>{label}</p>
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', marginTop: 2 }}>{sub}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* ── RECOMMENDED FOR YOU (below trust strip) ── */}
                {recs.length > 0 && (
                  <div style={{ marginTop: 32 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                      <Sparkles size={16} style={{ color: 'var(--accent)' }} />
                      <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)', fontFamily: 'var(--font-display)' }}>
                        You might also like
                      </h2>
                      <Link to="/shop" style={{ marginLeft: 'auto', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 3 }}>
                        View all <ChevronRight size={13} />
                      </Link>
                    </div>
                    <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 6 }} className="no-scrollbar">
                      {recs.slice(0, 6).map(p => (
                        <div key={p._id} style={{ flexShrink: 0, width: 160, borderRadius: 16, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)', transition: 'box-shadow 0.15s, transform 0.15s', cursor: 'pointer' }}
                          onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                          onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
                        >
                          <Link to={`/products/${p._id}`} style={{ display: 'block', height: 120, background: 'var(--surface-3)', overflow: 'hidden', position: 'relative', textDecoration: 'none' }}>
                            {p.images?.[0]
                              ? <img src={p.images[0]} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }}
                                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.07)'}
                                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'} />
                              : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>🛍️</div>
                            }
                            {p.promotion && (
                              <span style={{ position: 'absolute', top: 7, left: 7, background: 'var(--rose)', color: '#fff', fontSize: '0.5625rem', fontWeight: 700, padding: '2px 6px', borderRadius: 5 }}>
                                -{p.promotion.discountType === 'percentage' ? `${p.promotion.discountValue}%` : formatPrice(p.promotion.discountValue)}
                              </span>
                            )}
                          </Link>
                          <div style={{ padding: '10px 12px 12px' }}>
                            <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)', lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: 8 }}>
                              {p.name}
                            </p>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                              <span style={{ fontWeight: 800, fontSize: '0.9375rem', color: p.promotion ? 'var(--rose)' : 'var(--text-1)', letterSpacing: '-0.015em', fontFamily: 'var(--font-display)' }}>
                                {formatPrice(p.promotion ? p.promotion.finalPrice : p.price)}
                              </span>
                              <button onClick={() => addRec(p._id)}
                                style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--accent)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.12s' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
                                title="Add to cart"
                              >
                                <Plus size={13} color="#fff" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Continue shopping */}
                <Link to="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 24, fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-3)', textDecoration: 'none', transition: 'color 0.12s' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
                >
                  ← Continue Shopping
                </Link>
              </div>

              {/* ══════════════════════════════════════
                  RIGHT — ORDER SUMMARY (sticky)
              ══════════════════════════════════════ */}
              <div style={{ position: 'sticky', top: 82 }}>
                <div style={{ borderRadius: 22, background: 'var(--surface)', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.07)' }}>

                  {/* Summary header */}
                  <div style={{ padding: '20px 22px', borderBottom: '1px solid var(--border)' }}>
                    <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.125rem', letterSpacing: '-0.02em', color: 'var(--text-1)' }}>
                      Order Summary
                    </h2>
                  </div>

                  {/* Line items */}
                  <div style={{ padding: '18px 22px', display: 'flex', flexDirection: 'column', gap: 12 }}>

                    {/* Subtotal (before discount) */}
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-2)' }}>
                        Subtotal ({itemCount} item{itemCount !== 1 ? 's' : ''})
                      </span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600, color: savings > 0 ? 'var(--text-3)' : 'var(--text-1)', textDecoration: savings > 0 ? 'line-through' : 'none' }}>
                        {formatPrice(origTotal)}
                      </span>
                    </div>

                    {/* Savings row */}
                    {savings > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 12, background: '#D1FAE5', border: '1px solid rgba(5,150,105,0.2)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.875rem', fontWeight: 600, color: '#059669' }}>
                          <Tag size={13} /> Promotions applied
                        </span>
                        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: '#059669' }}>
                          -{formatPrice(savings)}
                        </span>
                      </div>
                    )}

                    {/* Shipping */}
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.9rem', color: 'var(--text-2)' }}>Shipping</span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#059669' }}>Free</span>
                    </div>

                    {/* Divider */}
                    <div style={{ borderTop: '1px dashed var(--border)', margin: '4px 0' }} />

                    {/* Total */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)' }}>Total</span>
                      <motion.span
                        key={subtotal}
                        initial={{ scale: 1.1, opacity: 0.5 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.22, ease: [0.16,1,0.3,1] }}
                        style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.625rem', letterSpacing: '-0.03em', color: 'var(--accent)', lineHeight: 1 }}
                      >
                        {formatPrice(subtotal)}
                      </motion.span>
                    </div>

                    {/* Savings message */}
                    {savings > 0 && (
                      <div style={{ padding: '8px 12px', borderRadius: 10, background: 'var(--accent-light)', border: '1px solid var(--accent-border)', textAlign: 'center' }}>
                        <p style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--accent)' }}>
                          🎉 You're saving {formatPrice(savings)} today!
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Checkout CTA */}
                  <div style={{ padding: '0 22px 22px' }}>
                    <button onClick={() => navigate('/checkout')}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '15px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 14, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.0625rem', letterSpacing: '-0.01em', cursor: 'pointer', transition: 'background 0.15s, transform 0.12s' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-hover)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                    >
                      <Lock size={16} /> Proceed to Checkout
                    </button>

                    {/* SSL note */}
                    <p style={{ textAlign: 'center', marginTop: 10, fontSize: '0.75rem', color: 'var(--text-4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
                      <ShieldCheck size={12} /> Secure SSL encrypted checkout
                    </p>
                  </div>

                  {/* Accepted payment visual */}
                  <div style={{ padding: '14px 22px', borderTop: '1px solid var(--border)', background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    {['VISA', 'MC', 'AMEX', 'PayPal'].map(method => (
                      <span key={method} style={{ padding: '4px 10px', borderRadius: 6, background: 'var(--surface)', border: '1px solid var(--border)', fontSize: '0.6875rem', fontWeight: 700, color: 'var(--text-3)', letterSpacing: '0.02em' }}>
                        {method}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Promo code placeholder */}
                <div style={{ marginTop: 14, padding: '16px 18px', borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <p style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Tag size={14} style={{ color: 'var(--accent)' }} /> Have a promo code?
                  </p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input placeholder="Enter code"
                      style={{ flex: 1, height: 38, padding: '0 12px', border: '1.5px solid var(--border)', borderRadius: 10, background: 'var(--surface-3)', fontSize: '0.875rem', color: 'var(--text-1)', outline: 'none', transition: 'border-color 0.12s' }}
                      onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                      onBlur={e => e.target.style.borderColor = 'var(--border)'}
                    />
                    <button
                      style={{ height: 38, padding: '0 16px', background: 'var(--surface-3)', border: '1.5px solid var(--border)', borderRadius: 10, fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', cursor: 'pointer', transition: 'all 0.12s', whiteSpace: 'nowrap' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'var(--accent)'; }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--text-2)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                    >
                      Apply
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
