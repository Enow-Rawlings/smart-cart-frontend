import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthLayout from '../layouts/AuthLayout';

const Spinner = () => (
  <svg className="animate-spin" width={18} height={18} fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
  </svg>
);

const getStrength = (p) => {
  if (!p)        return null;
  if (p.length < 6)  return { label: 'Too short',  pct: 18,  color: 'var(--rose)',    bars: 1 };
  if (p.length < 8)  return { label: 'Weak',        pct: 40,  color: 'var(--amber)',   bars: 2 };
  if (/[A-Z]/.test(p) && /[0-9]/.test(p) && p.length >= 10)
                     return { label: 'Strong',      pct: 100, color: 'var(--emerald)', bars: 4 };
  if (/[A-Z]/.test(p) || /[0-9]/.test(p))
                     return { label: 'Good',         pct: 72,  color: 'var(--accent)',  bars: 3 };
  return               { label: 'Fair',         pct: 55,  color: 'var(--amber)',   bars: 2 };
};

export default function Signup() {
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [show,     setShow]     = useState(false);
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);
  const { register } = useAuth();
  const navigate     = useNavigate();
  const strength     = getStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/onboarding');
    } catch (err) {
      setError(err.response?.data?.message || 'Sign up failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const InputWrapper = ({ label, children }) => (
    <div style={{ marginBottom: 18 }}>
      <label style={{
        display: 'block', fontSize: '0.8125rem', fontWeight: 600,
        color: 'var(--text-2)', marginBottom: 7,
      }}>
        {label}
      </label>
      {children}
    </div>
  );

  return (
    <AuthLayout>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Heading */}
        <div style={{ marginBottom: 32 }}>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: 'clamp(1.75rem, 3vw, 2.25rem)',
            letterSpacing: '-0.03em',
            color: 'var(--text-1)',
            marginBottom: 10,
            lineHeight: 1.1,
          }}>
            Create your account
          </h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-3)', lineHeight: 1.6 }}>
            Join SmartCart and get personalised picks from your first visit.
          </p>
        </div>

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              display: 'flex', alignItems: 'flex-start', gap: 10,
              padding: '12px 16px', borderRadius: 12, marginBottom: 24,
              fontSize: '0.875rem', lineHeight: 1.5,
              background: 'var(--rose-light)',
              color: 'var(--rose)',
              border: '1px solid rgba(244,63,94,0.25)',
            }}
          >
            <span style={{ flexShrink: 0, marginTop: 1 }}>⚠</span>
            {error}
          </motion.div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>

          {/* Full name */}
          <InputWrapper label="Full name">
            <div style={{ position: 'relative' }}>
              <User size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', pointerEvents: 'none' }} />
              <input
                type="text" required value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Okia Manfred"
                className="input-field" style={{ paddingLeft: 42 }}
              />
            </div>
          </InputWrapper>

          {/* Email */}
          <InputWrapper label="Email address">
            <div style={{ position: 'relative' }}>
              <Mail size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', pointerEvents: 'none' }} />
              <input
                type="email" required value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@gmail.com"
                className="input-field" style={{ paddingLeft: 42 }}
              />
            </div>
          </InputWrapper>

          {/* Password */}
          <InputWrapper label="Password">
            <div style={{ position: 'relative' }}>
              <Lock size={15} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', pointerEvents: 'none' }} />
              <input
                type={show ? 'text' : 'password'} required minLength={6}
                value={password} onChange={e => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="input-field" style={{ paddingLeft: 42, paddingRight: 44 }}
              />
              <button
                type="button" onClick={() => setShow(v => !v)}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-4)', display: 'flex', alignItems: 'center', padding: 0, transition: 'color 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--text-1)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--text-4)'}
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            {/* Strength indicator */}
            {strength && (
              <div style={{ marginTop: 10 }}>
                {/* 4 segment bars */}
                <div style={{ display: 'flex', gap: 4, marginBottom: 6 }}>
                  {[1, 2, 3, 4].map(n => (
                    <div key={n} style={{
                      flex: 1, height: 4, borderRadius: 99,
                      background: n <= strength.bars ? strength.color : 'var(--border)',
                      transition: 'background 0.3s',
                    }} />
                  ))}
                </div>
                <p style={{ fontSize: '0.75rem', fontWeight: 600, color: strength.color }}>
                  {strength.label}
                </p>
              </div>
            )}
          </InputWrapper>

          {/* What you get */}
          <div style={{ background: 'var(--accent-light)', border: '1px solid var(--accent-border)', borderRadius: 12, padding: '14px 16px', marginBottom: 4 }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)', marginBottom: 8, letterSpacing: '0.02em', textTransform: 'uppercase' }}>
              What you get for free
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {['AI-powered product recommendations', 'Personal insights dashboard', 'Multi-currency shopping'].map(item => (
                <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <CheckCircle2 size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                  <span style={{ fontSize: '0.8125rem', color: 'var(--text-2)' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 24, padding: '14px 24px', fontSize: '0.9375rem', borderRadius: 12, gap: 8, justifyContent: 'center' }}
          >
            {loading ? <><Spinner /> Creating account…</> : <>Create Account <ArrowRight size={17} /></>}
          </button>
        </form>

        {/* Divider */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '24px 0' }}>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          <span style={{ fontSize: '0.8125rem', color: 'var(--text-4)', flexShrink: 0 }}>or</span>
          <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        </div>

        {/* Login link */}
        <p style={{ textAlign: 'center', fontSize: '0.9375rem', color: 'var(--text-3)' }}>
          Already have an account?{' '}
          <Link
            to="/login"
            style={{ fontWeight: 700, color: 'var(--accent)', textDecoration: 'none' }}
            onMouseEnter={e => e.currentTarget.style.textDecoration = 'underline'}
            onMouseLeave={e => e.currentTarget.style.textDecoration = 'none'}
          >
            Sign in
          </Link>
        </p>

        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-4)', marginTop: 20, lineHeight: 1.6 }}>
          By creating an account you agree to our{' '}
          <Link to="/privacy-policy" style={{ color: 'var(--text-3)', textDecoration: 'underline' }}>Privacy Policy</Link>
          {' '}and{' '}
          <Link to="/terms" style={{ color: 'var(--text-3)', textDecoration: 'underline' }}>Terms of Service</Link>.
        </p>
      </motion.div>
    </AuthLayout>
  );
}
