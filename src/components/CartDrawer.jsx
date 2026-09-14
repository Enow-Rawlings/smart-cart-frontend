import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, ShoppingCart, Plus, Minus, Trash2, ArrowRight,
  Brain, Lock, Package, Sparkles, Tag,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { getCart, updateCartItem, removeCartItem } from '../api/cart';
import { getTrending } from '../api/recommendations';
import { addToCart } from '../api/cart';
import { useCurrency } from '../context/CurrencyContext';
import { Toast, useToast } from './ui/Toast';

export default function CartDrawer({ open, onClose }) {
  const [cart,    setCart]    = useState(null);
  const [recs,    setRecs]    = useState([]);
  const [loading, setLoading] = useState(false);
  const { formatPrice }  = useCurrency();
  const { message: toast, show: showToast } = useToast();
  const navigate = useNavigate();

  /* Fetch cart + trending recs whenever drawer opens */
  useEffect(() => {
    if (!open) return;
    setLoading(true);
    Promise.all([getCart(), getTrending(5)])
      .then(([c, t]) => { setCart(c.cart); setRecs(t.products || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open]);

  /* Lock scroll */
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const updateQty = async (pid, qty) => {
    if (qty < 1) return;
    setCart(p => ({ ...p, items: p.items.map(i => i.productId._id === pid ? { ...i, quantity: qty } : i) }));
    try { await updateCartItem(pid, qty); } catch {}
  };

  const remove = async (pid) => {
    setCart(p => ({ ...p, items: p.items.filter(i => i.productId._id !== pid) }));
    try { await removeCartItem(pid); } catch {}
  };

  const addRec = async (pid) => {
    try {
      await addToCart(pid, 1);
      const c = await getCart();
      setCart(c.cart);
      showToast('Added to cart');
    } catch { showToast('Could not add to cart', 'error'); }
  };

  const items   = cart?.items || [];
  const getPrice = i => i.productId.promotion ? i.productId.promotion.finalPrice : i.productId.price;
  const subtotal = items.reduce((s, i) => s + getPrice(i) * i.quantity, 0);
  const savings  = items.reduce((s, i) => i.productId.promotion
    ? s + (i.productId.price - i.productId.promotion.finalPrice) * i.quantity : s, 0);

  /* Item count for badge */
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', zIndex: 50 }}
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Drawer panel */}
      <AnimatePresence>
        {open && (
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            style={{
              position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 51,
              width: '100%', maxWidth: 440,
              background: 'var(--surface)',
              borderLeft: '1px solid var(--border)',
              boxShadow: '-8px 0 48px rgba(0,0,0,0.16)',
              display: 'flex', flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* ── HEADER ── */}
            <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShoppingCart size={18} style={{ color: 'var(--accent)' }} />
              </div>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.0625rem', color: 'var(--text-1)', letterSpacing: '-0.02em' }}>
                  Your Cart
                </h2>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginTop: 1 }}>
                  {itemCount} {itemCount === 1 ? 'item' : 'items'}
                </p>
              </div>
              <button onClick={onClose}
                style={{ width: 34, height: 34, borderRadius: 9, border: '1px solid var(--border)', background: 'var(--surface-3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.12s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--border)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--surface-3)'}
              >
                <X size={15} style={{ color: 'var(--text-2)' }} />
              </button>
            </div>

            {/* ── SCROLLABLE BODY ── */}
            <div style={{ flex: 1, overflowY: 'auto' }}>

              {/* Loading state */}
              {loading && (
                <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[1,2,3].map(i => (
                    <div key={i} style={{ display: 'flex', gap: 14 }}>
                      <div className="skeleton" style={{ width: 72, height: 72, borderRadius: 12, flexShrink: 0 }} />
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div className="skeleton" style={{ height: 12, width: '75%', borderRadius: 6 }} />
                        <div className="skeleton" style={{ height: 12, width: '45%', borderRadius: 6 }} />
                        <div className="skeleton" style={{ height: 28, width: 100, borderRadius: 8 }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Empty state */}
              {!loading && items.length === 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 24px', textAlign: 'center', height: '100%' }}>
                  <div style={{ width: 72, height: 72, borderRadius: 20, background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
                    <ShoppingCart size={30} style={{ color: 'var(--text-4)' }} />
                  </div>
                  <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 8 }}>Your cart is empty</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-3)', marginBottom: 24 }}>Browse the shop and add items you love.</p>
                  <button onClick={() => { onClose(); navigate('/shop'); }}
                    style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '10px 22px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 999, fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}>
                    Browse Shop <ArrowRight size={15} />
                  </button>
                </div>
              )}

              {/* Cart items */}
              {!loading && items.length > 0 && (
                <div style={{ padding: '16px 16px 8px' }}>
                  <AnimatePresence>
                    {items.map(item => {
                      const price     = item.productId.promotion ? item.productId.promotion.finalPrice : item.productId.price;
                      const origPrice = item.productId.price;
                      const hasDeal   = !!item.productId.promotion;

                      return (
                        <motion.div
                          key={item.productId._id}
                          layout
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                          style={{ marginBottom: 12 }}
                        >
                          <div style={{ display: 'flex', gap: 14, padding: '14px', borderRadius: 16, background: 'var(--surface-3)', border: '1px solid var(--border)' }}>
                            {/* Product image */}
                            <Link to={`/products/${item.productId._id}`} onClick={onClose}
                              style={{ width: 72, height: 72, borderRadius: 12, overflow: 'hidden', flexShrink: 0, background: 'var(--surface-2)', display: 'block', textDecoration: 'none' }}>
                              {item.productId.images?.[0]
                                ? <img src={item.productId.images[0]} alt={item.productId.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🛍️</div>
                              }
                            </Link>

                            {/* Info */}
                            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                              {item.productId.brand && (
                                <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                  {item.productId.brand}
                                </span>
                              )}
                              <Link to={`/products/${item.productId._id}`} onClick={onClose}
                                style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-1)', textDecoration: 'none', lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                                onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-1)'}
                              >
                                {item.productId.name}
                              </Link>

                              {/* Price */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                                <span style={{ fontSize: '1rem', fontWeight: 800, color: hasDeal ? 'var(--rose)' : 'var(--text-1)', fontFamily: 'var(--font-display)', letterSpacing: '-0.015em' }}>
                                  {formatPrice(price * item.quantity)}
                                </span>
                                {hasDeal && (
                                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-4)', textDecoration: 'line-through' }}>
                                    {formatPrice(origPrice * item.quantity)}
                                  </span>
                                )}
                              </div>

                              {/* Qty + Remove */}
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
                                {/* Qty stepper */}
                                <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden', background: 'var(--surface)' }}>
                                  <button onClick={() => updateQty(item.productId._id, item.quantity - 1)}
                                    disabled={item.quantity <= 1}
                                    style={{ width: 30, height: 30, border: 'none', background: 'transparent', cursor: item.quantity <= 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: item.quantity <= 1 ? 0.4 : 1, transition: 'background 0.12s' }}
                                    onMouseEnter={e => { if (item.quantity > 1) e.currentTarget.style.background = 'var(--surface-3)'; }}
                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                  >
                                    <Minus size={12} style={{ color: 'var(--text-2)' }} />
                                  </button>
                                  <span style={{ width: 34, textAlign: 'center', fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-1)', borderLeft: '1px solid var(--border)', borderRight: '1px solid var(--border)' }}>
                                    {item.quantity}
                                  </span>
                                  <button onClick={() => updateQty(item.productId._id, item.quantity + 1)}
                                    style={{ width: 30, height: 30, border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.12s' }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                                  >
                                    <Plus size={12} style={{ color: 'var(--text-2)' }} />
                                  </button>
                                </div>

                                {/* Remove */}
                                <button onClick={() => remove(item.productId._id)}
                                  style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '5px 10px', borderRadius: 8, border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-4)', transition: 'all 0.12s' }}
                                  onMouseEnter={e => { e.currentTarget.style.background = '#FEE2E2'; e.currentTarget.style.color = '#DC2626'; }}
                                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-4)'; }}
                                >
                                  <Trash2 size={13} /> Remove
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              )}

              {/* ── AI RECOMMENDATIONS SECTION ── */}
              {!loading && items.length > 0 && recs.length > 0 && (
                <div style={{ margin: '4px 16px 16px', padding: '16px', background: 'var(--accent-light)', borderRadius: 16, border: '1px solid var(--accent-border)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Brain size={14} color="#fff" />
                    </div>
                    <div>
                      <p style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--accent)' }}>You might also like</p>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-3)', marginTop: 1 }}>Based on what's in your cart</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }} className="no-scrollbar">
                    {recs.slice(0, 4).map(p => (
                      <div key={p._id} style={{ flexShrink: 0, width: 140, borderRadius: 12, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)' }}>
                        <div style={{ height: 90, background: 'var(--surface-3)', position: 'relative', overflow: 'hidden' }}>
                          {p.images?.[0]
                            ? <img src={p.images[0]} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>🛍️</div>
                          }
                          {p.promotion && (
                            <span style={{ position: 'absolute', top: 6, left: 6, background: 'var(--rose)', color: '#fff', fontSize: '0.5625rem', fontWeight: 700, padding: '2px 6px', borderRadius: 4 }}>
                              -{p.promotion.discountType === 'percentage' ? `${p.promotion.discountValue}%` : formatPrice(p.promotion.discountValue)}
                            </span>
                          )}
                        </div>
                        <div style={{ padding: '10px 10px 12px' }}>
                          <p style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-1)', lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginBottom: 7 }}>
                            {p.name}
                          </p>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '0.875rem', fontWeight: 800, color: p.promotion ? 'var(--rose)' : 'var(--text-1)', letterSpacing: '-0.01em' }}>
                              {formatPrice(p.promotion ? p.promotion.finalPrice : p.price)}
                            </span>
                            <button onClick={() => addRec(p._id)}
                              style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--accent)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.12s' }}
                              onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
                              onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
                            >
                              <Plus size={12} color="#fff" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── FOOTER / CHECKOUT ── */}
            {!loading && items.length > 0 && (
              <div style={{ flexShrink: 0, borderTop: '1px solid var(--border)', padding: '16px 20px', background: 'var(--surface)' }}>

                {/* Savings row */}
                {savings > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 10, background: '#D1FAE5', marginBottom: 12 }}>
                    <Tag size={14} style={{ color: '#059669', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#059669' }}>
                      You save {formatPrice(savings)} with promotions
                    </span>
                  </div>
                )}

                {/* Order summary */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>Subtotal ({itemCount} items)</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)' }}>
                      {formatPrice(subtotal + savings)}
                    </span>
                  </div>
                  {savings > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>Discount</span>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#059669' }}>
                        -{formatPrice(savings)}
                      </span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>Shipping</span>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#059669' }}>Free</span>
                  </div>
                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 10, display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)' }}>Total</span>
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '-0.025em' }}>
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                </div>

                {/* Checkout CTA */}
                <button onClick={() => { onClose(); navigate('/checkout'); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '14px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 14, fontWeight: 800, fontSize: '1rem', cursor: 'pointer', fontFamily: 'var(--font-display)', letterSpacing: '-0.01em', transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
                >
                  <Lock size={15} /> Secure Checkout
                </button>

                {/* View full cart link */}
                <Link to="/cart" onClick={onClose}
                  style={{ display: 'block', textAlign: 'center', marginTop: 12, fontSize: '0.875rem', color: 'var(--text-3)', textDecoration: 'none', transition: 'color 0.12s' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}
                >
                  View full cart →
                </Link>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      <Toast message={toast} />
    </>
  );
}
