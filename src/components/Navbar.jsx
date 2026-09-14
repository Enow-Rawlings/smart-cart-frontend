import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingCart, Heart, Search, LogOut, Shield, Menu, X,
  Package, BarChart3, MessageCircle, Sparkles, ChevronDown,
  Home, TrendingUp, User, Settings, ChevronRight,
  Trash2, Tag, ArrowRight, Bell, Clock, Check,
} from 'lucide-react';
import {
  getNotifications, markAllRead, markRead, clearAll,
} from '../api/notifications';
import { useAuth }     from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useCurrency } from '../context/CurrencyContext';
import { useWishlist } from '../context/WishlistContext';
import { useTheme }    from '../context/ThemeContext';
import ThemeToggle     from './ui/ThemeToggle';
import { getProducts } from '../api/products';
import { getCategories } from '../api/categories';

const NAV = [
  { to: '/',          label: 'Home',     icon: Home,          exact: true },
  { to: '/shop',      label: 'Shop',     icon: Package },
  { to: '/orders',    label: 'Orders',   icon: TrendingUp },
  { to: '/analytics', label: 'Insights', icon: BarChart3 },
  { to: '/contact',   label: 'Support',  icon: MessageCircle },
];

/* ─── Search Modal ─── */
const HISTORY_KEY = 'sc_search_history';
function getHist()    { try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { return []; } }
function addHist(t)   { if (!t.trim()) return; localStorage.setItem(HISTORY_KEY, JSON.stringify([t.trim(), ...getHist().filter(x => x !== t.trim())].slice(0, 8))); }
function clearHist()  { localStorage.setItem(HISTORY_KEY, '[]'); window.dispatchEvent(new Event('sc-history-update')); }

function SearchModal({ open, onClose }) {
  const [q,       setQ]       = useState('');
  const [results, setResults] = useState([]);
  const [cats,    setCats]    = useState([]);
  const [busy,    setBusy]    = useState(false);
  const [hist,    setHist]    = useState([]);
  const nav    = useNavigate();
  const inpRef = useRef(null);

  useEffect(() => {
    if (open) { setQ(''); setResults([]); setHist(getHist()); setTimeout(() => inpRef.current?.focus(), 60); }
  }, [open]);
  useEffect(() => {
    const fn = () => setHist(getHist());
    window.addEventListener('sc-history-update', fn);
    return () => window.removeEventListener('sc-history-update', fn);
  }, []);
  useEffect(() => {
    const fn = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [onClose]);
  useEffect(() => {
    getCategories().then(d => setCats(d.categories || [])).catch(() => {});
  }, []);
  useEffect(() => {
    if (!q.trim()) { setResults([]); return; }
    setBusy(true);
    const t = setTimeout(() => {
      getProducts({ search: q.trim(), limit: 6 })
        .then(d => setResults(d.products || []))
        .catch(() => setResults([]))
        .finally(() => setBusy(false));
    }, 280);
    return () => clearTimeout(t);
  }, [q]);

  const go = url => { nav(url); onClose(); };
  const goSearch = term => { addHist(term); setHist(getHist()); go(`/shop?search=${encodeURIComponent(term.trim())}`); };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', zIndex: 50 }}
            onClick={onClose} />
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'fixed', zIndex: 51,
              /* Desktop: centered below nav; Mobile: full-width pinned to top */
              top: 0, left: 0, right: 0,
              maxHeight: '100dvh', overflowY: 'auto',
              background: 'var(--surface)', borderBottom: '1px solid var(--border)',
              boxShadow: '0 24px 60px rgba(0,0,0,0.18)',
            }}>
            {/* Input row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
              <Search size={18} style={{ color: 'var(--text-4)', flexShrink: 0 }} />
              <input ref={inpRef} value={q} onChange={e => setQ(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && q.trim()) goSearch(q.trim()); }}
                placeholder="Search products, brands, categories…"
                style={{ flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: '1rem', color: 'var(--text-1)' }} />
              {q && <button onClick={() => setQ('')} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-4)' }}><X size={16} /></button>}
              <button onClick={onClose} style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: '0.8rem', fontWeight: 600, padding: '4px 8px', borderRadius: 6, background: 'var(--surface-3)' }}>
                Close
              </button>
            </div>

            {/* Results — max height so it doesn't overflow on mobile */}
            <div style={{ maxHeight: 'min(420px, 60dvh)', overflowY: 'auto' }}>
              {q.trim() ? (
                busy ? (
                  <div style={{ padding: '20px 18px' }}>
                    {[1,2,3].map(i => (
                      <div key={i} style={{ display: 'flex', gap: 12, marginBottom: 12 }}>
                        <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 8, flexShrink: 0 }} />
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <div className="skeleton" style={{ height: 11, width: '60%', borderRadius: 6 }} />
                          <div className="skeleton" style={{ height: 11, width: '35%', borderRadius: 6 }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : results.length > 0 ? (
                  <>
                    <div style={{ padding: '10px 18px 6px', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-4)' }}>Products</div>
                    {results.map(p => (
                      <button key={p._id} onClick={() => go(`/products/${p._id}`)}
                        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left', transition: 'background 0.12s' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, overflow: 'hidden', background: 'var(--surface-3)', flexShrink: 0 }}>
                          {p.images?.[0]
                            ? <img src={p.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🛍️</div>}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</p>
                          <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', textTransform: 'capitalize' }}>{p.category}</p>
                        </div>
                        <span style={{ fontSize: '0.9rem', fontWeight: 700, color: p.promotion ? 'var(--rose)' : 'var(--text-1)', flexShrink: 0 }}>
                          ${p.promotion ? p.promotion.finalPrice?.toFixed(2) : p.price.toFixed(2)}
                        </span>
                      </button>
                    ))}
                    <button onClick={() => go(`/shop?search=${encodeURIComponent(q.trim())}`)}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, padding: '14px', borderTop: '1px solid var(--border)', border: 'none', borderTop: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600, color: 'var(--accent)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-light)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      See all results for "{q}" <ArrowRight size={14} />
                    </button>
                  </>
                ) : (
                  <div style={{ padding: '28px 18px', textAlign: 'center' }}>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-3)', marginBottom: 12 }}>No products found for "{q}"</p>
                    <button onClick={() => go(`/shop?search=${encodeURIComponent(q.trim())}`)}
                      style={{ padding: '8px 20px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 999, fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
                      Search in shop
                    </button>
                  </div>
                )
              ) : (
                <div>
                  {hist.length > 0 && (
                    <div>
                      <div style={{ padding: '10px 18px 6px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-4)' }}>Recent</span>
                        <button onClick={() => { clearHist(); setHist([]); }} style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-4)', background: 'none', border: 'none', cursor: 'pointer' }}>Clear</button>
                      </div>
                      {hist.map((term, i) => (
                        <button key={i} onClick={() => goSearch(term)}
                          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px 18px', border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left', transition: 'background 0.12s' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                          <Clock size={14} style={{ color: 'var(--text-4)' }} />
                          <span style={{ fontSize: '0.9rem', color: 'var(--text-2)', flex: 1 }}>{term}</span>
                          <ArrowRight size={13} style={{ color: 'var(--text-4)' }} />
                        </button>
                      ))}
                    </div>
                  )}
                  <div style={{ padding: '10px 18px 6px', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-4)', borderTop: hist.length > 0 ? '1px solid var(--border)' : 'none', marginTop: hist.length > 0 ? 0 : 0 }}>Browse Categories</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, padding: '8px 18px 14px' }}>
                    {cats.slice(0, 8).map(cat => (
                      <button key={cat._id} onClick={() => go(`/shop?category=${cat.name}`)}
                        style={{ padding: '7px 14px', borderRadius: 999, fontSize: '0.8125rem', fontWeight: 500, border: '1.5px solid var(--border)', background: 'var(--surface)', color: 'var(--text-2)', cursor: 'pointer', textTransform: 'capitalize', transition: 'all 0.15s' }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-light)'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; e.currentTarget.style.background = 'var(--surface)'; }}>
                        {cat.name}
                      </button>
                    ))}
                  </div>
                  <div style={{ padding: '0 18px 6px', fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-4)', borderTop: '1px solid var(--border)', paddingTop: 10 }}>Quick Links</div>
                  {NAV.map(({ to, label, icon: Icon }) => (
                    <button key={to} onClick={() => go(to)}
                      style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 18px', border: 'none', background: 'transparent', cursor: 'pointer', textAlign: 'left', transition: 'background 0.12s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Icon size={15} style={{ color: 'var(--accent)' }} />
                      </div>
                      <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-1)' }}>{label}</span>
                      <ChevronRight size={14} style={{ color: 'var(--text-4)', marginLeft: 'auto' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ─── Profile Dropdown ─── */
function ProfileDropdown({ user, onClose }) {
  const nav = useNavigate();
  const { logout } = useAuth();
  const go = url => { nav(url); onClose(); };
  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 6 }} transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      style={{ position: 'absolute', top: 'calc(100% + 10px)', right: 0, width: 280, borderRadius: 16, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 16px 48px rgba(0,0,0,0.16)', zIndex: 50 }}>
      <div style={{ padding: '16px 18px', background: 'linear-gradient(135deg, var(--accent), #7C3AED)', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative' }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', color: '#fff', flexShrink: 0, border: '2px solid rgba(255,255,255,0.35)' }}>
            {initials}
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</p>
            <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.65)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</p>
          </div>
        </div>
        {user?.role === 'admin' && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 10, padding: '3px 10px', borderRadius: 99, background: 'rgba(255,255,255,0.2)', fontSize: '0.6875rem', fontWeight: 700, color: '#fff' }}>
            <Shield size={10} /> Admin
          </div>
        )}
      </div>
      <div style={{ padding: '6px' }}>
        {[
          { icon: User,      label: 'My Profile',        url: '/profile' },
          { icon: Package,   label: 'My Orders',         url: '/orders' },
          { icon: Heart,     label: 'Wishlist',          url: '/wishlist' },
          { icon: BarChart3, label: 'Spending Insights', url: '/analytics' },
          { icon: Settings,  label: 'Preferences',       url: '/onboarding' },
        ].map(({ icon: Icon, label, url }) => (
          <button key={url} onClick={() => go(url)}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 10, textAlign: 'left', transition: 'background 0.12s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={15} style={{ color: 'var(--accent)' }} />
            </div>
            <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-1)' }}>{label}</span>
            <ChevronRight size={14} style={{ color: 'var(--text-4)', marginLeft: 'auto' }} />
          </button>
        ))}
        {user?.role === 'admin' && (
          <button onClick={() => go('/admin')}
            style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 10, textAlign: 'left', transition: 'background 0.12s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-light)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Shield size={15} style={{ color: 'var(--accent)' }} />
            </div>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent)' }}>Admin Console</span>
            <ChevronRight size={14} style={{ color: 'var(--accent)', marginLeft: 'auto' }} />
          </button>
        )}
      </div>
      <div style={{ borderTop: '1px solid var(--border)', padding: '6px' }}>
        <button onClick={() => { logout(); nav('/login'); onClose(); }}
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', border: 'none', background: 'transparent', cursor: 'pointer', borderRadius: 10, textAlign: 'left', transition: 'background 0.12s' }}
          onMouseEnter={e => e.currentTarget.style.background = '#FEE2E2'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <div style={{ width: 32, height: 32, borderRadius: 9, background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <LogOut size={15} style={{ color: '#DC2626' }} />
          </div>
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#DC2626' }}>Sign Out</span>
        </button>
      </div>
    </motion.div>
  );
}

/* ─── Notification Bell ─── */
function NotificationBell() {
  const [open,   setOpen]   = useState(false);
  const [notifs, setNotifs] = useState([]);
  const ref = useRef(null);
  const refresh = () => setNotifs(getNotifications());

  useEffect(() => {
    refresh();
    const fn = () => refresh();
    window.addEventListener('sc-notifications-update', fn);
    return () => window.removeEventListener('sc-notifications-update', fn);
  }, []);
  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  const unread = notifs.filter(n => !n.read).length;

  return (
    <div ref={ref} style={{ position: 'relative', flexShrink: 0 }}>
      <button onClick={() => setOpen(v => !v)}
        style={{ position: 'relative', width: 38, height: 38, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'transparent', color: 'var(--text-2)', cursor: 'pointer', transition: 'background 0.12s' }}
        onMouseEnter={e => { if (!open) e.currentTarget.style.background = 'var(--surface-3)'; }}
        onMouseLeave={e => { if (!open) e.currentTarget.style.background = 'transparent'; }}>
        <Bell size={18} />
        {unread > 0 && (
          <span style={{ position: 'absolute', top: 4, right: 4, width: 16, height: 16, borderRadius: '50%', background: 'var(--rose)', color: '#fff', fontSize: '0.6rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }} transition={{ duration: 0.18, ease: [0.16,1,0.3,1] }}
            style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 'min(340px, calc(100vw - 24px))', maxHeight: 460, borderRadius: 18, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: '0 16px 48px rgba(0,0,0,0.16)', zIndex: 50, display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bell size={16} style={{ color: 'var(--accent)' }} />
                <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>Notifications</span>
                {unread > 0 && <span style={{ padding: '1px 8px', borderRadius: 99, background: 'var(--accent-light)', color: 'var(--accent)', fontSize: '0.6875rem', fontWeight: 700 }}>{unread} new</span>}
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                {unread > 0 && <button onClick={() => { markAllRead(); refresh(); }} style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent)', background: 'none', border: 'none', cursor: 'pointer' }}>Mark all read</button>}
                {notifs.length > 0 && <button onClick={() => { clearAll(); refresh(); }} style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-4)', background: 'none', border: 'none', cursor: 'pointer', marginLeft: 4 }}>Clear</button>}
              </div>
            </div>
            <div style={{ overflowY: 'auto', flex: 1 }}>
              {notifs.length === 0 ? (
                <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                  <Bell size={28} style={{ color: 'var(--text-4)', margin: '0 auto 10px' }} />
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-3)' }}>No notifications yet.</p>
                </div>
              ) : notifs.map(n => (
                <button key={n.id} onClick={() => { markRead(n.id); refresh(); }}
                  style={{ width: '100%', display: 'flex', alignItems: 'flex-start', gap: 12, padding: '12px 16px', border: 'none', background: n.read ? 'transparent' : 'rgba(108,71,255,0.04)', cursor: 'pointer', textAlign: 'left', borderBottom: '1px solid var(--border-subtle)', transition: 'background 0.12s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                  onMouseLeave={e => e.currentTarget.style.background = n.read ? 'transparent' : 'rgba(108,71,255,0.04)'}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: n.read ? 'var(--border)' : 'var(--accent)', marginTop: 6, flexShrink: 0 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '0.875rem', fontWeight: n.read ? 500 : 700, color: 'var(--text-1)', marginBottom: 3 }}>{n.title}</p>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{n.message}</p>
                    <p style={{ fontSize: '0.6875rem', color: 'var(--text-4)', marginTop: 4 }}>{new Date(n.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ════════════════════════════════════════════
   MAIN NAVBAR
════════════════════════════════════════════ */
export default function Navbar({ onCartOpen }) {
  const { user, logout }                         = useAuth();
  const { settings }                             = useSettings();
  const { currency, setCurrency, CURRENCY_META } = useCurrency();
  const { wishlist }                             = useWishlist();
  const nav      = useNavigate();
  const location = useLocation();

  const [searchOpen,  setSearchOpen]  = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen,  setMobileOpen]  = useState(false);

  const profileRef = useRef(null);

  useEffect(() => { setMobileOpen(false); setProfileOpen(false); }, [location.pathname]);
  useEffect(() => {
    const fn = e => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(true); } };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, []);
  useEffect(() => {
    const fn = e => { if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false); };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, []);

  const isActive = (to, exact) => exact ? location.pathname === to : to !== '/' && location.pathname.startsWith(to);
  const initials = user?.name ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : '?';

  return (
    <>
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />

      <style>{`
        /* Desktop: show nav links, hide hamburger */
        .nb-desktop { display: flex !important; }
        .nb-mobile  { display: none !important; }
        /* Mobile: hide nav links & extras, show hamburger */
        @media (max-width: 767px) {
          .nb-desktop { display: none !important; }
          .nb-mobile  { display: flex !important; }
        }
      `}</style>

      <header style={{ position: 'sticky', top: 0, zIndex: 40, background: 'var(--surface)', borderBottom: '1px solid var(--border)', backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}>
        <div className="page-container" style={{ maxWidth: 1280 }}>
          <div style={{ display: 'flex', alignItems: 'center', height: 62, gap: 6 }}>

            {/* Brand — always visible */}
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 9, textDecoration: 'none', flexShrink: 0, marginRight: 4 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, var(--accent), #7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={14} color="#fff" />
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.0625rem', letterSpacing: '-0.025em', color: 'var(--text-1)' }}>
                {settings.siteName || 'SmartCart'}
              </span>
            </Link>

            {/* ── DESKTOP ONLY: nav links ── */}
            <nav className="nb-desktop" style={{ alignItems: 'center', gap: 2, flex: 1 }}>
              {NAV.map(({ to, label, exact }) => (
                <Link key={to} to={to}
                  style={{ padding: '7px 11px', borderRadius: 9, fontSize: '0.875rem', textDecoration: 'none', transition: 'all 0.14s', color: isActive(to, exact) ? 'var(--accent)' : 'var(--text-2)', background: isActive(to, exact) ? 'var(--accent-light)' : 'transparent', fontWeight: isActive(to, exact) ? 600 : 500, whiteSpace: 'nowrap' }}
                  onMouseEnter={e => { if (!isActive(to, exact)) { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--text-1)'; }}}
                  onMouseLeave={e => { if (!isActive(to, exact)) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-2)'; }}}>
                  {label}
                </Link>
              ))}
              {user?.role === 'admin' && (
                <Link to="/admin" style={{ padding: '7px 11px', borderRadius: 9, fontSize: '0.875rem', textDecoration: 'none', color: 'var(--text-2)', background: 'transparent', fontWeight: 500, transition: 'all 0.14s', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 4 }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-light)'; e.currentTarget.style.color = 'var(--accent)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-2)'; }}>
                  <Shield size={13} /> Admin
                </Link>
              )}
            </nav>

            {/* ── DESKTOP ONLY: right actions ── */}
            <div className="nb-desktop" style={{ alignItems: 'center', gap: 3, flexShrink: 0 }}>
              {/* Search */}
              <button onClick={() => setSearchOpen(true)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 11px', borderRadius: 10, border: '1.5px solid var(--border)', background: 'var(--surface-3)', cursor: 'pointer', color: 'var(--text-3)', fontSize: '0.875rem', transition: 'border-color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}>
                <Search size={15} />
                <span style={{ fontSize: '0.875rem' }}>Search</span>
                <kbd style={{ fontSize: '0.6875rem', padding: '2px 5px', borderRadius: 5, background: 'var(--surface)', color: 'var(--text-4)', border: '1px solid var(--border)', fontFamily: 'monospace' }}>⌘K</kbd>
              </button>

              {/* Wishlist */}
              <Link to="/wishlist" style={{ position: 'relative', width: 38, height: 38, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', color: 'var(--text-2)', transition: 'background 0.12s' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-3)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}>
                <Heart size={18} />
                {wishlist?.length > 0 && <span style={{ position: 'absolute', top: 4, right: 4, width: 16, height: 16, borderRadius: '50%', background: 'var(--rose)', color: '#fff', fontSize: '0.625rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{wishlist.length > 9 ? '9+' : wishlist.length}</span>}
              </Link>

              {/* Cart */}
              <button onClick={onCartOpen} style={{ width: 38, height: 38, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'transparent', color: 'var(--text-2)', cursor: 'pointer', transition: 'background 0.12s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <ShoppingCart size={18} />
              </button>

              {/* Notifications */}
              <NotificationBell />

              {/* Theme */}
              <ThemeToggle />

              {/* Currency selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px', borderRadius: 999, background: 'var(--surface-3)', border: '1px solid var(--border)', marginLeft: 2 }}>
                {Object.keys(CURRENCY_META).map(code => (
                  <button
                    key={code}
                    onClick={() => setCurrency(code)}
                    style={{
                      padding: '5px 8px', borderRadius: 999, border: 'none', cursor: 'pointer',
                      fontSize: '0.75rem', fontWeight: 700, lineHeight: 1,
                      background: currency === code ? 'var(--accent)' : 'transparent',
                      color: currency === code ? '#fff' : 'var(--text-2)',
                      transition: 'all 0.14s',
                    }}
                  >
                    {code}
                  </button>
                ))}
              </div>

              {/* Avatar + dropdown */}
              <div ref={profileRef} style={{ position: 'relative', marginLeft: 4 }}>
                <button onClick={() => setProfileOpen(v => !v)}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 8px 5px 5px', borderRadius: 999, border: `1.5px solid ${profileOpen ? 'var(--accent)' : 'var(--border)'}`, background: profileOpen ? 'var(--accent-light)' : 'var(--surface)', cursor: 'pointer', transition: 'all 0.15s' }}
                  onMouseEnter={e => { if (!profileOpen) e.currentTarget.style.borderColor = 'var(--accent)'; }}
                  onMouseLeave={e => { if (!profileOpen) e.currentTarget.style.borderColor = 'var(--border)'; }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem', color: '#fff', flexShrink: 0 }}>{initials}</div>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-1)', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name?.split(' ')[0]}</span>
                  <ChevronDown size={13} style={{ color: 'var(--text-4)', transition: 'transform 0.2s', transform: profileOpen ? 'rotate(180deg)' : 'rotate(0)' }} />
                </button>
                <AnimatePresence>
                  {profileOpen && <ProfileDropdown user={user} onClose={() => setProfileOpen(false)} />}
                </AnimatePresence>
              </div>
            </div>

            {/* ── MOBILE ONLY: search + cart + hamburger ── */}
            <div className="nb-mobile" style={{ alignItems: 'center', gap: 4, marginLeft: 'auto', flexShrink: 0 }}>
              <button onClick={() => setSearchOpen(true)}
                style={{ width: 38, height: 38, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'transparent', color: 'var(--text-2)', cursor: 'pointer' }}>
                <Search size={19} />
              </button>
              <button onClick={onCartOpen}
                style={{ width: 38, height: 38, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', background: 'transparent', color: 'var(--text-2)', cursor: 'pointer' }}>
                <ShoppingCart size={19} />
              </button>
              <button onClick={() => setMobileOpen(v => !v)}
                style={{ width: 38, height: 38, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1.5px solid var(--border)', background: 'transparent', color: 'var(--text-2)', cursor: 'pointer' }}>
                {mobileOpen ? <X size={19} /> : <Menu size={19} />}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* ══════════════════════════════
          MOBILE DRAWER (slides from right)
      ══════════════════════════════ */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)', zIndex: 49 }}
              onClick={() => setMobileOpen(false)} />

            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              style={{ position: 'fixed', top: 0, right: 0, bottom: 0, width: 'min(300px, 88vw)', background: 'var(--surface)', borderLeft: '1px solid var(--border)', zIndex: 50, display: 'flex', flexDirection: 'column', boxShadow: '-8px 0 40px rgba(0,0,0,0.12)' }}>

              {/* Drawer header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '18px 20px', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), #7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.875rem', color: '#fff' }}>{initials}</div>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>{user?.name}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-4)' }}>{user?.email}</p>
                  </div>
                </div>
                <button onClick={() => setMobileOpen(false)} style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid var(--border)', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={15} style={{ color: 'var(--text-3)' }} />
                </button>
              </div>

              {/* Nav links */}
              <nav style={{ flex: 1, overflowY: 'auto', padding: '10px' }}>
                {NAV.map(({ to, label, icon: Icon, exact }) => (
                  <Link key={to} to={to} onClick={() => setMobileOpen(false)}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 12px', borderRadius: 12, textDecoration: 'none', marginBottom: 3, transition: 'background 0.12s', background: isActive(to, exact) ? 'var(--accent-light)' : 'transparent', color: isActive(to, exact) ? 'var(--accent)' : 'var(--text-2)', fontWeight: isActive(to, exact) ? 600 : 500, fontSize: '0.9375rem' }}
                    onMouseEnter={e => { if (!isActive(to, exact)) e.currentTarget.style.background = 'var(--surface-3)'; }}
                    onMouseLeave={e => { if (!isActive(to, exact)) e.currentTarget.style.background = 'transparent'; }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: isActive(to, exact) ? 'var(--accent)' : 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon size={16} style={{ color: isActive(to, exact) ? '#fff' : 'var(--text-3)' }} />
                    </div>
                    {label}
                  </Link>
                ))}

                {/* Profile shortcut */}
                <Link to="/profile" onClick={() => setMobileOpen(false)}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 12px', borderRadius: 12, textDecoration: 'none', marginBottom: 3, background: 'transparent', color: 'var(--text-2)', fontWeight: 500, fontSize: '0.9375rem' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <User size={16} style={{ color: 'var(--text-3)' }} />
                  </div>
                  My Profile
                </Link>

                <Link to="/wishlist" onClick={() => setMobileOpen(false)}
                  style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 12px', borderRadius: 12, textDecoration: 'none', marginBottom: 3, background: 'transparent', color: 'var(--text-2)', fontWeight: 500, fontSize: '0.9375rem' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: '#FEE2E2', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Heart size={16} style={{ color: '#DC2626' }} />
                  </div>
                  Wishlist {wishlist?.length > 0 && <span style={{ marginLeft: 'auto', padding: '1px 8px', borderRadius: 99, background: '#FEE2E2', color: '#DC2626', fontSize: '0.75rem', fontWeight: 700 }}>{wishlist.length}</span>}
                </Link>

                {user?.role === 'admin' && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '11px 12px', borderRadius: 12, textDecoration: 'none', marginBottom: 3, background: 'transparent', color: 'var(--text-2)', fontWeight: 500, fontSize: '0.9375rem' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-light)'; e.currentTarget.style.color = 'var(--accent)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-2)'; }}>
                    <div style={{ width: 34, height: 34, borderRadius: 10, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Shield size={16} style={{ color: 'var(--accent)' }} />
                    </div>
                    Admin Console
                  </Link>
                )}
              </nav>

              {/* Footer: currency + theme + logout */}
              <div style={{ padding: '12px 14px', borderTop: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
                  {Object.keys(CURRENCY_META).map(code => (
                    <button key={code} onClick={() => setCurrency(code)}
                      style={{ padding: '5px 11px', borderRadius: 999, fontSize: '0.8125rem', fontWeight: 600, border: 'none', cursor: 'pointer', background: currency === code ? 'var(--accent)' : 'var(--surface-3)', color: currency === code ? '#fff' : 'var(--text-2)', transition: 'all 0.14s' }}>
                      {code}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <ThemeToggle />
                  <button onClick={() => { logout(); nav('/login'); setMobileOpen(false); }}
                    style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '9px 16px', borderRadius: 10, background: '#FEE2E2', color: '#DC2626', border: 'none', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 700 }}>
                    <LogOut size={14} /> Sign Out
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
