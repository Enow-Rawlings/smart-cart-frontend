import { useState, useEffect } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { useDarkMode } from '../hooks/useDarkMode';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Package, ShoppingCart, Users, Tag, Percent,
  Settings, LogOut, Star, MessageCircle, ChevronRight, Sparkles,
  Sun, Moon, PanelLeftClose, PanelLeft, Menu, X,
} from 'lucide-react';

const NAV = [
  { to: '/admin',             label: 'Dashboard',  icon: LayoutDashboard, end: true },
  { to: '/admin/products',    label: 'Products',   icon: Package },
  { to: '/admin/categories',  label: 'Categories', icon: Tag },
  { to: '/admin/orders',      label: 'Orders',     icon: ShoppingCart },
  { to: '/admin/users',       label: 'Users',      icon: Users },
  { to: '/admin/promotions',  label: 'Promotions', icon: Percent },
  { to: '/admin/featured',    label: 'Featured',   icon: Star },
  { to: '/admin/messages',    label: 'Messages',   icon: MessageCircle },
  { to: '/admin/settings',    label: 'Settings',   icon: Settings },
];

/* ── Sidebar inner content (shared between desktop + mobile drawer) ── */
function SidebarContent({ collapsed, onNavClick, user, dark, setDark, logout, navigate }) {
  const { settings } = useSettings();

  return (
    <>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 14px', borderBottom: '1px solid var(--border)', minHeight: 58, flexShrink: 0 }}>
        <div style={{ width: 30, height: 30, borderRadius: 9, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Sparkles size={14} color="#fff" />
        </div>
        {!collapsed && (
          <div style={{ overflow: 'hidden' }}>
            <p style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--text-1)', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
              {settings.siteName || 'SmartCart'}
            </p>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-4)' }}>Admin Console</p>
          </div>
        )}
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}
            onClick={onNavClick}
            title={collapsed ? label : undefined}
            style={{ textDecoration: 'none' }}>
            {({ isActive }) => (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: collapsed ? '10px' : '10px 12px',
                borderRadius: 10, marginBottom: 2, cursor: 'pointer',
                background: isActive ? 'var(--accent-light)' : 'transparent',
                color: isActive ? 'var(--accent)' : 'var(--text-3)',
                fontWeight: isActive ? 700 : 500,
                transition: 'all 0.12s',
                justifyContent: collapsed ? 'center' : 'flex-start',
              }}
              onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--text-1)'; } }}
              onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-3)'; } }}>
                <Icon size={16} style={{ flexShrink: 0 }} />
                {!collapsed && <span style={{ fontSize: '0.875rem', whiteSpace: 'nowrap', flex: 1 }}>{label}</span>}
                {!collapsed && isActive && <ChevronRight size={12} style={{ opacity: 0.5, flexShrink: 0 }} />}
              </div>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div style={{ padding: '8px', borderTop: '1px solid var(--border)', flexShrink: 0 }}>
        {/* User card — only when expanded */}
        {!collapsed && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, background: 'var(--surface-3)', marginBottom: 4 }}>
            <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.75rem', color: '#fff', flexShrink: 0 }}>
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</p>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-4)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</p>
            </div>
          </div>
        )}

        {/* Dark mode */}
        <button onClick={() => setDark(d => !d)}
          title={collapsed ? (dark ? 'Light mode' : 'Dark mode') : undefined}
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: collapsed ? '10px' : '10px 12px', borderRadius: 10, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-3)', marginBottom: 2, justifyContent: collapsed ? 'center' : 'flex-start', fontFamily: 'inherit', transition: 'all 0.12s' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--text-1)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-3)'; }}>
          {dark ? <Sun size={16} style={{ flexShrink: 0 }} /> : <Moon size={16} style={{ flexShrink: 0 }} />}
          {!collapsed && <span style={{ fontSize: '0.875rem' }}>{dark ? 'Light mode' : 'Dark mode'}</span>}
        </button>

        {/* Logout */}
        <button onClick={() => { logout(); navigate('/login'); }}
          title={collapsed ? 'Sign Out' : undefined}
          style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: collapsed ? '10px' : '10px 12px', borderRadius: 10, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-3)', justifyContent: collapsed ? 'center' : 'flex-start', fontFamily: 'inherit', transition: 'all 0.12s' }}
          onMouseEnter={e => { e.currentTarget.style.background = '#FEE2E2'; e.currentTarget.style.color = '#DC2626'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--text-3)'; }}>
          <LogOut size={16} style={{ flexShrink: 0 }} />
          {!collapsed && <span style={{ fontSize: '0.875rem' }}>Sign Out</span>}
        </button>
      </div>
    </>
  );
}

export default function AdminLayout({ children }) {
  const { logout, user }  = useAuth();
  const navigate          = useNavigate();
  const location          = useLocation();
  const [dark, setDark]   = useDarkMode();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  // Close on resize to desktop
  useEffect(() => {
    const fn = () => { if (window.innerWidth >= 768) setMobileOpen(false); };
    window.addEventListener('resize', fn);
    return () => window.removeEventListener('resize', fn);
  }, []);

  const W = collapsed ? 64 : 220;
  const sharedProps = { user, dark, setDark, logout, navigate };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)' }}>
      <style>{`
        @media (max-width: 767px) {
          .admin-desktop-sidebar { display: none !important; }
          .admin-mobile-topbar   { display: flex !important; }
          .admin-main            { padding-top: 56px !important; }
        }
        @media (min-width: 768px) {
          .admin-mobile-topbar { display: none !important; }
          .admin-main          { padding-top: 0 !important; }
        }
      `}</style>

      {/* ── Desktop sidebar ── */}
      <motion.aside
        className="admin-desktop-sidebar"
        animate={{ width: W }}
        transition={{ type: 'spring', stiffness: 360, damping: 34 }}
        style={{
          flexShrink: 0, display: 'flex', flexDirection: 'column',
          position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', zIndex: 30,
          background: 'var(--surface)', borderRight: '1px solid var(--border)',
          boxShadow: '2px 0 12px rgba(0,0,0,0.04)',
        }}>
        {/* Collapse toggle button */}
        <button
          onClick={() => setCollapsed(c => !c)}
          style={{ position: 'absolute', top: 16, right: 10, zIndex: 1, width: 26, height: 26, borderRadius: 7, border: '1px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-4)', transition: 'all 0.12s' }}
          onMouseEnter={e => { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--text-1)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'var(--surface)'; e.currentTarget.style.color = 'var(--text-4)'; }}>
          {collapsed ? <PanelLeft size={13} /> : <PanelLeftClose size={13} />}
        </button>
        <SidebarContent collapsed={collapsed} onNavClick={null} {...sharedProps} />
      </motion.aside>

      {/* ── Mobile top bar ── */}
      <div className="admin-mobile-topbar"
        style={{ display: 'none', position: 'fixed', top: 0, left: 0, right: 0, height: 56, zIndex: 40, background: 'var(--surface)', borderBottom: '1px solid var(--border)', alignItems: 'center', padding: '0 16px', gap: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
        <button onClick={() => setMobileOpen(true)}
          style={{ width: 36, height: 36, borderRadius: 9, border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-2)', flexShrink: 0 }}>
          <Menu size={18} />
        </button>
        <div style={{ width: 26, height: 26, borderRadius: 8, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Sparkles size={12} color="#fff" />
        </div>
        <span style={{ fontWeight: 800, fontSize: '0.9375rem', color: 'var(--text-1)', letterSpacing: '-0.02em' }}>
          Admin
        </span>
        {/* Dark mode on mobile top bar */}
        <button onClick={() => setDark(d => !d)}
          style={{ marginLeft: 'auto', width: 36, height: 36, borderRadius: 9, border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-2)' }}>
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      {/* ── Mobile drawer overlay + panel ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setMobileOpen(false)}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 49, backdropFilter: 'blur(2px)' }}
            />
            <motion.div
              initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
              style={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: 260, zIndex: 50, background: 'var(--surface)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', boxShadow: '4px 0 24px rgba(0,0,0,0.14)', overflowY: 'auto' }}>
              {/* Close button */}
              <button onClick={() => setMobileOpen(false)}
                style={{ position: 'absolute', top: 14, right: 12, width: 30, height: 30, borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)', zIndex: 1 }}>
                <X size={15} />
              </button>
              <SidebarContent collapsed={false} onNavClick={() => setMobileOpen(false)} {...sharedProps} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Main content ── */}
      <main className="admin-main" style={{ flex: 1, minWidth: 0, overflowX: 'hidden' }}>
        {children}
      </main>
    </div>
  );
}
