import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Brain, Zap, ShieldCheck, TrendingUp, Star } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ui/ThemeToggle';

/* ── Animated metric counter ── */
function Counter({ to, suffix = '' }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let frame = 0;
    const steps = 50;
    const id = setInterval(() => {
      frame++;
      setVal(Math.round((to / steps) * frame));
      if (frame >= steps) clearInterval(id);
    }, 24);
    return () => clearInterval(id);
  }, [to]);
  return <>{val}{suffix}</>;
}

/* ── Floating feature pill ── */
function Pill({ icon: Icon, label, style }) {
  return (
    <div style={{
      position: 'absolute',
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '10px 16px',
      background: 'rgba(255,255,255,0.07)',
      border: '1px solid rgba(255,255,255,0.14)',
      borderRadius: 99,
      backdropFilter: 'blur(12px)',
      ...style,
    }}>
      <Icon size={13} color="rgba(255,255,255,0.8)" />
      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255,255,255,0.8)', whiteSpace: 'nowrap' }}>
        {label}
      </span>
    </div>
  );
}

/* ── AI score card ── */
const SCORES = [
  { label: 'Personalised Picks',  pct: 94, color: '#818CF8' },
  { label: 'Purchase Accuracy',   pct: 87, color: '#34D399' },
  { label: 'Category Alignment',  pct: 91, color: '#F59E0B' },
];

export default function AuthLayout({ children }) {
  const { settings } = useSettings();
  const { isDark } = useTheme();
  const siteName = settings.siteName || 'SmartCart';

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      gridTemplateColumns: 'minmax(0,1fr)',
      background: 'var(--bg)',
    }}>
      <style>{`
        @media (min-width: 1024px) {
          .auth-grid { grid-template-columns: 520px 1fr !important; }
        }
        @media (max-width: 1023px) {
          .auth-left { display: none !important; }
        }
      `}</style>

      <div className="auth-grid" style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: 'minmax(0,1fr)',
      }}>

        {/* ══════════════════════════════════════
            LEFT PANEL
        ══════════════════════════════════════ */}
        <div className="auth-left" style={{
          position: 'relative',
          overflow: 'hidden',
          background: 'linear-gradient(155deg, #0A0910 0%, #110E1F 45%, #0D1520 100%)',
          display: 'flex',
          flexDirection: 'column',
          padding: '40px 44px',
        }}>

          {/* Gradient orbs */}
          <div style={{ position: 'absolute', top: '-15%', left: '-10%', width: 500, height: 500, borderRadius: '50%', background: 'rgba(108,71,255,0.22)', filter: 'blur(110px)', pointerEvents: 'none', zIndex: 0 }} />
          <div style={{ position: 'absolute', bottom: '5%', right: '-10%', width: 380, height: 380, borderRadius: '50%', background: 'rgba(16,185,129,0.14)', filter: 'blur(90px)', pointerEvents: 'none', zIndex: 0 }} />
          <div style={{ position: 'absolute', top: '40%', right: '5%', width: 260, height: 260, borderRadius: '50%', background: 'rgba(245,158,11,0.1)', filter: 'blur(80px)', pointerEvents: 'none', zIndex: 0 }} />

          {/* Dot grid */}
          <div style={{
            position: 'absolute', inset: 0, zIndex: 0, opacity: 0.18,
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.55) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            pointerEvents: 'none',
          }} />

          {/* ── Brand ── */}
          <div style={{ position: 'relative', zIndex: 1 }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
              <div style={{ width: 36, height: 36, borderRadius: 11, background: 'linear-gradient(135deg,#6C47FF,#9333EA)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={16} color="#fff" />
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.25rem', color: '#fff', letterSpacing: '-0.025em' }}>
                {siteName}
              </span>
            </Link>
          </div>

          {/* ── Centre content ── */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 36, position: 'relative', zIndex: 1, padding: '40px 0' }}>

            {/* Headline */}
            <div>
              <motion.p
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.4)', marginBottom: 16 }}>
                AI-Powered Marketplace
              </motion.p>
              <motion.h2
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.75rem, 3.2vw, 2.5rem)', fontWeight: 800, color: '#fff', letterSpacing: '-0.03em', lineHeight: 1.12, marginBottom: 18 }}>
                Intelligent shopping,{' '}
                <span style={{ background: 'linear-gradient(135deg,#818CF8,#34D399)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  personalised for you.
                </span>
              </motion.h2>
              <motion.p
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                transition={{ delay: 0.22, duration: 0.5 }}
                style={{ fontSize: '0.9375rem', color: 'rgba(255,255,255,0.45)', lineHeight: 1.7, maxWidth: 360 }}>
                An AI-powered marketplace that learns your taste from every interaction — powered by a real recommendation engine.
              </motion.p>
            </div>

            {/* AI score card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.28, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.09)', borderRadius: 20, padding: '24px 22px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#6C47FF,#9333EA)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Brain size={13} color="#fff" />
                  </div>
                  <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'rgba(255,255,255,0.85)' }}>Recommendation Engine</span>
                </div>
                <span style={{ fontSize: '0.6875rem', fontWeight: 700, background: 'rgba(108,71,255,0.25)', color: '#818CF8', border: '1px solid rgba(108,71,255,0.35)', padding: '3px 10px', borderRadius: 99 }}>
                  Live
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {SCORES.map(({ label, pct, color }, i) => (
                  <div key={label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                      <span style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.5)', fontWeight: 500 }}>{label}</span>
                      <span style={{ fontSize: '0.8125rem', fontWeight: 700, color }}>
                        <Counter to={pct} suffix="%" />
                      </span>
                    </div>
                    <div style={{ height: 5, background: 'rgba(255,255,255,0.08)', borderRadius: 99, overflow: 'hidden' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.4 + i * 0.1, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                        style={{ height: '100%', borderRadius: 99, background: `linear-gradient(90deg, ${color}99, ${color})` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Feature pills grid */}
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {[
                { icon: ShieldCheck, label: 'JWT Auth' },
                { icon: Brain,       label: 'AI Engine' },
                { icon: Zap,         label: 'Real-time' },
                { icon: TrendingUp,  label: 'Trending' },
                { icon: Star,        label: 'Rated' },
                { icon: Sparkles,    label: 'Smart Picks' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} style={{
                  display: 'flex', alignItems: 'center', gap: 7,
                  padding: '9px 12px',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.09)',
                  borderRadius: 12,
                }}>
                  <Icon size={13} color="rgba(255,255,255,0.6)" />
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255,255,255,0.6)' }}>{label}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── Bottom bar ── */}
          <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: 5 }}>
              {['bg-[#6C47FF]', 'bg-[#9333EA]', 'bg-[#34D399]'].map((_, i) => (
                <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: ['#6C47FF','#9333EA','#34D399'][i], opacity: 0.7 }} />
              ))}
            </div>
            <ThemeToggle />
          </div>
        </div>

        {/* ══════════════════════════════════════
            RIGHT PANEL — form
        ══════════════════════════════════════ */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'clamp(32px, 5vw, 64px) clamp(24px, 6vw, 80px)',
          minHeight: '100vh',
          overflowY: 'auto',
          background: 'var(--bg)',
        }}>
          {/* Mobile brand */}
          <div style={{ display: 'none' }} className="auth-mobile-brand">
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none', marginBottom: 40 }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg,#6C47FF,#9333EA)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Sparkles size={14} color="#fff" />
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.125rem', color: 'var(--accent)', letterSpacing: '-0.025em' }}>
                {siteName}
              </span>
            </Link>
          </div>
          <style>{`
            @media (max-width: 1023px) {
              .auth-mobile-brand { display: inline-flex !important; }
            }
          `}</style>

          <div style={{ width: '100%', maxWidth: 440 }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
