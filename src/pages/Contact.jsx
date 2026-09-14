import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageCircle, Send, Clock, CheckCircle2, XCircle,
  ChevronDown, ChevronUp, Mail, Phone, AlertCircle, Paperclip,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { Toast, useToast } from '../components/ui/Toast';
import { createMessage, getMyMessages } from '../api/contact';

/* ─────────────────────────────────────────
   STATUS CONFIG
───────────────────────────────────────── */
const STATUS = {
  open:      { label: 'Open',       icon: Clock,         bg: '#FEF3C7', color: '#D97706' },
  responded: { label: 'Responded',  icon: CheckCircle2,  bg: '#D1FAE5', color: '#059669' },
  closed:    { label: 'Closed',     icon: XCircle,       bg: '#F1F5F9', color: '#64748B' },
};

/* ─────────────────────────────────────────
   QUICK TOPICS
───────────────────────────────────────── */
const TOPICS = [
  'Order issue',
  'Wrong item received',
  'Refund request',
  'Product not delivered',
  'Billing question',
  'Technical issue',
  'General enquiry',
];

/* ─────────────────────────────────────────
   MESSAGE THREAD CARD
───────────────────────────────────────── */
function MessageCard({ m }) {
  const [open, setOpen] = useState(false);
  const s = STATUS[m.status] || STATUS.open;
  const Icon = s.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ borderRadius: 16, overflow: 'hidden', background: 'var(--surface)', border: `1px solid ${open ? 'var(--accent)' : 'var(--border)'}`, transition: 'border-color 0.2s' }}>

      {/* Header */}
      <button onClick={() => setOpen(v => !v)}
        style={{ width: '100%', padding: '16px 20px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Icon size={18} style={{ color: s.color }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', flex: 1, minWidth: 160 }}>{m.subject}</span>
              <span style={{ padding: '2px 10px', borderRadius: 99, background: s.bg, color: s.color, fontSize: '0.6875rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
                <Icon size={10} /> {s.label}
              </span>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)' }}>
              {new Date(m.createdAt).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </p>
          </div>
          {open ? <ChevronUp size={16} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 2 }} />
                 : <ChevronDown size={16} style={{ color: 'var(--text-4)', flexShrink: 0, marginTop: 2 }} />}
        </div>
      </button>

      {/* Body */}
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: [0.16,1,0.3,1] }}
            style={{ overflow: 'hidden', borderTop: '1px solid var(--border)' }}>
            <div style={{ padding: '20px 20px 24px' }}>

              {/* Customer message bubble */}
              <div style={{ background: 'var(--surface-3)', borderRadius: '14px 14px 14px 4px', padding: '14px 16px', marginBottom: m.adminResponse ? 16 : 0 }}>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-4)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Your message
                </p>
                <p style={{ fontSize: '0.9375rem', color: 'var(--text-2)', lineHeight: 1.7 }}>{m.message}</p>
              </div>

              {/* Admin reply bubble */}
              {m.adminResponse && (
                <div style={{ background: 'var(--accent-light)', border: '1px solid var(--accent-border)', borderRadius: '14px 14px 4px 14px', padding: '14px 16px', marginTop: 12 }}>
                  <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: 5 }}>
                    <CheckCircle2 size={12} /> Support response
                    {m.respondedAt && (
                      <span style={{ marginLeft: 4, fontWeight: 400, color: 'var(--text-4)', textTransform: 'none', letterSpacing: 0 }}>
                        · {new Date(m.respondedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </span>
                    )}
                  </p>
                  <p style={{ fontSize: '0.9375rem', color: 'var(--text-2)', lineHeight: 1.7 }}>{m.adminResponse}</p>
                </div>
              )}

              {m.status === 'open' && (
                <p style={{ marginTop: 12, fontSize: '0.8125rem', color: 'var(--text-4)', display: 'flex', alignItems: 'center', gap: 5 }}>
                  <Clock size={13} /> We typically respond within 24 hours.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ─────────────────────────────────────────
   SKELETON
───────────────────────────────────────── */
function MessageSkeleton() {
  return (
    <div style={{ borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)', padding: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 10, flexShrink: 0 }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="skeleton" style={{ height: 13, width: '55%', borderRadius: 6 }} />
          <div className="skeleton" style={{ height: 11, width: '30%', borderRadius: 6 }} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   CONTACT PAGE
───────────────────────────────────────── */
export default function Contact() {
  const [subject,     setSubject]     = useState('');
  const [messageText, setMessageText] = useState('');
  const [submitting,  setSubmitting]  = useState(false);
  const [messages,    setMessages]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [success,     setSuccess]     = useState(false);
  const { message: toast, show: showToast } = useToast();

  const load = () => {
    setLoading(true);
    getMyMessages().then(d => setMessages(d.messages)).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const handleTopic = topic => setSubject(topic);

  const handleSubmit = async e => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createMessage(subject, messageText);
      setSubject(''); setMessageText('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 4000);
      showToast("Message sent — we'll reply within 24 hours");
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not send message', 'error');
    } finally { setSubmitting(false); }
  };

  return (
    <AppShell>
      <Toast message={toast} />
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>

        {/* ── PAGE HEADER ── */}
        <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '32px 0 28px' }}>
          <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 24px' }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.5rem,3vw,2rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 6 }}>
              Support
            </h1>
            <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)' }}>
              Send us a message and we'll get back to you within 24 hours.
            </p>
          </div>
        </div>

        <div style={{ maxWidth: 900, margin: '0 auto', padding: '32px 24px 60px' }}>

          {/* ── TWO-COLUMN LAYOUT ── */}
          <style>{`@media(max-width:767px){.contact-grid{grid-template-columns:1fr!important}.contact-grid>*:last-child{display:none}}`}</style>
          <div className="contact-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 28, marginBottom: 48, alignItems: 'flex-start' }}>

            {/* ── NEW MESSAGE FORM ── */}
            <div>
              <motion.div
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16,1,0.3,1] }}
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, overflow: 'hidden' }}>

                <div style={{ padding: '22px 24px', borderBottom: '1px solid var(--border)' }}>
                  <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.01em' }}>
                    New message
                  </h2>
                </div>

                <form onSubmit={handleSubmit} style={{ padding: '24px' }}>

                  {/* Quick topics */}
                  <div style={{ marginBottom: 20 }}>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 10 }}>
                      What's this about?
                    </label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {TOPICS.map(t => (
                        <button type="button" key={t} onClick={() => handleTopic(t)}
                          style={{
                            padding: '7px 14px', borderRadius: 999, fontSize: '0.8125rem', fontWeight: 500,
                            border: `1.5px solid ${subject === t ? 'var(--accent)' : 'var(--border)'}`,
                            background: subject === t ? 'var(--accent)' : 'var(--surface)',
                            color: subject === t ? '#fff' : 'var(--text-2)',
                            cursor: 'pointer', transition: 'all 0.15s',
                          }}>
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Subject input (if custom) */}
                  <div style={{ marginBottom: 18 }}>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 7 }}>
                      Subject
                    </label>
                    <input type="text" required value={subject} onChange={e => setSubject(e.target.value)}
                      placeholder="e.g. My order hasn't arrived"
                      style={{ width: '100%', height: 44, padding: '0 14px', border: '1.5px solid var(--border)', borderRadius: 12, background: 'var(--surface)', fontSize: '0.9375rem', color: 'var(--text-1)', outline: 'none', transition: 'border-color 0.15s' }}
                      onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                      onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                  </div>

                  {/* Message textarea */}
                  <div style={{ marginBottom: 22 }}>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 7 }}>
                      Message
                    </label>
                    <textarea required rows={5} value={messageText} onChange={e => setMessageText(e.target.value)}
                      placeholder="Describe your issue in as much detail as possible…"
                      style={{ width: '100%', padding: '12px 14px', border: '1.5px solid var(--border)', borderRadius: 12, background: 'var(--surface)', fontSize: '0.9375rem', color: 'var(--text-1)', outline: 'none', transition: 'border-color 0.15s', resize: 'vertical', minHeight: 120, lineHeight: 1.6, fontFamily: 'inherit' }}
                      onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                      onBlur={e => e.target.style.borderColor = 'var(--border)'} />
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                    {success ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px', background: '#D1FAE5', borderRadius: 10, flex: 1 }}>
                        <CheckCircle2 size={16} style={{ color: '#059669' }} />
                        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#059669' }}>Message sent successfully!</span>
                      </div>
                    ) : (
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Clock size={12} /> We reply within 24 hours
                      </p>
                    )}
                    <button type="submit" disabled={submitting}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 7,
                        padding: '11px 22px', background: 'var(--accent)', color: '#fff',
                        border: 'none', borderRadius: 12, fontWeight: 700, fontSize: '0.9375rem',
                        cursor: submitting ? 'not-allowed' : 'pointer', opacity: submitting ? 0.7 : 1,
                        flexShrink: 0,
                      }}>
                      {submitting
                        ? <><svg className="animate-spin" width={15} height={15} fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"/></svg>Sending…</>
                        : <><Send size={15} /> Send Message</>
                      }
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>

            {/* ── RIGHT SIDEBAR — contact info ── */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, padding: '22px' }}>
                <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 16 }}>Contact us directly</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[
                    { icon: Mail,    label: 'Email', value: 'support@smartcart.app' },
                    { icon: Clock,   label: 'Hours', value: 'Mon–Fri, 9am–6pm GMT' },
                    { icon: MessageCircle, label: 'Response', value: 'Within 24 hours' },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                      <div style={{ width: 34, height: 34, borderRadius: 9, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Icon size={15} style={{ color: 'var(--accent)' }} />
                      </div>
                      <div>
                        <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>{label}</p>
                        <p style={{ fontSize: '0.875rem', color: 'var(--text-2)', fontWeight: 500 }}>{value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Alert */}
              <div style={{ background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 14, padding: '16px' }}>
                <div style={{ display: 'flex', gap: 10 }}>
                  <AlertCircle size={17} style={{ color: '#D97706', flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <p style={{ fontSize: '0.875rem', fontWeight: 700, color: '#92400E', marginBottom: 4 }}>For urgent issues</p>
                    <p style={{ fontSize: '0.8125rem', color: '#B45309', lineHeight: 1.6 }}>
                      If your order involves a safety concern or fraudulent activity, email us directly at{' '}
                      <a href="mailto:urgent@smartcart.app" style={{ color: '#D97706', textDecoration: 'none', fontWeight: 600 }}>
                        urgent@smartcart.app
                      </a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── MESSAGE HISTORY ── */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text-1)', fontFamily: 'var(--font-display)', letterSpacing: '-0.015em' }}>
                Your Messages
              </h2>
              {messages.length > 0 && (
                <span style={{ fontSize: '0.875rem', color: 'var(--text-4)' }}>{messages.length} thread{messages.length !== 1 ? 's' : ''}</span>
              )}
            </div>

            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[1,2].map(i => <MessageSkeleton key={i} />)}
              </div>
            ) : messages.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 24px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16 }}>
                <MessageCircle size={32} style={{ color: 'var(--text-4)', margin: '0 auto 12px' }} />
                <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)' }}>No messages yet.</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginTop: 4 }}>Your support threads will appear here.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {messages.map(m => <MessageCard key={m._id} m={m} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
