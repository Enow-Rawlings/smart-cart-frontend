import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, TrendingUp, Clock, Package, BarChart3,
  ChevronRight, Heart, ShoppingBag, RefreshCw,
  Zap, ArrowRight, Star,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { Toast, useToast } from '../components/ui/Toast';
import { Skeleton } from '../components/ui/Skeleton';
import { getPersonalized, getTrending, getRecentlyViewed } from '../api/recommendations';
import { getCategories } from '../api/categories';
import { getActivePromotions } from '../api/promotions';
import { addToCart } from '../api/cart';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { getCategoryIcon } from '../utils/categoryIcons';
import RecommendationCard from '../components/RecommendationCard';

/* ─────────────────────────────────────
   Countdown — shows Xd Xh Xm Xs
   so "2688 hours" never appears
───────────────────────────────────── */
function useCountdown(endDate) {
  const [parts, setParts] = useState(null);
  useEffect(() => {
    if (!endDate) return;
    const tick = () => {
      const diff = new Date(endDate) - Date.now();
      if (diff <= 0) { setParts(null); return; }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff % 86400000) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setParts({ d, h, m, s });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endDate]);
  return parts;
}

/* ─────────────────────────────────────
   Skeleton grid
───────────────────────────────────── */
function ProductSkeleton() {
  return (
    <div style={{ borderRadius: 16, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="skeleton" style={{ aspectRatio: '1/1', borderRadius: 0 }} />
      <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="skeleton" style={{ height: 12, width: '80%', borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 12, width: '55%', borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 16, width: '40%', borderRadius: 6 }} />
      </div>
    </div>
  );
}

function ProductSkeletonGrid({ count = 4 }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 }}>
      {Array.from({ length: count }).map((_, i) => <ProductSkeleton key={i} />)}
    </div>
  );
}

/* ─────────────────────────────────────
   Section header
───────────────────────────────────── */
function SectionHeader({ icon: Icon, title, sub, linkTo, linkLabel = 'See all', color = 'var(--accent)' }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 16 }}>
      <div>
        <h2 style={{
          fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-1)',
          display: 'flex', alignItems: 'center', gap: 7,
          fontFamily: 'var(--font-display)', letterSpacing: '-0.015em',
        }}>
          {Icon && <Icon size={17} style={{ color }} />}
          {title}
        </h2>
        {sub && <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginTop: 2 }}>{sub}</p>}
      </div>
      {linkTo && (
        <Link to={linkTo} style={{
          display: 'flex', alignItems: 'center', gap: 3,
          fontSize: '0.8125rem', fontWeight: 600, color: 'var(--accent)',
          textDecoration: 'none',
        }}>
          {linkLabel} <ChevronRight size={14} />
        </Link>
      )}
    </div>
  );
}

/* ─────────────────────────────────────
   Horizontal product scroll strip
───────────────────────────────────── */
function ProductStrip({ products, onAddToCart, loading, count = 6 }) {
  if (loading) {
    return (
      <div style={{ display: 'flex', gap: 14, overflowX: 'auto' }} className="no-scrollbar">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} style={{ flexShrink: 0, width: 170 }}>
            <div className="skeleton" style={{ height: 170, borderRadius: 12, marginBottom: 8 }} />
            <div className="skeleton" style={{ height: 12, borderRadius: 6, marginBottom: 6, width: '80%' }} />
            <div className="skeleton" style={{ height: 14, borderRadius: 6, width: '50%' }} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 4 }} className="no-scrollbar">
      {products.map(p => (
        <div key={p._id} style={{ flexShrink: 0, width: 170 }}>
          <RecommendationCard product={p} onAddToCart={onAddToCart} />
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────
   Category pill strip
───────────────────────────────────── */
function CategoryStrip({ categories, loading }) {
  if (loading) {
    return (
      <div style={{ display: 'flex', gap: 12 }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} style={{ flexShrink: 0, textAlign: 'center' }}>
            <div className="skeleton" style={{ width: 72, height: 72, borderRadius: 12, marginBottom: 6 }} />
            <div className="skeleton" style={{ height: 10, width: 60, borderRadius: 5, margin: '0 auto' }} />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4 }} className="no-scrollbar">
      {categories.map(cat => {
        const Icon = getCategoryIcon(cat.name);
        return (
          <Link
            key={cat._id}
            to={`/shop?category=${cat.name}`}
            style={{ flexShrink: 0, textAlign: 'center', textDecoration: 'none', width: 76 }}
          >
            <div
              style={{
                width: 76, height: 76, borderRadius: 14, overflow: 'hidden',
                background: 'var(--surface-3)',
                marginBottom: 6,
                transition: 'box-shadow 0.15s, transform 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)'; e.currentTarget.style.transform = 'scale(1.05)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'scale(1)'; }}
            >
              {cat.image ? (
                <img src={cat.image} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--accent-light)' }}>
                  <Icon size={24} style={{ color: 'var(--accent)' }} />
                </div>
              )}
            </div>
            <p style={{ fontSize: '0.6875rem', fontWeight: 500, color: 'var(--text-2)', textTransform: 'capitalize' }}>
              {cat.name}
            </p>
          </Link>
        );
      })}
    </div>
  );
}

/* ─────────────────────────────────────
   Deal countdown block
───────────────────────────────────── */
function CountdownBlock({ parts }) {
  if (!parts) return null;
  const units = parts.d > 0
    ? [{ v: parts.d, l: 'd' }, { v: parts.h, l: 'h' }, { v: parts.m, l: 'm' }]
    : [{ v: parts.h, l: 'h' }, { v: parts.m, l: 'm' }, { v: parts.s, l: 's' }];

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <span style={{ fontSize: '0.6875rem', color: 'rgba(255,255,255,0.65)', marginRight: 4, fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
        Ends in
      </span>
      {units.map(({ v, l }, i) => (
        <span key={l} style={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <span style={{
            fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.125rem',
            color: '#fff', letterSpacing: '-0.02em', lineHeight: 1,
            background: 'rgba(255,255,255,0.18)', padding: '4px 7px', borderRadius: 7,
          }}>
            {String(v).padStart(2, '0')}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.7)', marginLeft: 1 }}>{l}</span>
          {i < units.length - 1 && <span style={{ color: 'rgba(255,255,255,0.45)', fontSize: '1rem', margin: '0 2px' }}>:</span>}
        </span>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────
   HOMEPAGE
───────────────────────────────────── */
export default function Homepage() {
  const { user }    = useAuth();
  const { formatPrice } = useCurrency();
  const { message: toast, show: showToast } = useToast();

  const [cats,         setCats]         = useState([]);
  const [personalized, setPersonalized] = useState({ products: [], isColdStart: false });
  const [trending,     setTrending]     = useState([]);
  const [recent,       setRecent]       = useState([]);
  const [promos,       setPromos]       = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [refreshing,   setRefreshing]   = useState(false);
  const [activeTab,    setActiveTab]    = useState('for-you'); // 'for-you' | 'trending' | 'recent'

  const firstName = user?.name?.split(' ')[0] || 'there';
  const hour      = new Date().getHours();
  const greeting  = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const load = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    try {
      const [c, p, t, r, pr] = await Promise.all([
        getCategories(),
        getPersonalized(12),
        getTrending(12),
        getRecentlyViewed(8),
        getActivePromotions(),
      ]);
      setCats(c.categories);
      setPersonalized(p);
      setTrending(t.products);
      setRecent(r.products);
      setPromos(pr.promotions);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { load(); }, []);

  /* Pick the soonest-expiring promo only */
  const featuredPromo = promos.length
    ? [...promos].sort((a, b) => new Date(a.endDate) - new Date(b.endDate))[0]
    : null;
  const countdown = useCountdown(featuredPromo?.endDate);

  const addToCartHandler = async (id) => {
    try { await addToCart(id, 1); showToast('Added to cart'); }
    catch (err) { showToast(err.response?.data?.message || 'Could not add to cart', 'error'); }
  };

  /* Active tab products — limit shown on homepage */
  const TAB_PRODUCTS = {
    'for-you':  personalized.products.slice(0, 8),
    trending:   trending.slice(0, 8),
    recent:     recent.slice(0, 8),
  };

  const TABS = [
    { id: 'for-you',  label: 'For You',         icon: Sparkles },
    { id: 'trending', label: 'Trending',         icon: TrendingUp },
    { id: 'recent',   label: 'Recently Viewed',  icon: Clock },
  ];

  return (
    <AppShell>
      <Toast message={toast} />

      <main style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        <div style={{ maxWidth: 1140, margin: '0 auto', padding: '24px 16px 60px' }}>
          <style>{`
            @media(max-width:640px){
              .hp-hero-grid{grid-template-columns:1fr!important}
              .hp-tabs-strip{flex-wrap:wrap;gap:4px!important}
              .hp-tabs-strip button{font-size:0.75rem!important;padding:6px 10px!important}
              .hp-section-header{flex-wrap:wrap;gap:6px!important}
            }
          `}</style>

          {/* ══════════════════════════════════════
              SECTION 1 — GREETING + DEAL BANNER
          ══════════════════════════════════════ */}
          <style>{`@media(max-width:640px){.hp-hero-grid{grid-template-columns:1fr!important}.hp-quicklinks{gap:8px!important}.hp-quicklinks>a{flex:1 1 80px!important}}`}</style>
          <div className="hp-hero-grid" style={{ display: 'grid', gridTemplateColumns: countdown ? '1fr 1fr' : '1fr', gap: 16, marginBottom: 28 }}>

            {/* Greeting card */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              style={{
                borderRadius: 18, padding: '24px 28px',
                background: 'linear-gradient(135deg, var(--accent) 0%, #7C3AED 100%)',
                position: 'relative', overflow: 'hidden',
                display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                minHeight: 140,
              }}
            >
              <div style={{ position: 'absolute', top: -40, right: -40, width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
              <div style={{ position: 'absolute', bottom: -20, right: 20, width: 90, height: 90, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />

              <div style={{ position: 'relative' }}>
                <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.7)', marginBottom: 4 }}>
                  {greeting} 👋
                </p>
                <h1 style={{
                  fontFamily: 'var(--font-display)', fontWeight: 800,
                  fontSize: 'clamp(1.5rem, 3vw, 2rem)',
                  color: '#fff', letterSpacing: '-0.025em', marginBottom: 8,
                }}>
                  {firstName}
                </h1>
                <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.65)', maxWidth: 280 }}>
                  {personalized.isColdStart
                    ? 'Browse a few products and your feed will personalise automatically.'
                    : 'Your AI recommendations are ready — based on your browsing history.'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: 10, marginTop: 20, position: 'relative' }}>
                <Link to="/shop" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  background: '#fff', color: 'var(--accent)',
                  padding: '8px 18px', borderRadius: 999,
                  fontSize: '0.8125rem', fontWeight: 700, textDecoration: 'none',
                }}>
                  Shop Now <ArrowRight size={14} />
                </Link>
                <button
                  onClick={() => load(true)}
                  disabled={refreshing}
                  style={{
                    background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.3)',
                    borderRadius: 999, padding: '8px 14px',
                    display: 'flex', alignItems: 'center', gap: 5,
                    fontSize: '0.8125rem', fontWeight: 600, color: '#fff',
                    cursor: refreshing ? 'not-allowed' : 'pointer',
                  }}
                >
                  <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
                  Refresh
                </button>
              </div>
            </motion.div>

            {/* Flash sale card — only if there's an active promo */}
            {featuredPromo && countdown && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link
                  to={featuredPromo.scope === 'category' ? `/shop?category=${featuredPromo.category}` : '/shop'}
                  style={{
                    display: 'block', textDecoration: 'none',
                    borderRadius: 18, padding: '24px 28px',
                    background: 'linear-gradient(135deg, #B45309 0%, #92400E 100%)',
                    position: 'relative', overflow: 'hidden',
                    height: '100%', minHeight: 140,
                  }}
                >
                  <div style={{ position: 'absolute', top: -30, right: -30, width: 120, height: 120, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', gap: 5,
                    background: 'rgba(255,255,255,0.2)', color: '#fff',
                    fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase',
                    padding: '3px 10px', borderRadius: 999, marginBottom: 10,
                  }}>
                    <Zap size={11} fill="currentColor" /> Flash Sale
                  </span>
                  <h2 style={{
                    fontFamily: 'var(--font-display)', fontWeight: 800,
                    fontSize: '1.25rem', color: '#fff', letterSpacing: '-0.02em',
                    marginBottom: 4,
                  }}>
                    {featuredPromo.title}
                  </h2>
                  <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.65)', marginBottom: 16 }}>
                    {featuredPromo.discountType === 'percentage'
                      ? `${featuredPromo.discountValue}% off`
                      : `Save ${formatPrice(featuredPromo.discountValue)}`}
                    {featuredPromo.scope === 'category' ? ` on ${featuredPromo.category}` : ' sitewide'}
                  </p>
                  <CountdownBlock parts={countdown} />
                </Link>
              </motion.div>
            )}
          </div>

          {/* ══════════════════════════════════════
              SECTION 2 — QUICK LINKS
          ══════════════════════════════════════ */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 32, flexWrap: 'wrap' }} className="hp-quicklinks">
            {[
              { to: '/shop',      icon: Package,   label: 'Shop',     bg: 'var(--accent-light)',  color: 'var(--accent)' },
              { to: '/orders',    icon: ShoppingBag,label: 'Orders',  bg: '#FEF3C7',              color: '#D97706' },
              { to: '/wishlist',  icon: Heart,     label: 'Saved',    bg: '#FEE2E2',              color: '#EF4444' },
              { to: '/analytics', icon: BarChart3,  label: 'Insights', bg: '#D1FAE5',             color: '#059669' },
            ].map(({ to, icon: Icon, label, bg, color }) => (
              <Link key={label} to={to} style={{ textDecoration: 'none', flex: '1 1 100px' }}>
                <div style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  padding: '16px 12px', borderRadius: 16,
                  background: 'var(--surface)', border: '1px solid var(--border)',
                  transition: 'box-shadow 0.15s, transform 0.15s',
                  cursor: 'pointer', textAlign: 'center',
                }}
                  onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'translateY(0)'; }}
                >
                  <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={20} style={{ color }} />
                  </div>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)' }}>{label}</span>
                </div>
              </Link>
            ))}
          </div>

          {/* ══════════════════════════════════════
              SECTION 3 — CATEGORIES
          ══════════════════════════════════════ */}
          <div style={{ marginBottom: 36 }}>
            <SectionHeader title="Shop by Category" linkTo="/shop" />
            <CategoryStrip categories={cats} loading={loading} />
          </div>

          {/* ══════════════════════════════════════
              SECTION 4 — PERSONALISED TABS
          ══════════════════════════════════════ */}
          <div style={{ marginBottom: 36 }}>
            {/* Tab bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
              <div style={{
                display: 'flex', gap: 2, background: 'var(--surface-3)',
                padding: 4, borderRadius: 12,
              }} className="hp-tabs-strip">
                {TABS.map(({ id, label, icon: Icon }) => (
                  <button key={id} onClick={() => setActiveTab(id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      padding: '7px 14px', borderRadius: 9,
                      fontSize: '0.8125rem', fontWeight: 600,
                      border: 'none', cursor: 'pointer',
                      transition: 'background 0.15s, color 0.15s',
                      background: activeTab === id ? 'var(--surface)' : 'transparent',
                      color: activeTab === id ? 'var(--accent)' : 'var(--text-3)',
                      boxShadow: activeTab === id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                    }}>
                    <Icon size={13} />
                    {label}
                  </button>
                ))}
              </div>
              <Link to="/shop" style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.8125rem', fontWeight: 600, color: 'var(--accent)', textDecoration: 'none' }}>
                View all <ChevronRight size={14} />
              </Link>
            </div>

            {/* Cold-start notice */}
            {activeTab === 'for-you' && personalized.isColdStart && !loading && (
              <div style={{
                padding: '12px 16px', borderRadius: 12, marginBottom: 16,
                background: 'var(--amber-light)', border: '1px solid rgba(245,158,11,0.25)',
                display: 'flex', alignItems: 'flex-start', gap: 10,
                fontSize: '0.875rem', color: 'var(--amber)',
              }}>
                <Sparkles size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                <p>
                  <strong>Building your taste profile</strong> — these picks are based on your selected
                  preferences. The engine personalises further with every interaction.
                </p>
              </div>
            )}

            {/* Product grid */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                {loading ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 }}>
                    {Array.from({ length: 8 }).map((_, i) => <ProductSkeleton key={i} />)}
                  </div>
                ) : TAB_PRODUCTS[activeTab].length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 24px', background: 'var(--surface)', borderRadius: 16, border: '1px solid var(--border)' }}>
                    <ShoppingBag size={32} style={{ color: 'var(--text-4)', margin: '0 auto 12px' }} />
                    <p style={{ fontWeight: 600, color: 'var(--text-1)', marginBottom: 6 }}>Nothing here yet</p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', marginBottom: 16 }}>
                      {activeTab === 'recent' ? 'Browse products and they\'ll appear here.' : 'Start browsing to build your personalised feed.'}
                    </p>
                    <Link to="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'var(--accent)', color: '#fff', padding: '9px 20px', borderRadius: 999, fontSize: '0.875rem', fontWeight: 600, textDecoration: 'none' }}>
                      Browse Shop <ArrowRight size={14} />
                    </Link>
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 }}>
                    {TAB_PRODUCTS[activeTab].map(entry => {
                      const product    = entry.product || entry;
                      const confidence = entry.confidence;
                      return (
                        <RecommendationCard
                          key={product._id}
                          product={{ ...product, confidence }}
                          onAddToCart={addToCartHandler}
                        />
                      );
                    })}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ══════════════════════════════════════
              SECTION 5 — TRENDING STRIP (horizontal scroll)
          ══════════════════════════════════════ */}
          {(trending.length > 0 || loading) && (
            <div style={{ marginBottom: 36 }}>
              <SectionHeader
                icon={TrendingUp}
                title="Trending Right Now"
                sub="What other shoppers are adding to cart"
                linkTo="/shop"
                color="#059669"
              />
              <ProductStrip
                products={trending.slice(8, 16)}
                onAddToCart={addToCartHandler}
                loading={loading}
              />
            </div>
          )}

          {/* ══════════════════════════════════════
              SECTION 6 — CONTINUE BROWSING (recent)
          ══════════════════════════════════════ */}
          {!loading && recent.length > 0 && (
            <div style={{ marginBottom: 36 }}>
              <SectionHeader
                icon={Clock}
                title="Continue Browsing"
                sub="Pick up where you left off"
                color="var(--text-4)"
              />
              <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 4 }} className="no-scrollbar">
                {recent.map(p => (
                  <Link key={p._id} to={`/products/${p._id}`}
                    style={{ flexShrink: 0, width: 100, textDecoration: 'none' }}>
                    <div style={{
                      width: 100, height: 100, borderRadius: 12, overflow: 'hidden',
                      background: 'var(--surface-3)', marginBottom: 6, border: '1px solid var(--border)',
                    }}>
                      {p.images?.[0]
                        ? <img src={p.images[0]} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.75rem' }}>🛍️</div>
                      }
                    </div>
                    <p style={{ fontSize: '0.6875rem', color: 'var(--text-2)', lineHeight: 1.3,
                      display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {p.name}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>
    </AppShell>
  );
}
