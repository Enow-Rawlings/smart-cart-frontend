import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, Send, CheckCircle2, Clock } from 'lucide-react';
import Navbar from '../components/Navbar';
import Toast from '../components/Toast';
import { SkeletonBlock } from '../components/Skeleton';
import { createMessage, getMyMessages } from '../api/contact';

const STATUS_STYLE = {
  open: { label: 'Awaiting response', icon: Clock, style: 'bg-amber-100 text-amber-700' },
  responded: { label: 'Responded', icon: CheckCircle2, style: 'bg-green-100 text-green-700' },
  closed: { label: 'Closed', icon: CheckCircle2, style: 'bg-slate-100 text-slate-500' },
};

export default function Contact() {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  const loadMessages = () => {
    setLoading(true);
    getMyMessages().then((data) => setMessages(data.messages)).finally(() => setLoading(false));
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createMessage(subject, message);
      setSubject('');
      setMessage('');
      setToast('Message sent — we\'ll get back to you soon');
      setTimeout(() => setToast(''), 2500);
      loadMessages();
    } catch (err) {
      setToast(err.response?.data?.message || 'Could not send message');
      setTimeout(() => setToast(''), 2500);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <Toast message={toast} />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900">Contact Support</h1>
        <p className="text-slate-500 mt-1 mb-8">Have an issue with a product or order? Send us a message.</p>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 mb-10">
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Subject</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Item arrived damaged"
              className="w-full px-4 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary"
            />
          </div>
          <div className="mb-5">
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1.5">Message</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your issue in detail…"
              className="w-full px-4 py-2.5 rounded-lg bg-slate-100 outline-none focus:ring-2 ring-primary resize-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold text-sm transition"
          >
            <Send size={15} />
            {submitting ? 'Sending…' : 'Send Message'}
          </button>
        </form>

        <h2 className="text-lg font-bold text-slate-900 mb-4">Your Messages</h2>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => <SkeletonBlock key={i} className="h-20 w-full rounded-2xl" />)}
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12 text-slate-400">
            <MessageCircle size={32} className="mx-auto mb-3 text-slate-300" />
            No messages yet.
          </div>
        ) : (
          <motion.div className="space-y-4" initial="hidden" animate="visible" variants={{ visible: { transition: { staggerChildren: 0.06 } } }}>
            {messages.map((m) => {
              const status = STATUS_STYLE[m.status];
              const StatusIcon = status.icon;
              return (
                <motion.div
                  key={m._id}
                  variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                  className="bg-white rounded-2xl border border-slate-200 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-slate-900">{m.subject}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {new Date(m.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${status.style}`}>
                      <StatusIcon size={12} />
                      {status.label}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 mt-3">{m.message}</p>

                  {m.adminResponse && (
                    <div className="mt-4 bg-slate-50 rounded-xl p-4 border-l-2 border-primary">
                      <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-1">Support Response</p>
                      <p className="text-sm text-slate-700">{m.adminResponse}</p>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </div>
  );
}