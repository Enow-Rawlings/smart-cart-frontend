import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Home, Search, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NotFound() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 24px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>

      {/* Background orbs */}
      <div style={{ position: 'absolute', top: '-15%', right: '-5%', width: 480, height: 480, borderRadius: '50%', background: 'rgba(108,71,255,0.07)', filter: 'blur(100px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: 360, height: 360, borderRadius: '50%', background: 'rgba(245,158,11,0.06)', filter: 'blur(90px)', pointerEvents: 'none' }} />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        style={{ maxWidth: 500, position: 'relative', zIndex: 1 }}
      >
        {/* Large 404 */}
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginBottom: 24 }}
        >
          <p style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 900,
            fontSize: 'clamp(5rem, 18vw, 10rem)',
            letterSpacing: '-0.06em',
            lineHeight: 1,
            background: 'linear-gradient(135deg, var(--accent) 0%, #9333EA 50%, var(--amber) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            userSelect: 'none',
          }}>
            404
          </p>
        </motion.div>

        {/* Icon */}
        <div style={{ width: 72, height: 72, borderRadius: 22, background: 'var(--surface)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', boxShadow: 'var(--shadow-md)' }}>
          <ShoppingBag size={32} style={{ color: 'var(--text-4)' }} />
        </div>

        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.5rem,4vw,2rem)', letterSpacing: '-0.03em', color: 'var(--text-1)', marginBottom: 12 }}>
          Page not found
        </h1>
        <p style={{ fontSize: '1rem', color: 'var(--text-3)', lineHeight: 1.75, marginBottom: 36 }}>
          The page you're looking for doesn't exist, was moved, or never existed.
          Let's get you back on track.
        </p>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 40 }}>
          <button onClick={() => navigate(-1)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '11px 22px', background: 'var(--surface)', border: '1.5px solid var(--border)', borderRadius: 999, fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-2)', cursor: 'pointer', transition: 'all 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}
          >
            <ArrowLeft size={16} /> Go Back
          </button>

          <Link to={user ? '/' : '/'}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '11px 22px', background: 'var(--accent)', color: '#fff', borderRadius: 999, fontWeight: 700, fontSize: '0.9375rem', textDecoration: 'none', transition: 'background 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
          >
            <Home size={16} /> Go Home
          </Link>

          <Link to="/shop"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '11px 22px', background: 'var(--surface-3)', border: '1.5px solid var(--border)', color: 'var(--text-2)', borderRadius: 999, fontWeight: 700, fontSize: '0.9375rem', textDecoration: 'none', transition: 'all 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}
          >
            <Search size={16} /> Browse Shop
          </Link>
        </div>

        {/* Popular links */}
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 28 }}>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginBottom: 14 }}>Popular pages</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            {[
              [user ? '/orders' : '/signup', user ? 'My Orders' : 'Sign Up'],
              ['/shop',    'Shop'],
              ['/contact', 'Support'],
              ['/about',   'About'],
            ].map(([to, label]) => (
              <Link key={to} to={to}
                style={{ padding: '6px 16px', borderRadius: 999, background: 'var(--surface)', border: '1px solid var(--border)', fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-2)', textDecoration: 'none', transition: 'all 0.12s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.background = 'var(--accent-light)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; e.currentTarget.style.background = 'var(--surface)'; }}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
