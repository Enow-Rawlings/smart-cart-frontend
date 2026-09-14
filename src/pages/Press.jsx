import { motion } from 'framer-motion';
import { FileText, Download, Mail, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1], delay },
});

const MENTIONS = [
  { outlet: 'TechCrunch',     title: "SmartCart's AI recommendation engine achieves 94% accuracy on cold-start users",    date: 'January 2026',  tag: 'Feature' },
  { outlet: 'Product Hunt',   title: 'SmartCart — #1 Product of the Day: AI-powered e-commerce that actually learns',     date: 'December 2025', tag: 'Award' },
  { outlet: 'The Verge',      title: 'How personalisation is transforming online marketplaces in 2026',                    date: 'November 2025', tag: 'Interview' },
  { outlet: 'Forbes',         title: 'The startups rebuilding e-commerce with machine learning at the core',               date: 'October 2025',  tag: 'Mention' },
];

const TAG_STYLES = {
  Feature:   { bg: 'var(--accent-light)',   color: 'var(--accent)' },
  Award:     { bg: 'var(--amber-light)',     color: 'var(--amber)' },
  Interview: { bg: 'var(--emerald-light)',   color: 'var(--emerald)' },
  Mention:   { bg: 'var(--sky-light)',       color: 'var(--sky)' },
};

const FACTS = [
  { v: '94%',   l: 'Recommendation accuracy' },
  { v: '10k+',  l: 'Monthly active users' },
  { v: '6',     l: 'Currencies supported' },
  { v: '99.9%', l: 'Platform uptime' },
];

export default function Press() {
  return (
    <PublicLayout>
      <section style={{ padding: '100px 0 80px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: 480, height: 480, borderRadius: '50%', background: 'rgba(108,71,255,0.08)', filter: 'blur(110px)', pointerEvents: 'none' }} />
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <motion.div {...inView()}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 999, background: 'var(--accent-light)', color: 'var(--accent)', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.05em', textTransform: 'uppercase', border: '1px solid var(--accent-border)', marginBottom: 28 }}>
              <FileText size={11} /> Press Room
            </span>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(2.5rem,5vw,4rem)', letterSpacing: '-0.04em', lineHeight: 1.05, color: 'var(--text-1)', maxWidth: 660, marginBottom: 24 }}>
              SmartCart in the news
            </h1>
            <p style={{ fontSize: '1.125rem', color: 'var(--text-3)', lineHeight: 1.75, maxWidth: 540, marginBottom: 40 }}>
              For press enquiries, interview requests, and media assets — reach us directly.
            </p>
            <a href="mailto:press@smartcart.app" className="btn btn-primary"
              style={{ padding: '12px 28px', fontSize: '0.9375rem', borderRadius: 14, gap: 8, textDecoration: 'none' }}>
              <Mail size={16} /> Contact Press Team
            </a>
          </motion.div>
        </div>
      </section>

      {/* Key facts */}
      <section style={{ padding: '60px 0', borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 0, borderRadius: 20, overflow: 'hidden', border: '1px solid var(--border)' }}>
            {FACTS.map(({ v, l }, i) => (
              <motion.div key={l} {...inView(i * 0.06)}
                style={{ padding: '32px 28px', textAlign: 'center', background: 'var(--bg)', borderRight: i < FACTS.length - 1 ? '1px solid var(--border)' : 'none' }}>
                <p style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '2rem', letterSpacing: '-0.03em', color: 'var(--accent)', lineHeight: 1, marginBottom: 8 }}>{v}</p>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>{l}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Coverage */}
      <section style={{ padding: '100px 0', borderTop: '1px solid var(--border)' }}>
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <motion.div {...inView()} style={{ marginBottom: 52 }}>
            <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 14 }}>Coverage</p>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.75rem,3vw,2.25rem)', letterSpacing: '-0.03em', color: 'var(--text-1)' }}>
              Recent mentions
            </h2>
          </motion.div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {MENTIONS.map(({ outlet, title, date, tag }, i) => {
              const { bg, color } = TAG_STYLES[tag] || TAG_STYLES.Mention;
              return (
                <motion.div key={title} {...inView(i * 0.05)}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 24, padding: '28px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 240 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.9375rem', color: 'var(--text-1)' }}>{outlet}</span>
                      <span style={{ padding: '3px 10px', borderRadius: 999, background: bg, color, fontSize: '0.6875rem', fontWeight: 700 }}>{tag}</span>
                    </div>
                    <p style={{ fontWeight: 500, fontSize: '1rem', color: 'var(--text-2)', lineHeight: 1.55, marginBottom: 6 }}>{title}</p>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)' }}>{date}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Media kit */}
      <section style={{ padding: '80px 0', borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <motion.div {...inView()}
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24, padding: '40px 48px', background: 'linear-gradient(135deg,var(--accent),#9333EA)', borderRadius: 24 }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem', color: '#fff', marginBottom: 8, letterSpacing: '-0.025em' }}>
                Download our media kit
              </h3>
              <p style={{ fontSize: '0.9375rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.65 }}>
                Logos, screenshots, brand guidelines, and executive headshots — all in one package.
              </p>
            </div>
            <button className="btn"
              style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', borderColor: 'rgba(255,255,255,0.35)', backdropFilter: 'blur(8px)', padding: '12px 24px', gap: 8, borderRadius: 12, flexShrink: 0 }}>
              <Download size={16} /> Download Kit
            </button>
          </motion.div>
        </div>
      </section>
    </PublicLayout>
  );
}
