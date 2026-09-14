import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, CheckCircle2 } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { resetPassword } from '../api/auth';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) return setError('Passwords do not match.');
    if (password.length < 6) return setError('Password must be at least 6 characters.');
    setLoading(true);
    try {
      await resetPassword(token, password);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) { setError(err.response?.data?.message || 'Could not reset password. Link may have expired.'); }
    finally { setLoading(false); }
  };

  if (success) return (
    <AuthLayout>
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.22, ease: [0.16,1,0.3,1] }} className="text-center">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
          style={{ background: 'var(--green-bg)' }}>
          <CheckCircle2 size={30} style={{ color: 'var(--green)' }} />
        </div>
        <h1 className="heading-xl mb-2">Password updated!</h1>
        <p className="body-md">Redirecting you to sign in…</p>
      </motion.div>
    </AuthLayout>
  );

  return (
    <AuthLayout>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: [0.16,1,0.3,1] }}>
        <div className="mb-8">
          <h1 className="display-lg mb-2">Set a new password</h1>
          <p className="body-md">Choose a strong password for your account.</p>
        </div>
        {error && (
          <div className="flex items-start gap-2.5 px-4 py-3 rounded-xl mb-5 text-sm"
            style={{ background: 'var(--red-bg)', color: 'var(--red)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <span className="mt-0.5">⚠</span> {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          {[['New password', password, setPassword], ['Confirm password', confirm, setConfirm]].map(([lbl, val, setter]) => (
            <div key={lbl}>
              <label className="form-label">{lbl}</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-4)' }} />
                <input type="password" required minLength={6} value={val} onChange={e => setter(e.target.value)}
                  placeholder="••••••••" className="input-field pl-10" />
              </div>
            </div>
          ))}
          <button type="submit" disabled={loading} className="btn btn-primary btn-lg w-full">
            {loading ? 'Resetting…' : 'Reset Password'}
          </button>
        </form>
        <p className="text-center text-sm mt-6" style={{ color: 'var(--text-3)' }}>
          <Link to="/login" className="font-semibold" style={{ color: 'var(--accent)' }}>Back to Sign In</Link>
        </p>
      </motion.div>
    </AuthLayout>
  );
}
