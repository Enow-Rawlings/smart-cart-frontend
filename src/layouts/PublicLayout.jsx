/**
 * PublicLayout — used by all marketing / info pages (About, Careers, etc.)
 * Provides a sticky nav header and a consistent footer.
 */
import { Link, useLocation } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import ThemeToggle from '../components/ui/ThemeToggle';

const FOOTER_LINKS = {
  Company: [
    { label: 'About Us',  to: '/about' },
    { label: 'Careers',   to: '/careers' },
    { label: 'Press',     to: '/press' },
    { label: 'Blog',      to: '/blog' },
  ],
  Help: [
    { label: 'Help Center', to: '/help' },
    { label: 'Track Order', to: '/track-order' },
    { label: 'Contact Us',  to: '/contact-us' },
    { label: 'Privacy Policy', to: '/privacy-policy' },
  ],
  Platform: [
    { label: 'AI Engine',     to: '/about#ai' },
    { label: 'Analytics',     to: '/about#analytics' },
    { label: 'Multi-Currency',to: '/about#currency' },
    { label: 'Admin Console', to: '/admin' },
  ],
};

export default function PublicLayout({ children }) {
  const { settings } = useSettings();
  const siteName = settings.siteName || 'SmartCart';

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)', color: 'var(--text-1)' }}>

      {/* ── Header ── */}
      <header className="glass" style={{ position: 'sticky', top: 0, zIndex: 40 }}>
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <div style={{ display: 'flex', alignItems: 'center', height: 62, gap: 8 }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flexShrink: 0 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,var(--accent),#9333EA)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={14} color="#fff" />
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.125rem', letterSpacing: '-0.025em', color: 'var(--text-1)' }}>
                {siteName}
              </span>
            </Link>

            <div style={{ flex: 1 }} />

            <ThemeToggle />
            <Link to="/login"
              style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)', textDecoration: 'none', padding: '0 4px', transition: 'color 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
              onMouseLeave={e => e.currentTarget.style.color = 'var(--text-2)'}>
              Log in
            </Link>
            <Link to="/signup" className="btn btn-primary"
              style={{ padding: '9px 20px', fontSize: '0.875rem', borderRadius: 999, gap: 6, textDecoration: 'none' }}>
              Get Started <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </header>

      {/* ── Page content ── */}
      <main style={{ flex: 1 }}>{children}</main>

      {/* ── Footer ── */}
      <footer style={{ background: '#0A090F', padding: '72px 0 40px', borderTop: '1px solid rgba(255,255,255,0.06)', marginTop: 'auto' }}>
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 48, paddingBottom: 56, borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            {/* Brand */}
            <div style={{ gridColumn: 'span 1' }}>
              <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 14 }}>
                <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,var(--accent),#9333EA)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Sparkles size={12} color="#fff" />
                </div>
                <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem', color: '#fff', letterSpacing: '-0.02em' }}>
                  {siteName}
                </span>
              </Link>
              <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.38)', lineHeight: 1.7, marginBottom: 20 }}>
                An AI-powered marketplace that learns what you love.
              </p>
              <ThemeToggle />
            </div>

            {/* Link columns */}
            {Object.entries(FOOTER_LINKS).map(([title, links]) => (
              <div key={title}>
                <p style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.3)', marginBottom: 18 }}>
                  {title}
                </p>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {links.map(({ label, to }) => (
                    <li key={label}>
                      <Link to={to}
                        style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.48)', textDecoration: 'none', transition: 'color 0.15s' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#fff'}
                        onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.48)'}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div style={{ paddingTop: 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.22)' }}>
              © {new Date().getFullYear()} {siteName}. All rights reserved.
            </p>
            <div style={{ display: 'flex', gap: 24 }}>
              {[['Privacy Policy', '/privacy-policy'], ['Terms of Service', '/terms']].map(([l, to]) => (
                <Link key={l} to={to}
                  style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.28)', textDecoration: 'none', transition: 'color 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.65)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.28)'}>
                  {l}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
