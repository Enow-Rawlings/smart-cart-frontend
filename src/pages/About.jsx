import { motion } from 'framer-motion';
import { Brain, Zap, BarChart3, Globe, ShieldCheck, TrendingUp, Sparkles } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import { Link } from 'react-router-dom';

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1], delay },
});

const PILLARS = [
  { id: 'ai',       icon: Brain,      title: 'AI Recommendation Engine', color: 'var(--accent)',
    desc: 'Our hybrid scoring algorithm combines Jaccard tag similarity, purchase-behaviour weights, and real-time popularity scores to build a unique taste profile per user — starting from the very first interaction via a cold-start fallback.' },
  { id: 'analytics',icon: BarChart3,  title: 'Personal Insights Dashboard', color: 'var(--emerald)',
    desc: 'Every customer gets a live dashboard showing category affinity bars, a spending heatmap, an AI taste-profile radar chart, and full order history — all derived from their real data.' },
  { id: 'currency', icon: Globe,      title: 'Multi-Currency Engine', color: 'var(--sky)',
    desc: 'Live exchange rates fetched every 12 hours from open.er-api.com power seamless conversion across USD, GBP, EUR, XAF, NGN, and CAD with no user friction.' },
  { icon: Zap,      title: 'Real-Time Promotions', color: 'var(--amber)',
    desc: 'An automatic discount engine evaluates all active promotions at checkout and applies the best applicable one — no coupon codes needed.' },
  { icon: ShieldCheck, title: 'Secure by Design', color: '#C084FC',
    desc: 'JWT authentication, bcrypt hashing, role-based access control, token-expiry email reset flows, and a fully isolated admin console baked in from day one.' },
  { icon: TrendingUp, title: 'Trend Detection', color: '#FB923C',
    desc: 'Every product view, cart addition, and purchase increments a popularity score — surfacing rising products organically before they go viral.' },
];

const TEAM = [
  { name: 'Frederick A.',  role: 'Founder & Lead Engineer',     initials: 'FA', color: '#6C47FF' },
  { name: 'Product Team',  role: 'Design & UX',                 initials: 'PT', color: '#10B981' },
  { name: 'AI Research',   role: 'Recommendation Systems',      initials: 'AI', color: '#F59E0B' },
];

export default function About() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section style={{ padding: '100px 0 80px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-20%', right: '-5%', width: 560, height: 560, borderRadius: '50%', background: 'rgba(108,71,255,0.09)', filter: 'blur(110px)', pointerEvents: 'none' }} />
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <motion.div {...inView()}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 999, background: 'var(--accent-light)', color: 'var(--accent)', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.05em', textTransform: 'uppercase', border: '1px solid var(--accent-border)', marginBottom: 28 }}>
              <Sparkles size={11} /> Our story
            </span>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(2.5rem, 5vw, 4rem)', letterSpacing: '-0.04em', lineHeight: 1.05, color: 'var(--text-1)', maxWidth: 700, marginBottom: 24 }}>
              Building the shopping experience that{' '}
              <span style={{ background: 'linear-gradient(135deg,var(--accent),#9333EA)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                knows you.
              </span>
            </h1>
            <p style={{ fontSize: '1.125rem', color: 'var(--text-3)', lineHeight: 1.75, maxWidth: 620 }}>
              SmartCart started from a simple frustration: online stores recommend what's popular, not what's relevant.
              We built an AI engine that learns from behaviour — not surveys — to deliver genuinely personal discovery.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section style={{ padding: '80px 0', borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
            <motion.div {...inView()}>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 16 }}>Our mission</p>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.75rem,3vw,2.5rem)', letterSpacing: '-0.03em', color: 'var(--text-1)', marginBottom: 20, lineHeight: 1.15 }}>
                Make every product discovery feel effortless.
              </h2>
              <p style={{ fontSize: '1rem', color: 'var(--text-3)', lineHeight: 1.8, marginBottom: 16 }}>
                We believe the best shopping experience is one that adapts to you — not one that forces you to adapt to it.
                Our recommendation engine runs silently in the background, turning every interaction into a signal that sharpens your feed.
              </p>
              <p style={{ fontSize: '1rem', color: 'var(--text-3)', lineHeight: 1.8 }}>
                SmartCart is production-ready, fully deployed, and built to the same standards you'd expect from any commercial e-commerce platform.
              </p>
            </motion.div>
            <motion.div {...inView(0.12)}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {[
                  { v: '10k+', l: 'Active shoppers' },
                  { v: '94%',  l: 'Recommendation accuracy' },
                  { v: '6',    l: 'Currencies supported' },
                  { v: '99.9%',l: 'Platform uptime' },
                ].map(({ v, l }) => (
                  <div key={l} style={{ padding: '28px 24px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 18, textAlign: 'center' }}>
                    <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2rem', letterSpacing: '-0.035em', color: 'var(--accent)', lineHeight: 1, marginBottom: 8 }}>{v}</p>
                    <p style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>{l}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Platform pillars */}
      <section style={{ padding: '100px 0', borderTop: '1px solid var(--border)' }}>
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <motion.div {...inView()} style={{ marginBottom: 64 }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 14 }}>Platform</p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.75rem,3vw,2.5rem)', letterSpacing: '-0.03em', color: 'var(--text-1)', maxWidth: 520 }}>
              Everything we built, and why.
            </h2>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {PILLARS.map(({ id, icon: Icon, title, desc, color }, i) => (
              <motion.div key={title} id={id} {...inView(i * 0.06)}
                style={{ padding: '32px 28px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20 }}>
                <div style={{ width: 46, height: 46, borderRadius: 13, background: `color-mix(in srgb, ${color} 14%, transparent)`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                  <Icon size={21} style={{ color }} />
                </div>
                <h3 style={{ fontWeight: 700, fontSize: '1.0625rem', color: 'var(--text-1)', marginBottom: 12, letterSpacing: '-0.01em' }}>{title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-3)', lineHeight: 1.75 }}>{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section style={{ padding: '80px 0 100px', borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <motion.div {...inView()} style={{ marginBottom: 56 }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 14 }}>Team</p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.75rem,3vw,2.25rem)', letterSpacing: '-0.03em', color: 'var(--text-1)' }}>
              The people behind SmartCart.
            </h2>
          </motion.div>
          <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            {TEAM.map(({ name, role, initials, color }, i) => (
              <motion.div key={name} {...inView(i * 0.08)}
                style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '20px 24px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 18, flex: '1 1 260px', minWidth: 240 }}>
                <div style={{ width: 52, height: 52, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', color: '#fff', flexShrink: 0 }}>
                  {initials}
                </div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', marginBottom: 3 }}>{name}</p>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)' }}>{role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: '80px 0', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
        <div className="page-container" style={{ maxWidth: 600 }}>
          <motion.div {...inView()}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.75rem,3vw,2.25rem)', letterSpacing: '-0.03em', color: 'var(--text-1)', marginBottom: 16 }}>
              Ready to experience it?
            </h2>
            <p style={{ fontSize: '1rem', color: 'var(--text-3)', marginBottom: 36, lineHeight: 1.7 }}>
              Create a free account and see the recommendation engine in action from your very first browse.
            </p>
            <Link to="/signup" className="btn btn-primary"
              style={{ padding: '14px 36px', fontSize: '1rem', borderRadius: 14, gap: 10, textDecoration: 'none' }}>
              Get Started Free <Sparkles size={16} />
            </Link>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
}
