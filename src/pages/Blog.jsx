import { motion } from 'framer-motion';
import { Calendar, Clock, ArrowRight, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';

const inView = (delay = 0) => ({
  initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1], delay },
});

const POSTS = [
  {
    tag: 'Engineering', tagColor: 'var(--accent)',
    title: 'How we built a hybrid AI recommendation engine from scratch',
    excerpt: 'A deep-dive into the scoring formula that powers SmartCart — combining Jaccard similarity, purchase-behaviour weights, and popularity signals into a single, real-time score.',
    author: 'Frederick A.', date: 'Jan 14, 2026', read: '8 min read', featured: true,
    gradient: 'linear-gradient(135deg,#6C47FF,#9333EA)',
  },
  {
    tag: 'Product', tagColor: 'var(--emerald)',
    title: 'Solving the cold-start problem: personalisation before you know anything about a user',
    excerpt: "Cold-start is the hardest challenge in recommendation systems. Here's the fallback strategy we use to deliver relevant picks on a user's very first visit.",
    author: 'AI Research Team', date: 'Jan 7, 2026', read: '6 min read',
    gradient: 'linear-gradient(135deg,#10B981,#059669)',
  },
  {
    tag: 'Design', tagColor: 'var(--amber)',
    title: 'Building a premium e-commerce UI with Framer Motion and a strict design system',
    excerpt: "How we use CSS custom properties as a single source of truth for light/dark mode, and why Framer Motion's spring physics makes micro-interactions feel alive.",
    author: 'Product Team', date: 'Dec 28, 2025', read: '5 min read',
    gradient: 'linear-gradient(135deg,#F59E0B,#D97706)',
  },
  {
    tag: 'Engineering', tagColor: 'var(--accent)',
    title: 'Multi-currency at scale: live exchange rates, graceful degradation, and zero friction',
    excerpt: "A breakdown of our currency service architecture — from the 12-hour cache strategy to the formatPrice helper that handles XAF's zero-decimal quirk.",
    author: 'Frederick A.', date: 'Dec 20, 2025', read: '4 min read',
    gradient: 'linear-gradient(135deg,#3B82F6,#2563EB)',
  },
  {
    tag: 'Product', tagColor: 'var(--emerald)',
    title: 'Why we shipped an analytics dashboard for customers, not just admins',
    excerpt: 'Transparency builds trust. Our per-customer analytics page — with a radar taste-profile chart and spending heatmap — grew session time by 23%.',
    author: 'Product Team', date: 'Dec 10, 2025', read: '5 min read',
    gradient: 'linear-gradient(135deg,#10B981,#6C47FF)',
  },
  {
    tag: 'Engineering', tagColor: 'var(--accent)',
    title: 'Real-time promotions: applying the best discount automatically at checkout',
    excerpt: 'How the promotion engine evaluates every active deal, computes the maximum saving per product, and injects the result transparently into the cart.',
    author: 'Frederick A.', date: 'Dec 2, 2025', read: '7 min read',
    gradient: 'linear-gradient(135deg,#C084FC,#6C47FF)',
  },
];

const TAG_STYLES = {
  Engineering: { bg: 'var(--accent-light)',   color: 'var(--accent)' },
  Product:     { bg: 'var(--emerald-light)',   color: 'var(--emerald)' },
  Design:      { bg: 'var(--amber-light)',     color: 'var(--amber)' },
};

export default function Blog() {
  const [featured, ...rest] = POSTS;

  return (
    <PublicLayout>
      {/* Hero */}
      <section style={{ padding: '100px 0 72px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-15%', right: '-5%', width: 480, height: 480, borderRadius: '50%', background: 'rgba(108,71,255,0.08)', filter: 'blur(110px)', pointerEvents: 'none' }} />
        <div className="page-container" style={{ maxWidth: 1200 }}>
          <motion.div {...inView()}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 14px', borderRadius: 999, background: 'var(--accent-light)', color: 'var(--accent)', fontWeight: 700, fontSize: '0.75rem', letterSpacing: '0.05em', textTransform: 'uppercase', border: '1px solid var(--accent-border)', marginBottom: 28 }}>
              <BookOpen size={11} /> SmartCart Blog
            </span>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(2.5rem,5vw,4rem)', letterSpacing: '-0.04em', lineHeight: 1.05, color: 'var(--text-1)', maxWidth: 620, marginBottom: 20 }}>
              Engineering, product, and design — in depth.
            </h1>
            <p style={{ fontSize: '1.125rem', color: 'var(--text-3)', lineHeight: 1.75, maxWidth: 520 }}>
              Behind-the-scenes posts on how SmartCart is built — from the AI scoring algorithm to the CSS design system.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Featured post */}
      <section style={{ padding: '0 0 80px', borderTop: '1px solid var(--border)' }}>
        <div className="page-container" style={{ maxWidth: 1200, paddingTop: 60 }}>
          <motion.div {...inView()}
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 56, alignItems: 'center', padding: '48px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 24, overflow: 'hidden', position: 'relative', flexWrap: 'wrap' }}>
            <div style={{ position: 'absolute', top: '-20%', right: '-5%', width: 320, height: 320, borderRadius: '50%', background: 'rgba(108,71,255,0.07)', filter: 'blur(80px)', pointerEvents: 'none' }} />
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <span style={{ padding: '4px 12px', borderRadius: 999, background: TAG_STYLES[featured.tag]?.bg, color: TAG_STYLES[featured.tag]?.color, fontSize: '0.75rem', fontWeight: 700 }}>
                  {featured.tag}
                </span>
                <span style={{ padding: '4px 12px', borderRadius: 999, background: 'var(--accent-light)', color: 'var(--accent)', fontSize: '0.75rem', fontWeight: 700 }}>
                  Featured
                </span>
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.5rem,2.5vw,2rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 16, lineHeight: 1.2 }}>
                {featured.title}
              </h2>
              <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)', lineHeight: 1.75, marginBottom: 28 }}>
                {featured.excerpt}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem', color: '#fff' }}>
                    {featured.author[0]}
                  </div>
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)' }}>{featured.author}</span>
                </div>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8125rem', color: 'var(--text-4)' }}><Calendar size={13} /> {featured.date}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.8125rem', color: 'var(--text-4)' }}><Clock size={13} /> {featured.read}</span>
              </div>
            </div>
            <div style={{ height: 260, borderRadius: 16, background: featured.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 1 }}>
              <BookOpen size={64} color="rgba(255,255,255,0.25)" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Rest of posts */}
      <section style={{ padding: '0 0 100px', borderTop: '1px solid var(--border)' }}>
        <div className="page-container" style={{ maxWidth: 1200, paddingTop: 60 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
            {rest.map(({ tag, title, excerpt, author, date, read, gradient }, i) => (
              <motion.article key={title} {...inView(i * 0.07)}
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, overflow: 'hidden', cursor: 'pointer', transition: 'transform 0.2s, box-shadow 0.2s' }}
                whileHover={{ y: -4, boxShadow: 'var(--shadow-xl)' }}>
                <div style={{ height: 140, background: gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <BookOpen size={36} color="rgba(255,255,255,0.28)" />
                </div>
                <div style={{ padding: '24px' }}>
                  <span style={{ padding: '3px 10px', borderRadius: 999, background: TAG_STYLES[tag]?.bg, color: TAG_STYLES[tag]?.color, fontSize: '0.6875rem', fontWeight: 700, display: 'inline-block', marginBottom: 14 }}>
                    {tag}
                  </span>
                  <h3 style={{ fontWeight: 700, fontSize: '1.0625rem', color: 'var(--text-1)', marginBottom: 10, lineHeight: 1.3, letterSpacing: '-0.01em' }}>
                    {title}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-3)', lineHeight: 1.7, marginBottom: 20,
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {excerpt}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)' }}>{author}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-4)' }}>{date}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-4)', marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={12} /> {read}
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
