import { motion } from 'framer-motion';
import { Briefcase, MapPin, Clock, ArrowRight, Sparkles, Heart, Globe, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1], delay },
});

const ROLES = [
  { title: 'Senior Frontend Engineer',     team: 'Engineering', type: 'Full-time', location: 'Remote', tag: 'accent' },
  { title: 'Machine Learning Engineer',    team: 'AI Research',  type: 'Full-time', location: 'Remote', tag: 'emerald' },
  { title: 'Product Designer (UX)',        team: 'Design',       type: 'Full-time', location: 'Remote', tag: 'amber' },
  { title: 'Backend Engineer — Node.js',   team: 'Engineering',  type: 'Full-time', location: 'Remote', tag: 'accent' },
  { title: 'Growth Marketing Manager',     team: 'Marketing',    type: 'Full-time', location: 'Remote', tag: 'rose' },
];

const PERKS = [
  { icon: Globe,  title: '100% Remote', desc: 'Work from anywhere in the world. We operate across time zones.' },
  { icon: Zap,    title: 'Fast shipping', desc: 'Ship real features in weeks, not quarters. No bureaucracy.' },
  { icon: Heart,  title: 'Generous equity', desc: 'Everyone who helps build SmartCart owns a piece of it.' },
  { icon: Briefcase, title: 'Competitive salary', desc: 'Market-rate compensation reviewed twice a year.' },
];

const TAG_COLORS = {
  accent:  { bg: 'var(--accent-light)',   color: 'var(--accent)' },
  emerald: { bg: 'var(--emerald-light)',  color: 'var(--emerald)' },
  amber:   { bg: 'var(--amber-light)',    color: 'var(--amber)' },
  rose:    { bg: 'var(--rose-light)',     color: 'var(--rose)' },
};

export default function Careers() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section style={{ padding: '100px 0 80px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-20%', left: '-5%', width: 500, height: 500, borderRadius: '50%', background: 'rgba(108,71,255,0.08)', filter: 'blur(110px)', pointerEvents: 'none' }} />
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <motion.div {...inView()}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 999, background: 'var(--accent-light)', color: 'var(--accent)', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.05em', textTransform: 'uppercase', border: '1px solid var(--accent-border)', marginBottom: 28 }}>
              <Briefcase size={11} /> We're hiring
            </span>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(2.5rem,5vw,4rem)', letterSpacing: '-0.04em', lineHeight: 1.05, color: 'var(--text-1)', maxWidth: 680, marginBottom: 24 }}>
              Build the future of{' '}
              <span style={{ background: 'linear-gradient(135deg,var(--accent),#9333EA)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                intelligent commerce.
              </span>
            </h1>
            <p style={{ fontSize: '1.125rem', color: 'var(--text-3)', lineHeight: 1.75, maxWidth: 560, marginBottom: 40 }}>
              We're a small, ambitious team building AI-powered shopping infrastructure.
              If you want your work to reach real users and matter from day one, you'll feel at home here.
            </p>
            <a href="#roles" className="btn btn-primary"
              style={{ padding: '13px 28px', fontSize: '0.9375rem', borderRadius: 14, gap: 8, textDecoration: 'none' }}>
              View open roles <ArrowRight size={16} />
            </a>
          </motion.div>
        </div>
      </section>

      {/* Perks */}
      <section style={{ padding: '80px 0', borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <motion.div {...inView()} style={{ marginBottom: 52 }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 14 }}>Benefits</p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.75rem,3vw,2.25rem)', letterSpacing: '-0.03em', color: 'var(--text-1)' }}>
              What we offer
            </h2>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 20 }}>
            {PERKS.map(({ icon: Icon, title, desc }, i) => (
              <motion.div key={title} {...inView(i * 0.07)}
                style={{ padding: '28px 24px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 18 }}>
                <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 18 }}>
                  <Icon size={20} style={{ color: 'var(--accent)' }} />
                </div>
                <h3 style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)', marginBottom: 8 }}>{title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-3)', lineHeight: 1.7 }}>{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Open roles */}
      <section id="roles" style={{ padding: '100px 0', borderTop: '1px solid var(--border)' }}>
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <motion.div {...inView()} style={{ marginBottom: 52 }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 14 }}>Open positions</p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.75rem,3vw,2.25rem)', letterSpacing: '-0.03em', color: 'var(--text-1)' }}>
              Current openings
            </h2>
          </motion.div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {ROLES.map(({ title, team, type, location, tag }, i) => {
              const { bg, color } = TAG_COLORS[tag] || TAG_COLORS.accent;
              return (
                <motion.div key={title} {...inView(i * 0.05)}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20, padding: '24px 28px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, flexWrap: 'wrap', cursor: 'pointer', transition: 'border-color 0.2s, box-shadow 0.2s' }}
                  whileHover={{ boxShadow: 'var(--shadow-lg)', borderColor: 'var(--accent-border)' }}>
                  <div style={{ flex: 1, minWidth: 220 }}>
                    <h3 style={{ fontWeight: 700, fontSize: '1.0625rem', color: 'var(--text-1)', marginBottom: 6 }}>{title}</h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.8125rem', color: 'var(--text-3)' }}>
                        <Briefcase size={13} /> {team}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.8125rem', color: 'var(--text-3)' }}>
                        <Clock size={13} /> {type}
                      </span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: '0.8125rem', color: 'var(--text-3)' }}>
                        <MapPin size={13} /> {location}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
                    <span style={{ padding: '4px 12px', borderRadius: 999, background: bg, color, fontSize: '0.75rem', fontWeight: 700 }}>
                      {team}
                    </span>
                    <Link to="/contact-us"
                      className="btn btn-primary"
                      style={{ padding: '9px 18px', fontSize: '0.8125rem', borderRadius: 999, gap: 6, textDecoration: 'none' }}>
                      Apply <ArrowRight size={13} />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
          <motion.p {...inView(0.3)} style={{ marginTop: 32, fontSize: '0.9375rem', color: 'var(--text-3)', textAlign: 'center' }}>
            Don't see the right role?{' '}
            <Link to="/contact-us" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>
              Send us a speculative application
            </Link>
            {' '}— we read every one.
          </motion.p>
        </div>
      </section>
    </PublicLayout>
  );
}
