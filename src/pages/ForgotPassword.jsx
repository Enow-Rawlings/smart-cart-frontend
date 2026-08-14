import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2 } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout';
import { forgotPassword } from '../api/auth';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await forgotPassword(email);
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <AuthLayout>
        <div className="text-center">
          <CheckCircle2 size={40} className="mx-auto text-green-500 mb-4" />
          <h1 className="text-2xl font-bold text-slate-900">Check your email</h1>
          <p className="text-slate-500 mt-2">
            If an account exists for <span className="font-medium text-slate-700">{email}</span>, we've sent a link to reset your password. The link expires in 1 hour.
          </p>
          <Link to="/login" className="inline-block mt-6 text-primary font-semibold hover:underline">
            Back to Log In
          </Link>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold text-slate-900">Forgot Password?</h1>
      <p className="text-slate-500 mt-2 mb-8">Enter your email and we'll send you a reset link.</p>

      {error && <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-2">Email Address</label>
          <div className="relative">
            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full pl-11 pr-4 py-3 rounded-lg bg-slate-100 border border-transparent focus:border-primary focus:bg-white outline-none transition"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-lg bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold transition"
        >
          {loading ? 'Sending…' : 'Send Reset Link'}
        </button>
      </form>

      <p className="text-center text-slate-500 mt-8">
        <Link to="/login" className="text-primary font-semibold hover:underline">
          Back to Log In
        </Link>
      </p>
    </AuthLayout>
  );
}