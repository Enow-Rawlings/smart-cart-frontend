import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, MessageCircle, Clock, CheckCircle2, Send } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1], delay },
});

const CHANNELS = [
  { icon: Mail,           title: 'Email us',        sub: 'hello@smartcart.app',      note: 'Response within 24 h' },
  { icon: MessageCircle,  title: 'Live chat',        sub: 'Available in the app',     note: 'For signed-in users' },
  { icon: Clock,          title: 'Business hours',  sub: 'Mon–Fri, 9 am–6 pm GMT',   note: 'We reply on weekends too' },
];

export default function ContactUs() {
  const [form, setForm]       = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSent]  = useState(false);
  const [loading, setLoading] = useState(false);

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 900)); // simulated send
    setSent(true);
    setLoading(false);
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section style={{ padding: '100px 0 72px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-15%', right: '-5%', width: 480, height: 480, borderRadius: '50%', background: 'rgba(108,71,255,0.08)', filter: 'blur(110px)', pointerEvents: 'none' }} />
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <motion.div {...inView()}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 999, background: 'var(--accent-light)', color: 'var(--accent)', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.05em', textTransform: 'uppercase', border: '1px solid var(--accent-border)', marginBottom: 28 }}>
              <MessageCircle size={11} /> Get in touch
            </span>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(2.5rem,5vw,4rem)', letterSpacing: '-0.04em', lineHeight: 1.05, color: 'var(--text-1)', maxWidth: 600, marginBottom: 20 }}>
              We'd love to{' '}
              <span style={{ background: 'linear-gradient(135deg,var(--accent),#9333EA)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                hear from you.
              </span>
            </h1>
            <p style={{ fontSize: '1.125rem', color: 'var(--text-3)', lineHeight: 1.75, maxWidth: 520 }}>
              Whether you have a question, a partnership enquiry, or just want to share feedback — drop us a message.
            </p>
          </motion.div>
        </div>
      </section>

      <section style={{ padding: '0 0 100px', borderTop: '1px solid var(--border)' }}>
        <div className="page-container" style={{ maxWidth: 1200, paddingTop: 72 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.6fr', gap: 72, alignItems: 'flex-start' }}>

            {/* Left: channels */}
            <div>
              <motion.div {...inView()} style={{ marginBottom: 48 }}>
                <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 14 }}>Contact channels</p>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.75rem', letterSpacing: '-0.025em', color: 'var(--text-1)' }}>
                  Choose how to reach us
                </h2>
              </motion.div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {CHANNELS.map(({ icon: Icon, title, sub, note }, i) => (
                  <motion.div key={title} {...inView(i * 0.08)}
                    style={{ display: 'flex', alignItems: 'flex-start', gap: 16, padding: '22px 24px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Icon size={19} style={{ color: 'var(--accent)' }} />
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', marginBottom: 3 }}>{title}</p>
                      <p style={{ fontSize: '0.875rem', color: 'var(--accent)', fontWeight: 600, marginBottom: 3 }}>{sub}</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-4)' }}>{note}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right: form */}
            <motion.div {...inView(0.1)}>
              {submitted ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, padding: '64px 32px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 24, textAlign: 'center' }}>
                  <div style={{ width: 64, height: 64, borderRadius: 20, background: 'var(--emerald-light)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <CheckCircle2 size={32} style={{ color: 'var(--emerald)' }} />
                  </div>
                  <div>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem', color: 'var(--text-1)', marginBottom: 10 }}>Message sent!</h3>
                    <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)', lineHeight: 1.7 }}>
                      Thanks for reaching out. We'll get back to you at <strong>{form.email}</strong> within 24 hours.
                    </p>
                  </div>
                  <button onClick={() => { setSent(false); setForm({ name:'',email:'',subject:'',message:'' }); }}
                    className="btn btn-outline"
                    style={{ padding: '10px 24px', borderRadius: 999, marginTop: 8 }}>
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit}
                  style={{ padding: '40px 44px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 24 }}>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.375rem', color: 'var(--text-1)', letterSpacing: '-0.02em', marginBottom: 32 }}>
                    Send us a message
                  </h3>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, marginBottom: 18 }}>
                    {[['Full name', 'name', 'text', 'Jane Doe'], ['Email address', 'email', 'email', 'jane@example.com']].map(([label, key, type, ph]) => (
                      <div key={key}>
                        <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 7 }}>{label}</label>
                        <input type={type} required value={form[key]} onChange={set(key)} placeholder={ph}
                          className="input-field" style={{ fontSize: '0.9375rem' }} />
                      </div>
                    ))}
                  </div>

                  <div style={{ marginBottom: 18 }}>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 7 }}>Subject</label>
                    <input type="text" required value={form.subject} onChange={set('subject')}
                      placeholder="How can we help?"
                      className="input-field" style={{ fontSize: '0.9375rem' }} />
                  </div>

                  <div style={{ marginBottom: 28 }}>
                    <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 7 }}>Message</label>
                    <textarea required rows={5} value={form.message} onChange={set('message')}
                      placeholder="Tell us what's on your mind…"
                      className="input-field"
                      style={{ fontSize: '0.9375rem', resize: 'none', height: 'auto' }} />
                  </div>

                  <button type="submit" disabled={loading} className="btn btn-primary"
                    style={{ width: '100%', padding: '14px 24px', fontSize: '0.9375rem', borderRadius: 12, gap: 8, justifyContent: 'center' }}>
                    {loading
                      ? <><svg className="animate-spin" width={18} height={18} fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"/></svg> Sending…</>
                      : <><Send size={16} /> Send Message</>}
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
