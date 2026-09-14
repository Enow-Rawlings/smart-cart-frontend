import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, ChevronUp, HelpCircle, ShoppingCart, Package, CreditCard, Sparkles, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1], delay },
});

const CATEGORIES = [
  { icon: User,         title: 'Account & Profile',     count: 8,  color: 'var(--accent)' },
  { icon: Sparkles,     title: 'AI Recommendations',    count: 6,  color: '#C084FC' },
  { icon: ShoppingCart, title: 'Orders & Checkout',     count: 10, color: 'var(--emerald)' },
  { icon: Package,      title: 'Delivery & Returns',    count: 7,  color: 'var(--amber)' },
  { icon: CreditCard,   title: 'Payments & Currency',   count: 5,  color: 'var(--sky)' },
  { icon: HelpCircle,   title: 'General',               count: 9,  color: 'var(--rose)' },
];

const FAQS = [
  {
    q: 'How does SmartCart personalise my recommendations?',
    a: 'SmartCart tracks every product you view, search for, add to cart, or purchase — then runs a hybrid scoring algorithm that blends tag similarity with your past behaviour and a global popularity signal. The result is a ranked feed tailored specifically to you, updated in real time.',
  },
  {
    q: 'What is "Cold Start" mode?',
    a: 'When you\'re new and have fewer than 3 product interactions, the engine falls back to your selected preferences (categories and brands you chose during onboarding) combined with popularity scores. As you browse and buy, the engine transitions seamlessly to fully personalised mode.',
  },
  {
    q: 'How do I change the currency shown on prices?',
    a: 'Click the currency selector in the top navigation bar. We support USD, GBP, EUR, XAF, NGN, and CAD. Exchange rates are refreshed every 12 hours from a live API.',
  },
  {
    q: 'Can I track my order?',
    a: 'Yes — navigate to Orders in the navigation or visit the Track Order page and enter your order ID. You\'ll see the full order timeline from placement through to delivery.',
  },
  {
    q: 'How do promotions and discounts work?',
    a: 'Promotions are applied automatically — you never need a coupon code. Our discount engine evaluates all active deals at checkout and applies the best one for each item. Savings are clearly broken out in your order summary.',
  },
  {
    q: 'How do I update my category preferences?',
    a: 'Go to your account settings or revisit the onboarding flow at /onboarding. Updating your preferences immediately adjusts what the recommendation engine considers when ranking products.',
  },
  {
    q: 'Is my payment information secure?',
    a: 'All connections are SSL-encrypted. SmartCart uses JWT-based authentication with bcrypt-hashed passwords. Payment data is handled by our checkout processor and is never stored on our servers.',
  },
  {
    q: 'How do I contact support?',
    a: 'Use the Contact Us page or the Support section inside your account dashboard. We aim to respond within 24 hours.',
  },
];

function FAQItem({ q, a, i }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div {...inView(i * 0.04)}
      style={{ borderRadius: 14, overflow: 'hidden', border: `1px solid ${open ? 'var(--accent-border)' : 'var(--border)'}`, background: open ? 'var(--accent-light)' : 'var(--surface)', transition: 'border-color 0.2s, background 0.2s' }}>
      <button onClick={() => setOpen(v => !v)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '20px 24px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
        <span style={{ fontWeight: 600, fontSize: '0.9375rem', color: open ? 'var(--accent)' : 'var(--text-1)', lineHeight: 1.45, flex: 1 }}>{q}</span>
        {open ? <ChevronUp size={18} style={{ color: 'var(--accent)', flexShrink: 0 }} /> : <ChevronDown size={18} style={{ color: 'var(--text-4)', flexShrink: 0 }} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16,1,0.3,1] }} style={{ overflow: 'hidden' }}>
            <p style={{ padding: '0 24px 20px', fontSize: '0.9375rem', color: 'var(--text-2)', lineHeight: 1.75 }}>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function HelpCenter() {
  const [query, setQuery] = useState('');
  const filtered = FAQS.filter(f =>
    !query || f.q.toLowerCase().includes(query.toLowerCase()) || f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <PublicLayout>
      {/* Hero */}
      <section style={{ padding: '100px 0 72px', background: 'var(--surface)', position: 'relative', overflow: 'hidden', textAlign: 'center' }}>
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 560, height: 280, borderRadius: '50%', background: 'rgba(108,71,255,0.07)', filter: 'blur(90px)', pointerEvents: 'none' }} />
        <div className="page-container" style={{ maxWidth: 720, position: 'relative', zIndex: 1 }}>
          <motion.div {...inView()}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(2rem,4vw,3rem)', letterSpacing: '-0.035em', lineHeight: 1.1, color: 'var(--text-1)', marginBottom: 20 }}>
              How can we help?
            </h1>
            <p style={{ fontSize: '1.0625rem', color: 'var(--text-3)', marginBottom: 36, lineHeight: 1.7 }}>
              Find answers fast — search our knowledge base or browse by category.
            </p>
            <div style={{ position: 'relative', maxWidth: 520, margin: '0 auto' }}>
              <Search size={18} style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', pointerEvents: 'none' }} />
              <input value={query} onChange={e => setQuery(e.target.value)}
                placeholder="Search for answers…"
                className="input-field"
                style={{ paddingLeft: 48, paddingRight: 20, fontSize: '1rem', borderRadius: 14 }} />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section style={{ padding: '80px 0', borderTop: '1px solid var(--border)' }}>
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <motion.div {...inView()} style={{ marginBottom: 40 }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 14 }}>Browse by topic</p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.5rem,3vw,2rem)', letterSpacing: '-0.025em', color: 'var(--text-1)' }}>Help categories</h2>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
            {CATEGORIES.map(({ icon: Icon, title, count, color }, i) => (
              <motion.div key={title} {...inView(i * 0.05)}
                style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '24px 20px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, cursor: 'pointer', transition: 'border-color 0.2s, box-shadow 0.2s, transform 0.2s' }}
                whileHover={{ y: -3, boxShadow: 'var(--shadow-lg)', borderColor: `color-mix(in srgb, ${color} 30%, var(--border))` }}>
                <div style={{ width: 40, height: 40, borderRadius: 11, background: `color-mix(in srgb, ${color} 14%, transparent)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon size={19} style={{ color }} />
                </div>
                <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-1)', lineHeight: 1.35 }}>{title}</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-4)' }}>{count} articles</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ padding: '80px 0 100px', borderTop: '1px solid var(--border)' }}>
        <div className="page-container" style={{ maxWidth: 760 }}>
          <motion.div {...inView()} style={{ marginBottom: 40 }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 14 }}>FAQ</p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.5rem,3vw,2rem)', letterSpacing: '-0.025em', color: 'var(--text-1)' }}>
              Frequently asked questions
            </h2>
          </motion.div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.length > 0 ? filtered.map((f, i) => <FAQItem key={f.q} {...f} i={i} />)
              : <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)', padding: '24px 0' }}>
                  No results for "<strong>{query}</strong>". Try a different search term.
                </p>}
          </div>
          <motion.div {...inView(0.2)} style={{ marginTop: 48, padding: '32px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, textAlign: 'center' }}>
            <p style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-1)', marginBottom: 8 }}>Still need help?</p>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-3)', marginBottom: 20 }}>Our support team responds within 24 hours.</p>
            <Link to="/contact-us" className="btn btn-primary"
              style={{ padding: '10px 24px', fontSize: '0.9rem', borderRadius: 999, textDecoration: 'none' }}>
              Contact Support
            </Link>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
}
