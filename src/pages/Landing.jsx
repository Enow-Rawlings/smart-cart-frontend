import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight, Sparkles, Brain, Zap, TrendingUp, Star,
  ShieldCheck, Globe, BarChart3, ChevronRight,
  Package, Tag, Clock, Quote, Play,
  ShoppingCart, Search, CheckCircle2, Menu, X,
} from 'lucide-react';
import { getCategories } from '../api/categories';
import { getActivePromotions } from '../api/promotions';
import { getPublicStats, getBrands } from '../api/products';
import { getFeatured } from '../api/featured';
import { useSettings } from '../context/SettingsContext';
import { useCurrency } from '../context/CurrencyContext';
import { getCategoryIcon } from '../utils/categoryIcons';
import ThemeToggle from '../components/ui/ThemeToggle';
import { useTheme } from '../context/ThemeContext';


const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 32 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1], delay },
});

const inViewLeft = (delay = 0) => ({
  initial: { opacity: 0, x: -28 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1], delay },
});

const inViewRight = (delay = 0) => ({
  initial: { opacity: 0, x: 28 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1], delay },
});

/* ─────────────────────────────────────────
   COUNTDOWN
───────────────────────────────────────── */
function useCountdown(endDate) {
  const [t, setT] = useState('');
  useEffect(() => {
    if (!endDate) return;
    const tick = () => {
      const diff = new Date(endDate) - Date.now();
      if (diff <= 0) { setT(''); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setT(`${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endDate]);
  return t;
}

/* ─────────────────────────────────────────
   STATIC DATA
───────────────────────────────────────── */
const HOW_IT_WORKS = [
  {
    n: '01', icon: Search,
    title: 'You Browse & Interact',
    desc: 'Every view, search, cart addition, and purchase is captured as a behavioural signal, building an accurate picture of your tastes.',
  },
  {
    n: '02', icon: Brain,
    title: 'The Engine Learns',
    desc: 'A hybrid scoring algorithm blends Jaccard tag similarity, purchase-behaviour weights, and popularity scores into a real-time taste profile.',
  },
  {
    n: '03', icon: Sparkles,
    title: 'You Get Matched',
    desc: 'Personalised picks arrive ranked by a confidence score — so you can see exactly how well each product fits you.',
  },
];

const FEATURES = [
  { icon: Brain,      title: 'Hybrid AI Engine',      desc: 'Cold-start fallback + live behavioural learning — personalised from your very first interaction.',  color: 'var(--accent)' },
  { icon: Zap,        title: 'Real-Time Promotions',  desc: 'Live discount engine evaluates every active promotion and applies the best one automatically at checkout.', color: 'var(--amber)' },
  { icon: BarChart3,  title: 'Personal Insights',     desc: 'Category affinity bars, spending heatmaps, and a radar taste chart — all driven by your real order history.', color: 'var(--emerald)' },
  { icon: Globe,      title: 'Multi-Currency',         desc: 'Shop natively in USD, GBP, EUR, XAF, NGN, or CAD — exchange rates refreshed every 12 hours.',     color: 'var(--sky)' },
  { icon: ShieldCheck,title: 'Secure by Design',       desc: 'JWT auth, bcrypt hashing, role-based access control, and token-expiry email reset flows baked in.', color: '#C084FC' },
  { icon: TrendingUp, title: 'Trend Detection',        desc: 'Popularity scores rise with every view, cart-add, and purchase — surfacing rising products first.',   color: '#FB923C' },
];

const TESTIMONIALS = [
  { name: 'Amara O.',  role: 'Fashion Blogger',  text: 'The recommendations are scarily accurate. It knew I wanted sustainable brands before I even searched for them.', rating: 5 },
  { name: 'James K.',  role: 'Tech Enthusiast',  text: 'After just three purchases the feed completely transformed. It genuinely adapts — nothing like standard filtering.', rating: 5 },
  { name: 'Priya S.',  role: 'Home Decorator',   text: 'Found every piece for my living room refresh in one session. The category affinity chart is an unexpectedly great touch.', rating: 5 },
];

const AI_DEMO = [
  { emoji: '🎧', name: 'Pro Wireless Headphones', cat: 'Electronics',  price: '$89',  score: 97 },
  { emoji: '💡', name: 'Minimalist Desk Lamp',    cat: 'Home & Living', price: '$45',  score: 92 },
  { emoji: '👟', name: 'Running Shoes X2',         cat: 'Sports',        price: '$120', score: 88 },
  { emoji: '✨', name: 'Organic Face Serum',        cat: 'Beauty',        price: '$34',  score: 84 },
];

/* ─────────────────────────────────────────
   LAYOUT PRIMITIVES
───────────────────────────────────────── */
const Section = ({ id, children, className = '', style = {} }) => (
  <section id={id} className={className}
    style={{ padding: '120px 0', ...style }}>
    {children}
  </section>
);

const Container = ({ children, className = '', narrow = false }) => (
  <div className={`page-container ${className}`} style={{ maxWidth: narrow ? 820 : 1200 }}>
    {children}
  </div>
);

const Eyebrow = ({ children }) => (
  <p className="label-sm" style={{ marginBottom: 14, color: 'var(--accent)' }}>{children}</p>
);

/* ─────────────────────────────────────────
   LANDING NAV (with mobile hamburger)
───────────────────────────────────────── */
function LandingNav({ siteName, categories, go }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const NAV_LINKS = [
    { label: 'Features', href: '#features' },
    { label: 'How it works', href: '#how' },
    { label: 'Testimonials', href: '#testimonials' },
  ];

  const scrollTo = (href) => {
    setOpen(false);
    const el = document.querySelector(href);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header style={{ position: 'sticky', top: 0, zIndex: 50, background: 'var(--surface)', borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}>
      <div className="page-container" style={{ maxWidth: 1200 }}>
        <div style={{ display: 'flex', alignItems: 'center', height: 64, gap: 8 }}>

          {/* Brand */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,var(--accent),#9333EA)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Sparkles size={15} color="#fff" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.0625rem', letterSpacing: '-0.025em', color: 'var(--text-1)' }}>
              {siteName}
            </span>
          </Link>

          {/* Desktop nav links */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 24, flex: 1 }} className="lnd-desktop-nav">
            {NAV_LINKS.map(l => (
              <button key={l.label} onClick={() => scrollTo(l.href)}
                style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: 'transparent', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-2)', cursor: 'pointer', fontFamily: 'inherit', transition: 'color 0.12s, background 0.12s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--text-1)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-2)'; }}>
                {l.label}
              </button>
            ))}
            {categories.slice(0, 4).map(c => (
              <button key={c._id} onClick={go}
                style={{ padding: '6px 12px', borderRadius: 8, border: 'none', background: 'transparent', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-2)', cursor: 'pointer', fontFamily: 'inherit', textTransform: 'capitalize', transition: 'color 0.12s, background 0.12s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--text-1)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-2)'; }}>
                {c.name}
              </button>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 10 }} className="lnd-desktop-cta">
            <ThemeToggle />
            <Link to="/login" style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', textDecoration: 'none', padding: '7px 14px', borderRadius: 8, transition: 'color 0.12s' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-2)'}>
              Log in
            </Link>
            <button onClick={go} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 999, background: 'var(--accent)', color: '#fff', border: 'none', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 12px rgba(108,71,255,0.3)' }}>
              Get started <ArrowRight size={13} />
            </button>
          </div>

          {/* Mobile right: theme + hamburger */}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }} className="lnd-mobile-actions">
            <ThemeToggle />
            <button onClick={() => setOpen(v => !v)}
              style={{ width: 38, height: 38, borderRadius: 10, border: '1.5px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-2)' }}>
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', zIndex: 48, backdropFilter: 'blur(4px)' }} />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: 280, background: 'var(--surface)', borderLeft: '1px solid var(--border)', zIndex: 49, display: 'flex', flexDirection: 'column', boxShadow: '-8px 0 40px rgba(0,0,0,0.12)' }}>
              {/* Drawer header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem', color: 'var(--text-1)' }}>{siteName}</span>
                <button onClick={() => setOpen(false)} style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid var(--border)', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={15} style={{ color: 'var(--text-3)' }} />
                </button>
              </div>

              {/* Links */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '12px 10px' }}>
                {NAV_LINKS.map(l => (
                  <button key={l.label} onClick={() => scrollTo(l.href)}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '12px 14px', borderRadius: 11, border: 'none', background: 'transparent', fontSize: '0.9375rem', fontWeight: 500, color: 'var(--text-1)', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left', marginBottom: 2 }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    {l.label}
                  </button>
                ))}
                <div style={{ height: 1, background: 'var(--border)', margin: '10px 0' }} />
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-4)', padding: '4px 14px 8px', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Shop Categories</p>
                {categories.slice(0, 6).map(c => (
                  <button key={c._id} onClick={() => { setOpen(false); go(); }}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '11px 14px', borderRadius: 11, border: 'none', background: 'transparent', fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-2)', cursor: 'pointer', fontFamily: 'inherit', textTransform: 'capitalize', textAlign: 'left', marginBottom: 2 }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    {c.name}
                  </button>
                ))}
              </div>

              {/* Footer CTA */}
              <div style={{ padding: '16px 16px', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: 10 }}>
                <Link to="/login" onClick={() => setOpen(false)}
                  style={{ display: 'block', textAlign: 'center', padding: '11px', borderRadius: 12, border: '1.5px solid var(--border)', fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-1)', textDecoration: 'none' }}>
                  Log in
                </Link>
                <button onClick={() => { setOpen(false); go(); }}
                  style={{ padding: '12px', borderRadius: 12, background: 'var(--accent)', color: '#fff', border: 'none', fontWeight: 700, fontSize: '0.9375rem', cursor: 'pointer', fontFamily: 'inherit' }}>
                  Get started free →
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <style>{`
        .lnd-desktop-nav   { display: flex; }
        .lnd-desktop-cta   { display: flex; }
        .lnd-mobile-actions{ display: none !important; }
        @media (max-width: 767px) {
          .lnd-desktop-nav  { display: none !important; }
          .lnd-desktop-cta  { display: none !important; }
          .lnd-mobile-actions{ display: flex !important; }
        }
      `}</style>
    </header>
  );
}

/* ─────────────────────────────────────────
   LANDING PAGE
───────────────────────────────────────── */
export default function Landing() {
  const navigate   = useNavigate();
  const { settings } = useSettings();
  const { formatPrice } = useCurrency();
  const { isDark } = useTheme();

  const [categories, setCategories] = useState([]);
  const [trending,   setTrending]   = useState([]);
  const [promos,     setPromos]     = useState([]);
  const [brands,     setBrands]     = useState([]);
  const [stats,      setStats]      = useState(null);
  const [aiIdx,      setAiIdx]      = useState(0);

  useEffect(() => {
    getCategories().then(d => setCategories(d.categories));
    getFeatured().then(d => setTrending(d.trendingProducts || []));
    getActivePromotions().then(d => setPromos(d.promotions));
    getBrands().then(d => setBrands(d.brands.slice(0, 16)));
    getPublicStats().then(setStats);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setAiIdx(i => (i + 1) % AI_DEMO.length), 2200);
    return () => clearInterval(id);
  }, []);

  const featuredPromo = promos.length
    ? [...promos].sort((a, b) => new Date(a.endDate) - new Date(b.endDate))[0]
    : null;
  const countdown = useCountdown(featuredPromo?.endDate);
  const go = () => navigate('/signup');

  const siteName = settings.siteName || 'SmartCart';

  return (
    <div style={{ background: 'var(--bg)', color: 'var(--text-1)' }}>
      {/* ── Global responsive overrides for Landing ── */}
      <style>{`
        @media (max-width: 860px) {
          .lnd-hero-grid       { grid-template-columns: 1fr !important; }
          .lnd-stats-grid      { grid-template-columns: repeat(2, 1fr) !important; }
          .lnd-howitworks-grid { grid-template-columns: 1fr !important; }
          .lnd-features-grid   { grid-template-columns: 1fr !important; }
          .lnd-deal-banner     { flex-direction: column !important; padding: 36px 28px !important; gap: 24px !important; }
          .lnd-deal-right      { text-align: left !important; }
          .lnd-cat-grid        { grid-template-columns: repeat(2, 1fr) !important; grid-template-rows: unset !important; }
          .lnd-cat-first       { grid-column: unset !important; grid-row: unset !important; height: 180px !important; }
          .lnd-trending-grid   { grid-template-columns: 1fr !important; }
          .lnd-testimonials    { grid-template-columns: 1fr !important; }
          .lnd-footer-grid     { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 480px) {
          .lnd-stats-grid      { grid-template-columns: repeat(2, 1fr) !important; }
          .lnd-footer-grid     { grid-template-columns: 1fr !important; }
        }
      `}</style>

      {/* ═══════════════════════════════════════════
          NAV
      ═══════════════════════════════════════════ */}
      <LandingNav siteName={siteName} categories={categories} go={go} />

      {/* ═══════════════════════════════════════════
          § 1  HERO
      ═══════════════════════════════════════════ */}
      <section style={{ padding: '100px 0 80px', position: 'relative', overflow: 'hidden' }}>
        {/* Background gradients */}
        <div style={{ position: 'absolute', top: '-20%', right: '-8%', width: 640, height: 640, borderRadius: '50%', background: isDark ? 'rgba(108,71,255,0.18)' : 'rgba(108,71,255,0.09)', filter: 'blur(120px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: 480, height: 480, borderRadius: '50%', background: isDark ? 'rgba(245,158,11,0.12)' : 'rgba(245,158,11,0.07)', filter: 'blur(100px)', pointerEvents: 'none' }} />

        <Container>
          <div className="lnd-hero-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>

            {/* LEFT — copy */}
            <div>
              <motion.div {...inView(0)}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', borderRadius: 999, background: 'var(--accent-light)', color: 'var(--accent)', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.04em', textTransform: 'uppercase', border: '1px solid var(--accent-border)', marginBottom: 28 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse-glow 2.5s ease-in-out infinite' }} />
                  AI-Powered E-Commerce
                </span>
              </motion.div>

              <motion.h1 {...inView(0.05)} className="display-2xl" style={{ marginBottom: 24, lineHeight: 1.04 }}>
                The shop that{' '}
                <span className="gradient-text">learns</span>
                <br />what you love.
              </motion.h1>

              <motion.p {...inView(0.1)} className="body-lg" style={{ maxWidth: 460, marginBottom: 40, lineHeight: 1.75 }}>
                SmartCart's recommendation engine builds a real-time taste profile
                from every interaction — delivering products matched to{' '}
                <em>you</em>, not the crowd.
              </motion.p>

              <motion.div {...inView(0.15)} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 56 }}>
                <button onClick={go} className="btn btn-primary btn-lg" style={{ borderRadius: 14, gap: 10 }}>
                  Start Shopping Free <ArrowRight size={17} />
                </button>
                <button onClick={go} className="btn btn-outline btn-lg" style={{ borderRadius: 14, gap: 10 }}>
                  <Play size={15} /> Watch demo
                </button>
              </motion.div>

              {stats && (
                <motion.div {...inView(0.2)} style={{ display: 'flex', gap: 40, paddingTop: 36, borderTop: '1px solid var(--border)' }}>
                  {[
                    { v: `${stats.totalProducts}+`, l: 'Products listed' },
                    { v: stats.totalCategories,     l: 'Categories' },
                    { v: `${stats.totalBrands}+`,   l: 'Brands' },
                  ].map(({ v, l }) => (
                    <div key={l}>
                      <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem', letterSpacing: '-0.03em', color: 'var(--text-1)', lineHeight: 1 }}>{v}</p>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginTop: 4 }}>{l}</p>
                    </div>
                  ))}
                </motion.div>
              )}
            </div>

            {/* RIGHT — live AI demo card */}
            <motion.div {...inViewRight(0.1)} style={{ position: 'relative' }}>
              {/* Outer glow wrapper */}
              <div style={{ padding: 1.5, borderRadius: 24, background: 'linear-gradient(135deg,var(--accent),#9333EA,var(--amber))', boxShadow: '0 24px 64px var(--accent-glow)' }}>
                <div style={{ borderRadius: 22, padding: '24px', background: isDark ? '#0D0C14' : '#ffffff' }}>
                  {/* Card header */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg,var(--accent),#9333EA)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Brain size={15} color="#fff" />
                      </div>
                      <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>
                        AI Picks for You
                      </span>
                    </div>
                    <span className="badge badge-ai" style={{ fontSize: '0.6875rem' }}>
                      <Sparkles size={10} /> Live Engine
                    </span>
                  </div>

                  {/* Product rows */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {AI_DEMO.map((p, i) => (
                      <motion.button key={p.name}
                        onClick={go}
                        animate={{ opacity: i === aiIdx ? 1 : 0.42, scale: i === aiIdx ? 1.015 : 1 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
                          borderRadius: 12, cursor: 'pointer', border: 'none', textAlign: 'left',
                          background: i === aiIdx ? 'var(--accent-light)' : 'var(--surface-3)',
                          outline: i === aiIdx ? '1.5px solid var(--accent-border)' : 'none',
                          transition: 'background 0.3s, outline 0.3s',
                        }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', flexShrink: 0 }}>
                          {p.emoji}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-1)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: 2 }}>{p.name}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{p.cat}</p>
                        </div>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: i === aiIdx ? 'var(--accent)' : 'var(--text-1)', marginBottom: 4 }}>{p.price}</p>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 5, justifyContent: 'flex-end' }}>
                            <div style={{ width: 52, height: 4, borderRadius: 99, background: 'var(--border)', overflow: 'hidden' }}>
                              <motion.div animate={{ width: `${p.score}%` }} transition={{ duration: 0.5 }}
                                style={{ height: '100%', borderRadius: 99, background: i === aiIdx ? 'var(--accent)' : 'var(--text-4)' }} />
                            </div>
                            <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: i === aiIdx ? 'var(--accent)' : 'var(--text-4)' }}>
                              {p.score}%
                            </span>
                          </div>
                        </div>
                      </motion.button>
                    ))}
                  </div>

                  {/* Card footer */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-4)' }}>Updates in real-time as you browse</p>
                    <button onClick={go} className="btn btn-primary" style={{ padding: '7px 14px', fontSize: '0.8125rem', borderRadius: 99, gap: 6 }}>
                      Try it <ArrowRight size={12} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Floating badges */}
              <motion.div animate={{ y: [0, -7, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                style={{ position: 'absolute', top: -18, left: -20, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '9px 14px', display: 'flex', alignItems: 'center', gap: 8, boxShadow: 'var(--shadow-xl)' }}>
                <TrendingUp size={14} style={{ color: 'var(--emerald)' }} />
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)', whiteSpace: 'nowrap' }}>+34% accuracy</span>
              </motion.div>
              <motion.div animate={{ y: [0, 7, 0] }} transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                style={{ position: 'absolute', bottom: -16, right: -16, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '9px 14px', display: 'flex', alignItems: 'center', gap: 8, boxShadow: 'var(--shadow-xl)' }}>
                <Zap size={14} style={{ color: 'var(--amber)' }} />
                <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-1)', whiteSpace: 'nowrap' }}>Flash deal active</span>
              </motion.div>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* ═══════════════════════════════════════════
          § 2  BRANDS TICKER
      ═══════════════════════════════════════════ */}
      {brands.length > 0 && (
        <div style={{ background: 'var(--accent)', padding: '14px 0', overflow: 'hidden' }}>
          <div style={{ display: 'flex', whiteSpace: 'nowrap', animation: 'ticker 40s linear infinite' }}>
            {[...brands, ...brands, ...brands].map((b, i) => (
              <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 20, margin: '0 20px', fontSize: '0.875rem', fontWeight: 600, color: 'rgba(255,255,255,0.85)' }}>
                <span style={{ width: 3, height: 3, borderRadius: '50%', background: 'rgba(255,255,255,0.4)', display: 'inline-block', flexShrink: 0 }} />
                {b}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════
          § 3  STATS BAR
      ═══════════════════════════════════════════ */}
      {stats && (
        <div style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '40px 0', background: 'var(--surface)' }}>
          <Container>
            <div className="lnd-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0 }}>
              {[
                { v: `${stats.totalProducts}+`, l: 'Products',    sub: 'Across all categories' },
                { v: stats.totalCategories,     l: 'Categories',  sub: 'Curated departments' },
                { v: `${stats.totalBrands}+`,   l: 'Brands',      sub: 'Trusted retailers' },
                { v: '99.9%',                   l: 'Uptime',      sub: 'Always available' },
              ].map(({ v, l, sub }, i) => (
                <motion.div key={l} {...inView(i * 0.06)}
                  style={{ textAlign: 'center', padding: '8px 32px', borderRight: i < 3 ? '1px solid var(--border)' : 'none' }}>
                  <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2.25rem', letterSpacing: '-0.035em', color: 'var(--text-1)', lineHeight: 1, marginBottom: 6 }}>{v}</p>
                  <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', marginBottom: 3 }}>{l}</p>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)' }}>{sub}</p>
                </motion.div>
              ))}
            </div>
          </Container>
        </div>
      )}

      {/* ═══════════════════════════════════════════
          § 4  HOW IT WORKS
      ═══════════════════════════════════════════ */}
      <Section style={{ padding: '120px 0', background: 'var(--bg)' }}>
        <Container>
          <motion.div {...inView()} style={{ marginBottom: 72 }}>
            <Eyebrow>How it works</Eyebrow>
            <h2 className="display-lg" style={{ maxWidth: 520, marginBottom: 16 }}>
              Three steps from browsing to perfect match
            </h2>
            <p className="body-lg" style={{ maxWidth: 520, color: 'var(--text-3)' }}>
              No manual setup. No preference survey. The engine learns entirely from your behaviour.
            </p>
          </motion.div>

          <div className="lnd-howitworks-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28, position: 'relative' }}>
            {/* Connector line */}
            <div style={{ position: 'absolute', top: 32, left: 'calc(16.66% + 28px)', right: 'calc(16.66% + 28px)', height: 1, background: 'linear-gradient(90deg, var(--accent), var(--amber))', opacity: 0.35, pointerEvents: 'none' }} />

            {HOW_IT_WORKS.map(({ n, icon: Icon, title, desc }, i) => (
              <motion.div key={n} {...inView(i * 0.12)}
                style={{
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 20,
                  padding: '36px 32px',
                  position: 'relative',
                  overflow: 'hidden',
                }}>
                {/* Large ghost number */}
                <span style={{ position: 'absolute', top: -16, left: 20, fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '6rem', lineHeight: 1, color: 'var(--border)', userSelect: 'none', pointerEvents: 'none', zIndex: 0 }}>{n}</span>

                <div style={{ position: 'relative', zIndex: 1, paddingTop: 24 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg,var(--accent),#9333EA)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                    <Icon size={22} color="#fff" />
                  </div>
                  <h3 style={{ fontWeight: 700, fontSize: '1.125rem', color: 'var(--text-1)', marginBottom: 12, letterSpacing: '-0.015em' }}>{title}</h3>
                  <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)', lineHeight: 1.7 }}>{desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </Container>
      </Section>

      {/* ═══════════════════════════════════════════
          § 5  FEATURES  (alternating layout)
      ═══════════════════════════════════════════ */}
      <Section style={{ background: 'var(--surface)', padding: '120px 0' }}>
        <Container>
          <motion.div {...inView()} style={{ marginBottom: 80 }}>
            <Eyebrow>Platform features</Eyebrow>
            <h2 className="display-lg" style={{ maxWidth: 540, marginBottom: 16 }}>
              Built different. Designed to impress.
            </h2>
            <p className="body-lg" style={{ maxWidth: 540, color: 'var(--text-3)' }}>
              Every feature exists for a reason — from the AI scoring formula to the role-based admin console.
            </p>
          </motion.div>

          <div className="lnd-features-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {FEATURES.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div key={title} {...inView(i * 0.07)}
                style={{
                  padding: '32px 28px',
                  borderRadius: 20,
                  border: '1px solid var(--border)',
                  background: 'var(--bg)',
                  cursor: 'default',
                  transition: 'border-color 0.2s, box-shadow 0.2s, transform 0.2s',
                }}
                whileHover={{ y: -4, boxShadow: 'var(--shadow-xl)', borderColor: `color-mix(in srgb, ${color} 35%, var(--border))` }}>
                <div style={{ width: 46, height: 46, borderRadius: 13, background: `color-mix(in srgb, ${color} 14%, transparent)`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 22 }}>
                  <Icon size={21} style={{ color }} />
                </div>
                <h3 style={{ fontWeight: 700, fontSize: '1.0625rem', color: 'var(--text-1)', marginBottom: 10, letterSpacing: '-0.01em' }}>{title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-3)', lineHeight: 1.7 }}>{desc}</p>
              </motion.div>
            ))}
          </div>
        </Container>
      </Section>

      {/* ═══════════════════════════════════════════
          § 6  FLASH DEAL  (only if active)
      ═══════════════════════════════════════════ */}
      {featuredPromo && countdown && (
        <Section style={{ padding: '80px 0', background: 'var(--bg)' }}>
          <Container>
            <motion.div {...inView()}
              style={{ borderRadius: 24, overflow: 'hidden', background: 'linear-gradient(135deg,var(--accent) 0%,#7C3AED 50%,#C026D3 100%)', padding: '64px 72px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 48, position: 'relative' }}
              className="lnd-deal-banner">
              {/* Dot-grid texture */}
              <div className="dot-grid" style={{ position: 'absolute', inset: 0, opacity: 0.08, pointerEvents: 'none' }} />

              <div style={{ position: 'relative', zIndex: 1, flex: 1 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.06em', textTransform: 'uppercase', padding: '5px 14px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.25)', marginBottom: 20 }}>
                  <Zap size={11} fill="currentColor" /> Limited Time Offer
                </span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.75rem,3vw,2.5rem)', color: '#fff', letterSpacing: '-0.03em', marginBottom: 12 }}>
                  {featuredPromo.title}
                </h2>
                <p style={{ fontSize: '1.0625rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.65, maxWidth: 420 }}>
                  {featuredPromo.discountType === 'percentage'
                    ? `${featuredPromo.discountValue}% off`
                    : formatPrice(featuredPromo.discountValue) + ' off'}
                  {featuredPromo.scope === 'category' ? ` on ${featuredPromo.category}` : ' everything'}.
                  {' '}Don't miss it.
                </p>
              </div>

              <div style={{ position: 'relative', zIndex: 1, flexShrink: 0, textAlign: 'center' }}>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: 10 }}>Ends in</p>
                <p style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: 'clamp(2rem,4vw,3rem)', color: '#fff', letterSpacing: '-0.02em', lineHeight: 1, marginBottom: 28 }}>
                  {countdown}
                </p>
                <button onClick={go} className="btn" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', borderColor: 'rgba(255,255,255,0.35)', backdropFilter: 'blur(8px)', padding: '12px 28px', fontSize: '0.9375rem', borderRadius: 999, gap: 8 }}>
                  Shop the deal <ArrowRight size={16} />
                </button>
              </div>
            </motion.div>
          </Container>
        </Section>
      )}

      {/* ═══════════════════════════════════════════
          § 7  CATEGORIES  (clean grid, no fixed heights)
      ═══════════════════════════════════════════ */}
      {categories.length > 0 && (
        <Section style={{ padding: '120px 0', background: 'var(--surface)' }}>
          <Container>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 56, flexWrap: 'wrap', gap: 16 }}>
              <motion.div {...inView()}>
                <Eyebrow>Shop by category</Eyebrow>
                <h2 className="display-lg" style={{ maxWidth: 420 }}>Everything you need, perfectly organised</h2>
              </motion.div>
              <motion.button {...inView(0.1)} onClick={go} className="btn btn-outline" style={{ borderRadius: 999, gap: 6, padding: '9px 20px', fontSize: '0.875rem' }}>
                All categories <ChevronRight size={15} />
              </motion.button>
            </div>

            {/* 2-row grid: first item spans 2 rows */}
            <div className="lnd-cat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gridTemplateRows: 'auto auto', gap: 16 }}>
              {categories.slice(0, 7).map((cat, i) => {
                const Icon  = getCategoryIcon(cat.name);
                const span2 = i === 0;
                const h     = span2 ? 380 : 178;
                return (
                  <motion.button key={cat._id} {...inView(i * 0.05)}
                    onClick={go}
                    className={span2 ? 'lnd-cat-first' : ''}
                    style={{
                      gridColumn: span2 ? '1 / 2' : 'auto',
                      gridRow:    span2 ? '1 / 3' : 'auto',
                      height: h,
                      borderRadius: 18,
                      overflow: 'hidden',
                      position: 'relative',
                      cursor: 'pointer',
                      border: 'none',
                    }}>
                    {cat.image
                      ? <img src={cat.image} alt={cat.name} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.6s ease' }}
                          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.07)'}
                          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'} />
                      : <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg,var(--accent),#9333EA)' }} />
                    }
                    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.08) 55%, transparent 100%)' }} />
                    {!cat.image && (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon size={span2 ? 52 : 32} color="rgba(255,255,255,0.25)" />
                      </div>
                    )}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: span2 ? '20px 22px' : '14px 18px' }}>
                      <p style={{ fontWeight: 700, color: '#fff', fontSize: span2 ? '1.125rem' : '0.9375rem', textTransform: 'capitalize', textAlign: 'left' }}>
                        {cat.name}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════════════════════════════════════════
          § 8  TRENDING PRODUCTS  (landscape cards)
      ═══════════════════════════════════════════ */}
      {trending.length > 0 && (
        <Section style={{ padding: '120px 0', background: 'var(--bg)' }}>
          <Container>
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 56, flexWrap: 'wrap', gap: 16 }}>
              <motion.div {...inView()}>
                <Eyebrow>
                  <TrendingUp size={11} style={{ display: 'inline', marginRight: 6 }} />
                  Trending now
                </Eyebrow>
                <h2 className="display-lg" style={{ maxWidth: 400 }}>What everyone's buying right now</h2>
              </motion.div>
              <motion.button {...inView(0.1)} onClick={go} className="btn btn-outline" style={{ borderRadius: 999, gap: 6, padding: '9px 20px', fontSize: '0.875rem' }}>
                View all <ChevronRight size={15} />
              </motion.button>
            </div>

            {/* 2-column landscape cards */}
            <div className="lnd-trending-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
              {trending.slice(0, 6).map((p, i) => (
                <motion.div key={p._id} {...inView(i * 0.06)}
                  onClick={go}
                  style={{ display: 'flex', borderRadius: 18, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)', cursor: 'pointer', minHeight: 152, transition: 'transform 0.2s, box-shadow 0.2s' }}
                  whileHover={{ y: -3, boxShadow: 'var(--shadow-xl)' }}>
                  {/* Image */}
                  <div style={{ width: '36%', flexShrink: 0, background: 'var(--surface-3)', position: 'relative', overflow: 'hidden' }}>
                    {p.images?.[0]
                      ? <img src={p.images[0]} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }}
                          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.07)'}
                          onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'} />
                      : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>🛍️</div>
                    }
                    {p.promotion && (
                      <span className="badge badge-rose" style={{ position: 'absolute', top: 10, left: 10, fontSize: '0.625rem', padding: '2px 7px' }}>
                        -{p.promotion.discountType === 'percentage' ? `${p.promotion.discountValue}%` : formatPrice(p.promotion.discountValue)}
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div style={{ flex: 1, padding: '20px 22px', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                    <p style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-4)', marginBottom: 6 }}>{p.category}</p>
                    <h3 style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--text-1)', lineHeight: 1.35, marginBottom: 8, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {p.name}
                    </h3>
                    {p.ratingCount > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginBottom: 8 }}>
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} size={11} fill={s <= Math.round(p.avgRating) ? '#F59E0B' : 'none'} stroke={s <= Math.round(p.avgRating) ? '#F59E0B' : 'var(--border)'} />
                        ))}
                        <span style={{ fontSize: '0.6875rem', color: 'var(--text-4)', marginLeft: 2 }}>({p.ratingCount})</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
                        <span style={{ fontWeight: 700, fontSize: '1.0625rem', color: p.promotion ? 'var(--accent)' : 'var(--text-1)' }}>
                          {formatPrice(p.promotion ? p.promotion.finalPrice : p.price)}
                        </span>
                        {p.promotion && (
                          <span style={{ fontSize: '0.8125rem', color: 'var(--text-4)', textDecoration: 'line-through' }}>
                            {formatPrice(p.price)}
                          </span>
                        )}
                      </div>
                      <button onClick={e => { e.stopPropagation(); go(); }}
                        className="btn btn-primary"
                        style={{ padding: '6px 14px', fontSize: '0.8125rem', borderRadius: 999, gap: 5 }}>
                        <ShoppingCart size={13} /> Add
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </Container>
        </Section>
      )}

      {/* ═══════════════════════════════════════════
          § 9  TESTIMONIALS
      ═══════════════════════════════════════════ */}
      <Section style={{ padding: '120px 0', background: 'var(--surface)' }}>
        <Container>
          <motion.div {...inView()} style={{ marginBottom: 72, textAlign: 'center' }}>
            <Eyebrow>What shoppers say</Eyebrow>
            <h2 className="display-lg">Real people, real results</h2>
          </motion.div>

          <div className="lnd-testimonials" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {TESTIMONIALS.map(({ name, role, text, rating }, i) => (
              <motion.div key={name} {...inView(i * 0.1)}
                style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 20, padding: '36px 32px', position: 'relative', overflow: 'hidden' }}>
                {/* Ghost quote */}
                <div style={{ position: 'absolute', top: 20, right: 22, opacity: 0.06 }}>
                  <Quote size={56} style={{ color: 'var(--accent)' }} />
                </div>
                <div style={{ display: 'flex', gap: 3, marginBottom: 20 }}>
                  {Array.from({ length: rating }).map((_, j) => (
                    <Star key={j} size={15} fill="var(--amber)" stroke="var(--amber)" />
                  ))}
                </div>
                <p style={{ fontSize: '1rem', color: 'var(--text-2)', lineHeight: 1.75, marginBottom: 28 }}>
                  "{text}"
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),#9333EA)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9375rem', color: '#fff', flexShrink: 0 }}>
                    {name[0]}
                  </div>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--text-1)' }}>{name}</p>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)' }}>{role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Trust badges */}
          <motion.div {...inView(0.2)} style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: 12, marginTop: 56 }}>
            {[
              { icon: CheckCircle2, label: '10,000+ shoppers' },
              { icon: ShieldCheck,  label: 'Secure & private' },
              { icon: Package,      label: 'No hidden fees' },
              { icon: Tag,          label: 'Best price guarantee' },
            ].map(({ icon: Icon, label }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 999, border: '1px solid var(--border)', background: 'var(--surface)' }}>
                <Icon size={15} style={{ color: 'var(--accent)' }} />
                <span style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-2)' }}>{label}</span>
              </div>
            ))}
          </motion.div>
        </Container>
      </Section>

      {/* ═══════════════════════════════════════════
          § 10  BRANDS CLOUD
      ═══════════════════════════════════════════ */}
      {brands.length > 0 && (
        <Section style={{ padding: '72px 0', background: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
          <Container>
            <motion.p {...inView()} className="label-sm" style={{ textAlign: 'center', marginBottom: 32, color: 'var(--text-4)' }}>
              Brands in our catalogue
            </motion.p>
            <motion.div {...inView(0.05)} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 10 }}>
              {brands.map((b, i) => (
                <button key={b} onClick={go}
                  style={{ padding: '9px 20px', borderRadius: 999, fontSize: '0.875rem', fontWeight: 500, background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-2)', cursor: 'pointer', transition: 'border-color 0.15s, color 0.15s, background 0.15s' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-light)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; e.currentTarget.style.background = 'var(--surface)'; }}>
                  {b}
                </button>
              ))}
            </motion.div>
          </Container>
        </Section>
      )}

      {/* ═══════════════════════════════════════════
          § 11  FINAL CTA
      ═══════════════════════════════════════════ */}
      <Section style={{ padding: '140px 0', background: 'var(--surface)', borderTop: '1px solid var(--border)', position: 'relative', overflow: 'hidden' }}>
        {/* Background glow */}
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 700, height: 400, borderRadius: '50%', background: 'var(--accent-glow)', filter: 'blur(100px)', pointerEvents: 'none' }} />
        <div className="dot-grid" style={{ position: 'absolute', inset: 0, opacity: 0.4, pointerEvents: 'none' }} />

        <Container narrow>
          <motion.div {...inView()} style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}>
            <Eyebrow>Get started today</Eyebrow>
            <h2 className="display-xl" style={{ marginBottom: 20 }}>
              Ready to shop with{' '}
              <span className="gradient-text">intelligence</span>?
            </h2>
            <p className="body-lg" style={{ maxWidth: 520, margin: '0 auto 48px', color: 'var(--text-3)' }}>
              Create your free account and get personalised picks from your very first visit —
              no credit card, no setup, no survey.
            </p>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button onClick={go} className="btn btn-primary" style={{ padding: '15px 36px', fontSize: '1rem', borderRadius: 14, gap: 10 }}>
                Create Free Account <ArrowRight size={17} />
              </button>
              <Link to="/login" className="btn btn-outline" style={{ padding: '15px 28px', fontSize: '1rem', borderRadius: 14 }}>
                Sign in
              </Link>
            </div>
            <p style={{ marginTop: 18, fontSize: '0.8125rem', color: 'var(--text-4)' }}>
              No credit card required · Free forever
            </p>
          </motion.div>
        </Container>
      </Section>

      {/* ═══════════════════════════════════════════
          FOOTER
      ═══════════════════════════════════════════ */}
      <footer style={{ background: '#0A090F', padding: '80px 0 48px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        <Container>
          {/* Top: brand + columns */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 48, paddingBottom: 64, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>

            {/* Brand col */}
            <div>
              <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 16 }}>
                <div style={{ width: 30, height: 30, borderRadius: 9, background: 'linear-gradient(135deg,var(--accent),#9333EA)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Sparkles size={13} color="#fff" />
                </div>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.125rem', color: '#fff', letterSpacing: '-0.02em' }}>
                  {siteName}
                </span>
              </Link>
              <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.38)', lineHeight: 1.7, marginBottom: 24 }}>
                A marketplace that learns what you love, one interaction at a time.
              </p>
              <ThemeToggle />
            </div>

            {/* Shop col — category links */}
            <div>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', marginBottom: 20 }}>
                Shop
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {categories.slice(0, 5).map(c => (
                  <li key={c._id}>
                    <Link to="/signup"
                      style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', textTransform: 'capitalize', transition: 'color 0.15s', display: 'inline-block' }}
                      onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                      onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}>
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company col */}
            <div>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', marginBottom: 20 }}>
                Company
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'About Us', to: '/about' },
                  { label: 'Careers',  to: '/careers' },
                  { label: 'Press',    to: '/press' },
                  { label: 'Blog',     to: '/blog' },
                ].map(({ label, to }) => (
                  <li key={label}>
                    <Link to={to}
                      style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', transition: 'color 0.15s', display: 'inline-block' }}
                      onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                      onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Help col */}
            <div>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', marginBottom: 20 }}>
                Help
              </p>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'Help Center',    to: '/help' },
                  { label: 'Track Order',    to: '/track-order' },
                  { label: 'Contact Us',     to: '/contact-us' },
                  { label: 'Privacy Policy', to: '/privacy-policy' },
                ].map(({ label, to }) => (
                  <li key={label}>
                    <Link to={to}
                      style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', transition: 'color 0.15s', display: 'inline-block' }}
                      onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                      onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div style={{ paddingTop: 36, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.25)' }}>
              © {new Date().getFullYear()} {siteName}. All rights reserved.
            </p>
            <div style={{ display: 'flex', gap: 24 }}>
              {[
                { label: 'Privacy Policy',   to: '/privacy-policy' },
                { label: 'Terms of Service', to: '/terms' },
              ].map(({ label, to }) => (
                <Link key={label} to={to}
                  style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.28)', textDecoration: 'none', transition: 'color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.65)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.28)'}>
                  {label}
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </footer>
    </div>
  );
}
