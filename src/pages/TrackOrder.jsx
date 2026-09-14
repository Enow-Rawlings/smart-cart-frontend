import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Package, Truck, CheckCircle2, Clock, XCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1], delay },
});

const STATUS_MAP = {
  pending:   { icon: Clock,         label: 'Order Placed',  color: 'var(--amber)',   step: 0 },
  paid:      { icon: CheckCircle2,  label: 'Confirmed',     color: 'var(--sky)',     step: 1 },
  shipped:   { icon: Truck,         label: 'Shipped',       color: 'var(--accent)',  step: 2 },
  delivered: { icon: CheckCircle2,  label: 'Delivered',     color: 'var(--emerald)', step: 3 },
  cancelled: { icon: XCircle,       label: 'Cancelled',     color: 'var(--rose)',    step: -1 },
};

const STEPS = [
  { label: 'Order Placed', icon: Package },
  { label: 'Confirmed',    icon: CheckCircle2 },
  { label: 'Shipped',      icon: Truck },
  { label: 'Delivered',    icon: CheckCircle2 },
];

/* Demo order returned when a user searches any ID */
const DEMO_ORDER = {
  id: 'SC-2026-DEMO',
  status: 'shipped',
  date: 'January 14, 2026',
  estimated: 'January 17–19, 2026',
  items: [
    { name: 'Pro Wireless Headphones', qty: 1, price: '$89.00' },
    { name: 'Minimalist Desk Lamp',    qty: 2, price: '$90.00' },
  ],
  total: '$179.00',
};

export default function TrackOrder() {
  const [orderId, setOrderId] = useState('');
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!orderId.trim()) return;
    setLoading(true);
    setTimeout(() => { setResult(DEMO_ORDER); setLoading(false); }, 800);
  };

  const s = result ? STATUS_MAP[result.status] : null;
  const currentStep = s?.step ?? 0;

  return (
    <PublicLayout>
      {/* Hero */}
      <section style={{ padding: '100px 0 72px', background: 'var(--surface)', position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 480, height: 240, borderRadius: '50%', background: 'rgba(108,71,255,0.07)', filter: 'blur(80px)', pointerEvents: 'none' }} />
        <div className="page-container" style={{ maxWidth: 640, position: 'relative', zIndex: 1 }}>
          <motion.div {...inView()}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(2rem,4vw,3rem)', letterSpacing: '-0.035em', lineHeight: 1.1, color: 'var(--text-1)', marginBottom: 16 }}>
              Track your order
            </h1>
            <p style={{ fontSize: '1.0625rem', color: 'var(--text-3)', marginBottom: 40, lineHeight: 1.7 }}>
              Enter your order ID to see the current status and estimated delivery.
            </p>
            <form onSubmit={handleSearch}
              style={{ display: 'flex', gap: 10, maxWidth: 480, margin: '0 auto', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
                <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', pointerEvents: 'none' }} />
                <input value={orderId} onChange={e => setOrderId(e.target.value)}
                  placeholder="e.g. SC-2026-XXXXX"
                  className="input-field"
                  style={{ paddingLeft: 44, fontSize: '0.9375rem', borderRadius: 12 }} />
              </div>
              <button type="submit" disabled={loading} className="btn btn-primary"
                style={{ padding: '0 24px', borderRadius: 12, gap: 6, flexShrink: 0 }}>
                {loading ? 'Searching…' : <><Search size={15} /> Track</>}
              </button>
            </form>
            <p style={{ marginTop: 16, fontSize: '0.8125rem', color: 'var(--text-4)' }}>
              You can find your order ID in your confirmation email or{' '}
              <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>
                sign in to view orders
              </Link>.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.section
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            style={{ padding: '80px 0 100px', borderTop: '1px solid var(--border)' }}>
            <div className="page-container" style={{ maxWidth: 800 }}>
              {/* Status header */}
              <div style={{ padding: '32px 36px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
                  <div>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginBottom: 4 }}>Order ID</p>
                    <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.25rem', color: 'var(--text-1)', letterSpacing: '-0.02em' }}>{result.id}</p>
                  </div>
                  <span style={{ padding: '7px 18px', borderRadius: 999, background: `color-mix(in srgb, ${s.color} 15%, transparent)`, color: s.color, fontWeight: 700, fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: 7 }}>
                    <s.icon size={15} /> {s.label}
                  </span>
                </div>

                {/* Timeline */}
                {result.status !== 'cancelled' && (
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 0, position: 'relative', marginBottom: 12 }}>
                    <div style={{ position: 'absolute', top: 16, left: '12%', right: '12%', height: 2, background: 'var(--border)' }} />
                    {STEPS.map((step, i) => {
                      const done   = i <= currentStep;
                      const active = i === currentStep;
                      const Icon   = step.icon;
                      return (
                        <div key={step.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, zIndex: 1, flex: 1 }}>
                          <motion.div
                            initial={{ scale: 0.7 }} animate={{ scale: 1 }}
                            transition={{ delay: i * 0.1, type: 'spring', stiffness: 340, damping: 24 }}
                            style={{ width: 34, height: 34, borderRadius: '50%', background: done ? 'var(--accent)' : 'var(--surface-3)', border: `2px solid ${active ? 'var(--accent)' : done ? 'var(--accent)' : 'var(--border)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: active ? 'var(--shadow-glow)' : 'none' }}>
                            <Icon size={15} color={done ? '#fff' : 'var(--text-4)'} />
                          </motion.div>
                          <span style={{ fontSize: '0.75rem', fontWeight: done ? 600 : 400, color: done ? 'var(--accent)' : 'var(--text-4)', textAlign: 'center', lineHeight: 1.3 }}>
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap', paddingTop: 20, borderTop: '1px solid var(--border)' }}>
                  <div><p style={{ fontSize: '0.75rem', color: 'var(--text-4)', marginBottom: 3 }}>Order Date</p><p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-1)' }}>{result.date}</p></div>
                  {result.status !== 'cancelled' && result.status !== 'delivered' && (
                    <div><p style={{ fontSize: '0.75rem', color: 'var(--text-4)', marginBottom: 3 }}>Estimated Delivery</p><p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-1)' }}>{result.estimated}</p></div>
                  )}
                </div>
              </div>

              {/* Items */}
              <div style={{ padding: '28px 32px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20 }}>
                <p style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)', marginBottom: 18 }}>Order Items</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {result.items.map(item => (
                    <div key={item.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', background: 'var(--surface-3)', borderRadius: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Package size={17} style={{ color: 'var(--accent)' }} />
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-1)' }}>{item.name}</p>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-4)' }}>Qty: {item.qty}</p>
                        </div>
                      </div>
                      <p style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-1)' }}>{item.price}</p>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 18, marginTop: 4, borderTop: '1px solid var(--border)' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-1)' }}>Order Total</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.125rem', color: 'var(--accent)', letterSpacing: '-0.02em' }}>{result.total}</span>
                </div>
              </div>

              <p style={{ marginTop: 24, textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-3)' }}>
                Issue with your order?{' '}
                <Link to="/contact-us" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>Contact our support team</Link>
              </p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {!result && (
        <section style={{ padding: '80px 0 100px', borderTop: '1px solid var(--border)' }}>
          <div className="page-container" style={{ maxWidth: 700, textAlign: 'center' }}>
            <motion.div {...inView()}>
              <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)', marginBottom: 28 }}>
                Have an account? Sign in to see all your orders in one place.
              </p>
              <Link to="/login" className="btn btn-primary"
                style={{ padding: '12px 28px', fontSize: '0.9375rem', borderRadius: 14, gap: 8, textDecoration: 'none' }}>
                Sign in to view orders <ArrowRight size={16} />
              </Link>
            </motion.div>
          </div>
        </section>
      )}
    </PublicLayout>
  );
}
