import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { forgotPassword } from '../api/auth';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try { await forgotPassword(email); setSent(true); }
    catch (err) { setError(err.response?.data?.message || 'Something went wrong.'); }
    finally { setLoading(false); }
  };

  if (sent) return (
    <AuthLayout>
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.16,1,0.3,1] }} className="text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
          style={{ background: 'var(--green-bg)' }}>
          <CheckCircle2 size={30} style={{ color: 'var(--green)' }} />
        </div>
        <h1 className="heading-xl mb-2">Check your inbox</h1>
        <p className="body-md mb-6">
          If <strong style={{ color: 'var(--text-1)' }}>{email}</strong> has an account, we've sent a reset link. It expires in 1 hour.
        </p>
        <Link to="/login" className="btn btn-primary px-8">Back to Sign In</Link>
      </motion.div>
    </AuthLayout>
  );

  return (
    <AuthLayout>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: [0.16,1,0.3,1] }}>
        <Link to="/login" className="flex items-center gap-1.5 text-sm mb-7 transition-colors"
          style={{ color: 'var(--text-3)' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--text-1)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--text-3)'}>
          <ArrowLeft size={14} /> Back to Sign In
        </Link>
        <div className="mb-8">
          <h1 className="display-lg mb-2">Reset your password</h1>
          <p className="body-md">Enter your email and we'll send you a reset link.</p>
        </div>
        {error && (
          <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl mb-5 text-sm"
            style={{ background: 'var(--red-bg)', color: 'var(--red)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <span className="mt-0.5">⚠</span> {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="form-label">Email address</label>
            <div className="relative">
              <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-4)' }} />
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                placeholder="name@example.com" className="input-field pl-10" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
            {loading ? 'Sending…' : 'Send Reset Link'}
          </button>
        </form>
      </motion.div>
    </AuthLayout>
  );
}
