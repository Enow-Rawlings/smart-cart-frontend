import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Lock, Package, CheckCircle2, ArrowRight, ChevronRight,
  MapPin, Phone, FileText, CreditCard, Truck, ShieldCheck,
  ChevronDown, ChevronUp,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { Toast, useToast } from '../components/ui/Toast';
import { Skeleton } from '../components/ui/Skeleton';
import { getCart } from '../api/cart';
import { checkout } from '../api/orders';
import { useCurrency } from '../context/CurrencyContext';
import { useAuth } from '../context/AuthContext';
import { notify } from '../api/notifications';

/* ─── field component ─── */
function Field({ label, required, children, span = 1 }) {
  return (
    <div style={{ gridColumn: `span ${span}` }}>
      <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 6 }}>
        {label}{required && <span style={{ color: 'var(--rose)', marginLeft: 3 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const INPUT = {
  width: '100%', height: 44, padding: '0 13px',
  border: '1.5px solid var(--border)', borderRadius: 11,
  background: 'var(--surface)', fontSize: '0.9375rem',
  color: 'var(--text-1)', outline: 'none',
  transition: 'border-color 0.15s, box-shadow 0.15s',
  fontFamily: 'inherit',
};

const COUNTRIES = [
  'United States', 'United Kingdom', 'Canada', 'Germany', 'France',
  'Australia', 'Nigeria', 'Ghana', 'Cameroon', 'South Africa', 'Kenya',
  'India', 'Brazil', 'Mexico', 'Japan', 'China', 'Other',
];

export default function Checkout() {
  const { user }        = useAuth();
  const { formatPrice } = useCurrency();
  const { message: toast, show: showToast } = useToast();
  const navigate = useNavigate();

  const [cart,    setCart]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [done,    setDone]    = useState(null);
  const [orderSummaryOpen, setOrderSummaryOpen] = useState(true);

  /* Address form state */
  const [addr, setAddr] = useState({
    fullName:   user?.name || '',
    phone:      '',
    line1:      '',
    line2:      '',
    city:       '',
    state:      '',
    postalCode: '',
    country:    'United States',
  });
  const [notes,      setNotes]      = useState('');
  const [errors,     setErrors]     = useState({});

  useEffect(() => {
    getCart().then(d => setCart(d.cart)).finally(() => setLoading(false));
  }, []);

  /* Pre-fill name from user */
  useEffect(() => {
    if (user?.name) setAddr(a => ({ ...a, fullName: a.fullName || user.name }));
  }, [user]);

  const setField = k => e => setAddr(a => ({ ...a, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!addr.fullName.trim())   e.fullName   = 'Full name is required';
    if (!addr.line1.trim())      e.line1      = 'Address is required';
    if (!addr.city.trim())       e.city       = 'City is required';
    if (!addr.state.trim())      e.state      = 'State / region is required';
    if (!addr.postalCode.trim()) e.postalCode = 'Postal code is required';
    if (!addr.country.trim())    e.country    = 'Country is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePlace = async () => {
    if (!validate()) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }
    setPlacing(true);
    try {
      const data = await checkout({ shippingAddress: addr, orderNotes: notes });
      setDone(data.order);
      notify.orderPlaced(data.order._id);
      setTimeout(() => navigate('/orders', { state: { justPlacedOrderId: data.order._id } }), 2800);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not place order.', 'error');
    } finally { setPlacing(false); }
  };

  const items     = cart?.items || [];
  const getPrice  = i => i.productId.promotion ? i.productId.promotion.finalPrice : i.productId.price;
  const subtotal  = items.reduce((s, i) => s + getPrice(i) * i.quantity, 0);
  const origTotal = items.reduce((s, i) => s + i.productId.price * i.quantity, 0);
  const savings   = origTotal - subtotal;
  const itemCount = items.reduce((s, i) => s + i.quantity, 0);

  /* ── Order placed success screen ── */
  if (done) return (
    <AppShell>
      <div style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.16,1,0.3,1] }}
          style={{ textAlign: 'center', maxWidth: 440 }}>
          <div style={{ width: 80, height: 80, borderRadius: 24, background: '#D1FAE5', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
            <CheckCircle2 size={42} style={{ color: '#059669' }} />
          </div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.875rem', letterSpacing: '-0.03em', color: 'var(--text-1)', marginBottom: 10 }}>
            Order Confirmed!
          </h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-3)', lineHeight: 1.7, marginBottom: 8 }}>
            Your order <strong style={{ color: 'var(--accent)' }}>#{done._id.slice(-8).toUpperCase()}</strong> has been placed successfully.
          </p>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-4)', marginBottom: 28 }}>
            A confirmation email has been sent to <strong>{user?.email}</strong>. Redirecting you to your orders…
          </p>
          <div style={{ width: '100%', height: 4, borderRadius: 99, background: 'var(--surface-3)', overflow: 'hidden' }}>
            <motion.div initial={{ width: '0%' }} animate={{ width: '100%' }}
              transition={{ duration: 2.8, ease: 'linear' }}
              style={{ height: '100%', background: 'var(--accent)', borderRadius: 99 }} />
          </div>
        </motion.div>
      </div>
    </AppShell>
  );

  if (loading) return (
    <AppShell>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '32px 24px' }}>
        <Skeleton style={{ height: 32, width: 180, borderRadius: 10, marginBottom: 28 }} />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 28 }} className="checkout-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} style={{ height: 44, borderRadius: 11 }} />
            ))}
          </div>
          <Skeleton style={{ height: 380, borderRadius: 20 }} />
        </div>
      </div>
    </AppShell>
  );

  return (
    <AppShell>
      <Toast message={toast} />
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>

        {/* Header */}
        <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '20px 0' }}>
          <div style={{ maxWidth: 1000, margin: '0 auto', padding: '0 24px' }}>
            <nav style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              {[['Cart', '/cart'], ['Checkout', null]].map(([label, to], i) => (
                <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {i > 0 && <ChevronRight size={13} style={{ color: 'var(--text-4)' }} />}
                  {to
                    ? <Link to={to} style={{ fontSize: '0.8125rem', color: 'var(--text-4)', textDecoration: 'none' }}>{label}</Link>
                    : <span style={{ fontSize: '0.8125rem', color: 'var(--text-1)', fontWeight: 600 }}>{label}</span>}
                </span>
              ))}
            </nav>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.375rem,3vw,1.75rem)', letterSpacing: '-0.025em', color: 'var(--text-1)' }}>
              Checkout
            </h1>
          </div>
        </div>

        <div style={{ maxWidth: 1000, margin: '0 auto', padding: '28px 24px 60px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 340px', gap: 24, alignItems: 'flex-start' }}
            className="checkout-grid">
            <style>{`@media(max-width:780px){.checkout-grid{grid-template-columns:1fr!important}}`}</style>

            {/* ══ LEFT ── FORM ══ */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              {/* Shipping address */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, overflow: 'hidden' }}>
                <div style={{ padding: '16px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MapPin size={16} style={{ color: 'var(--accent)' }} />
                  </div>
                  <h2 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Shipping Address</h2>
                </div>
                <div style={{ padding: '20px 22px' }}>
                  <style>{`@media(max-width:780px){.checkout-grid{grid-template-columns:1fr!important}.checkout-form-grid{grid-template-columns:1fr!important}}`}</style>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }} className="checkout-form-grid">

                    <Field label="Full Name" required span={2}>
                      <input value={addr.fullName} onChange={setField('fullName')} placeholder="Jane Doe"
                        style={{ ...INPUT, borderColor: errors.fullName ? 'var(--rose)' : 'var(--border)' }}
                        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                        onBlur={e => e.target.style.borderColor = errors.fullName ? 'var(--rose)' : 'var(--border)'} />
                      {errors.fullName && <p style={{ color: 'var(--rose)', fontSize: '0.75rem', marginTop: 4 }}>{errors.fullName}</p>}
                    </Field>

                    <Field label="Phone Number">
                      <div style={{ position: 'relative' }}>
                        <Phone size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', pointerEvents: 'none' }} />
                        <input value={addr.phone} onChange={setField('phone')} placeholder="+1 555 000 0000" type="tel"
                          style={{ ...INPUT, paddingLeft: 36 }}
                          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                          onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                      </div>
                    </Field>

                    <Field label="Country" required>
                      <select value={addr.country} onChange={setField('country')}
                        style={{ ...INPUT, cursor: 'pointer', appearance: 'none', borderColor: errors.country ? 'var(--rose)' : 'var(--border)' }}
                        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                        onBlur={e => e.target.style.borderColor = errors.country ? 'var(--rose)' : 'var(--border)'}>
                        {COUNTRIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                      {errors.country && <p style={{ color: 'var(--rose)', fontSize: '0.75rem', marginTop: 4 }}>{errors.country}</p>}
                    </Field>

                    <Field label="Street Address" required span={2}>
                      <input value={addr.line1} onChange={setField('line1')} placeholder="123 Main St"
                        style={{ ...INPUT, borderColor: errors.line1 ? 'var(--rose)' : 'var(--border)' }}
                        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                        onBlur={e => e.target.style.borderColor = errors.line1 ? 'var(--rose)' : 'var(--border)'} />
                      {errors.line1 && <p style={{ color: 'var(--rose)', fontSize: '0.75rem', marginTop: 4 }}>{errors.line1}</p>}
                    </Field>

                    <Field label="Apartment / Suite / Unit" span={2}>
                      <input value={addr.line2} onChange={setField('line2')} placeholder="Apt 4B (optional)"
                        style={INPUT}
                        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                        onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                    </Field>

                    <Field label="City" required>
                      <input value={addr.city} onChange={setField('city')} placeholder="New York"
                        style={{ ...INPUT, borderColor: errors.city ? 'var(--rose)' : 'var(--border)' }}
                        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                        onBlur={e => e.target.style.borderColor = errors.city ? 'var(--rose)' : 'var(--border)'} />
                      {errors.city && <p style={{ color: 'var(--rose)', fontSize: '0.75rem', marginTop: 4 }}>{errors.city}</p>}
                    </Field>

                    <Field label="State / Region" required>
                      <input value={addr.state} onChange={setField('state')} placeholder="NY"
                        style={{ ...INPUT, borderColor: errors.state ? 'var(--rose)' : 'var(--border)' }}
                        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                        onBlur={e => e.target.style.borderColor = errors.state ? 'var(--rose)' : 'var(--border)'} />
                      {errors.state && <p style={{ color: 'var(--rose)', fontSize: '0.75rem', marginTop: 4 }}>{errors.state}</p>}
                    </Field>

                    <Field label="Postal Code" required>
                      <input value={addr.postalCode} onChange={setField('postalCode')} placeholder="10001"
                        style={{ ...INPUT, borderColor: errors.postalCode ? 'var(--rose)' : 'var(--border)' }}
                        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                        onBlur={e => e.target.style.borderColor = errors.postalCode ? 'var(--rose)' : 'var(--border)'} />
                      {errors.postalCode && <p style={{ color: 'var(--rose)', fontSize: '0.75rem', marginTop: 4 }}>{errors.postalCode}</p>}
                    </Field>

                  </div>
                </div>
              </div>

              {/* Order notes */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, overflow: 'hidden' }}>
                <div style={{ padding: '16px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FileText size={16} style={{ color: 'var(--text-3)' }} />
                  </div>
                  <h2 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Order Notes <span style={{ fontSize: '0.8125rem', fontWeight: 400, color: 'var(--text-4)' }}>(optional)</span></h2>
                </div>
                <div style={{ padding: '18px 22px' }}>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3}
                    placeholder="Special delivery instructions, gift message, or anything else we should know…"
                    style={{ width: '100%', padding: '12px 14px', border: '1.5px solid var(--border)', borderRadius: 12, background: 'var(--surface-3)', fontSize: '0.9rem', color: 'var(--text-1)', outline: 'none', resize: 'vertical', minHeight: 80, lineHeight: 1.65, fontFamily: 'inherit', transition: 'border-color 0.15s' }}
                    onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                </div>
              </div>

              {/* Payment notice */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px 18px', borderRadius: 14, background: 'var(--accent-light)', border: '1px solid var(--accent-border)' }}>
                <CreditCard size={18} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 1 }} />
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--accent)', marginBottom: 3 }}>Demo Checkout</p>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', lineHeight: 1.65 }}>
                    This is a demonstration platform — no real payment is processed. Clicking "Place Order" will confirm your order immediately and send a confirmation email.
                  </p>
                </div>
              </div>
            </div>

            {/* ══ RIGHT ── ORDER SUMMARY ══ */}
            <div style={{ position: 'sticky', top: 82 }}>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, overflow: 'hidden', boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>

                {/* Collapsible items header */}
                <button onClick={() => setOrderSummaryOpen(v => !v)}
                  style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', border: 'none', borderBottom: orderSummaryOpen ? '1px solid var(--border)' : 'none', background: 'transparent', cursor: 'pointer' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Package size={16} style={{ color: 'var(--accent)' }} />
                    <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>
                      Order Summary
                    </span>
                    <span style={{ padding: '2px 9px', borderRadius: 99, background: 'var(--accent-light)', color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 700 }}>
                      {itemCount} item{itemCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                  {orderSummaryOpen ? <ChevronUp size={16} style={{ color: 'var(--text-4)' }} /> : <ChevronDown size={16} style={{ color: 'var(--text-4)' }} />}
                </button>

                {/* Items */}
                <AnimatePresence initial={false}>
                  {orderSummaryOpen && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}
                      transition={{ duration: 0.22, ease: [0.16,1,0.3,1] }}
                      style={{ overflow: 'hidden', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ padding: '12px 16px', maxHeight: 240, overflowY: 'auto' }}>
                        {items.map(item => {
                          const price = getPrice(item);
                          return (
                            <div key={item.productId._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 4px' }}>
                              <div style={{ width: 46, height: 46, borderRadius: 10, overflow: 'hidden', flexShrink: 0, background: 'var(--surface-3)', position: 'relative' }}>
                                {item.productId.images?.[0]
                                  ? <img src={item.productId.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                  : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem' }}>🛍️</div>
                                }
                                <span style={{ position: 'absolute', top: -4, right: -4, width: 18, height: 18, borderRadius: '50%', background: 'var(--text-2)', color: '#fff', fontSize: '0.625rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  {item.quantity}
                                </span>
                              </div>
                              <p style={{ flex: 1, fontSize: '0.8125rem', color: 'var(--text-1)', fontWeight: 500, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                {item.productId.name}
                              </p>
                              <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-1)', flexShrink: 0 }}>
                                {formatPrice(price * item.quantity)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Price breakdown */}
                <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-2)' }}>
                    <span>Subtotal</span>
                    <span style={{ fontWeight: 500, color: savings > 0 ? 'var(--text-4)' : 'var(--text-1)', textDecoration: savings > 0 ? 'line-through' : 'none' }}>
                      {formatPrice(origTotal)}
                    </span>
                  </div>
                  {savings > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', padding: '8px 12px', borderRadius: 10, background: '#D1FAE5' }}>
                      <span style={{ fontWeight: 600, color: '#059669' }}>Discount applied</span>
                      <span style={{ fontWeight: 700, color: '#059669' }}>-{formatPrice(savings)}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-2)' }}>
                    <span>Shipping</span>
                    <span style={{ fontWeight: 600, color: '#059669' }}>Free</span>
                  </div>
                  <div style={{ borderTop: '1px dashed var(--border)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                    <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)' }}>Total</span>
                    <motion.span key={subtotal} initial={{ scale: 1.08, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }}
                      style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '1.5rem', letterSpacing: '-0.03em', color: 'var(--accent)', lineHeight: 1 }}>
                      {formatPrice(subtotal)}
                    </motion.span>
                  </div>
                </div>

                {/* CTA */}
                <div style={{ padding: '0 20px 20px' }}>
                  <button onClick={handlePlace} disabled={placing || items.length === 0}
                    style={{ width: '100%', height: 50, background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 14, fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem', letterSpacing: '-0.01em', cursor: placing || items.length === 0 ? 'not-allowed' : 'pointer', opacity: items.length === 0 ? 0.5 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'background 0.15s' }}
                    onMouseEnter={e => { if (!placing && items.length > 0) e.currentTarget.style.background = 'var(--accent-hover)'; }}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}>
                    {placing
                      ? <><svg className="animate-spin" width={18} height={18} fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"/></svg>Placing Order…</>
                      : <><Lock size={16} /> Place Order</>
                    }
                  </button>
                  <p style={{ textAlign: 'center', marginTop: 10, fontSize: '0.75rem', color: 'var(--text-4)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                    <ShieldCheck size={12} /> SSL encrypted · 100% secure
                  </p>
                </div>

                {/* Shipping note */}
                <div style={{ padding: '12px 20px', borderTop: '1px solid var(--border)', background: 'var(--surface-3)', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Truck size={16} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', lineHeight: 1.5 }}>
                    Free standard delivery · 2–7 business days
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
