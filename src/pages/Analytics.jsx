import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign, ShoppingBag, TrendingUp, Tag,
  BarChart3, ArrowUpRight, Brain, Sparkles, Target,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { getMyAnalytics } from '../api/analytics';
import { useCurrency } from '../context/CurrencyContext';

/* ─────────────────────────────────────────
   ANIMATED COUNTER
───────────────────────────────────────── */
function Counter({ to, format = v => v }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    const steps = 50;
    let i = 0;
    const id = setInterval(() => {
      i++;
      setVal(to / steps * i);
      if (i >= steps) { setVal(to); clearInterval(id); }
    }, 20);
    return () => clearInterval(id);
  }, [to]);
  return <>{format(val)}</>;
}

/* ─────────────────────────────────────────
   BAR CHART (horizontal bars)
───────────────────────────────────────── */
const PALETTE = ['var(--accent)', 'var(--amber)', 'var(--emerald)', '#C084FC', 'var(--sky)'];

function HorizontalBar({ label, amount, pct, color, i }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.1 + i * 0.07, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-1)', textTransform: 'capitalize' }}>{label}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-3)' }}>{amount}</span>
          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color, background: `color-mix(in srgb, ${color} 12%, transparent)`, padding: '2px 9px', borderRadius: 99, display: 'flex', alignItems: 'center', gap: 3 }}>
            <ArrowUpRight size={11} />{pct}%
          </span>
        </div>
      </div>
      <div style={{ height: 8, background: 'var(--surface-3)', borderRadius: 99, overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ delay: 0.2 + i * 0.07, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{ height: '100%', borderRadius: 99, background: color }}
        />
      </div>
    </motion.div>
  );
}

/* ─────────────────────────────────────────
   ACTIVITY HEATMAP (12-week mock)
───────────────────────────────────────── */
function ActivityHeatmap({ orderCount }) {
  const HEAT_BG = ['var(--surface-3)', 'var(--accent-light)', 'color-mix(in srgb, var(--accent) 45%, transparent)', 'var(--accent)'];
  const weeks = 13;
  const seed  = orderCount || 1;

  const grid = Array.from({ length: weeks }, (_, wi) =>
    Array.from({ length: 7 }, (_, di) => {
      const r = ((wi * 7 + di + seed * 17) % 13);
      return r < 7 ? 0 : r < 10 ? 1 : r < 12 ? 2 : 3;
    })
  );

  return (
    <div>
      <div style={{ display: 'flex', gap: 4, overflowX: 'auto', paddingBottom: 8 }} className="no-scrollbar">
        {grid.map((week, wi) => (
          <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {week.map((level, di) => (
              <motion.div
                key={di}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: (wi * 7 + di) * 0.003, duration: 0.18 }}
                style={{ width: 12, height: 12, borderRadius: 3, background: HEAT_BG[level] }}
                title={`Week ${wi + 1}, Day ${di + 1}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'flex-end', marginTop: 8 }}>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-4)' }}>Less</span>
        {HEAT_BG.map((bg, i) => <div key={i} style={{ width: 12, height: 12, borderRadius: 3, background: bg }} />)}
        <span style={{ fontSize: '0.75rem', color: 'var(--text-4)' }}>More</span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   SKELETON
───────────────────────────────────────── */
function StatSkeleton() {
  return (
    <div style={{ padding: '24px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16 }}>
      <div className="skeleton" style={{ width: 40, height: 40, borderRadius: 10, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 11, width: '60%', borderRadius: 6, marginBottom: 8 }} />
      <div className="skeleton" style={{ height: 28, width: '50%', borderRadius: 8 }} />
    </div>
  );
}

/* ─────────────────────────────────────────
   ANALYTICS PAGE
───────────────────────────────────────── */
export default function Analytics() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const { formatPrice } = useCurrency();

  useEffect(() => {
    getMyAnalytics().then(setData).finally(() => setLoading(false));
  }, []);

  return (
    <AppShell>
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>

        {/* ── PAGE HEADER ── */}
        <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '32px 0 28px' }}>
          <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 24px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--accent-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <BarChart3 size={24} style={{ color: 'var(--accent)' }} />
              </div>
              <div>
                <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.5rem,3vw,2rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 4 }}>
                  Your Insights
                </h1>
                <p style={{ fontSize: '0.9375rem', color: 'var(--text-3)' }}>
                  A real-time overview of your shopping activity and AI taste profile.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px 60px' }}>

          {/* ── STAT CARDS ── */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16, marginBottom: 32 }}>
            {loading ? Array.from({ length: 4 }).map((_, i) => <StatSkeleton key={i} />)
              : data ? [
                  { label: 'Total Spent',    value: data.totalSpent,    icon: DollarSign, color: 'var(--accent)',  bg: 'var(--accent-light)',  fmt: v => formatPrice(v) },
                  { label: 'Orders Placed',  value: data.orderCount,    icon: ShoppingBag, color: '#059669',        bg: '#D1FAE5',              fmt: v => Math.round(v) },
                  { label: 'Avg. Order',     value: data.avgOrderValue, icon: TrendingUp,  color: '#7C3AED',        bg: '#EDE9FE',              fmt: v => formatPrice(v) },
                  { label: 'Fav. Category',  value: null,               icon: Tag,         color: '#D97706',        bg: '#FEF3C7',              isText: true, textVal: data.favoriteCategory || '—' },
                ].map(({ label, value, icon: Icon, color, bg, fmt, isText, textVal }, i) => (
                  <motion.div key={label}
                    initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07, duration: 0.35, ease: [0.16,1,0.3,1] }}
                    style={{ padding: '22px 22px 20px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16 }}>
                    <div style={{ width: 40, height: 40, borderRadius: 11, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                      <Icon size={18} style={{ color }} />
                    </div>
                    <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--text-4)', marginBottom: 6 }}>{label}</p>
                    {isText
                      ? <p style={{ fontSize: '1.375rem', fontWeight: 800, color: 'var(--text-1)', fontFamily: 'var(--font-display)', textTransform: 'capitalize', letterSpacing: '-0.02em' }}>{textVal}</p>
                      : <p style={{ fontSize: '1.625rem', fontWeight: 800, color: 'var(--text-1)', fontFamily: 'var(--font-display)', letterSpacing: '-0.03em', lineHeight: 1 }}>
                          <Counter to={value} format={fmt} />
                        </p>
                    }
                  </motion.div>
                ))
              : null}
          </div>

          {/* ── MAIN GRID ── */}
          {!loading && data && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }} className="analytics-grid">
            <style>{`@media(max-width:767px){.analytics-grid{grid-template-columns:1fr!important}}`}</style>

              {/* ── Category Spending ── */}
              <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: '28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
                  <TrendingUp size={18} style={{ color: 'var(--accent)' }} />
                  <div>
                    <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.01em' }}>Category Spending</h2>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginTop: 1 }}>Where your money goes</p>
                  </div>
                </div>

                {data.categorySpending.length === 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '32px 0', textAlign: 'center' }}>
                    <Target size={28} style={{ color: 'var(--text-4)' }} />
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-3)' }}>No order history yet.</p>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)' }}>This fills in as you make purchases.</p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                    {data.categorySpending.map((cat, i) => (
                      <HorizontalBar
                        key={cat.category}
                        label={cat.category}
                        amount={formatPrice(cat.amount)}
                        pct={cat.percentage}
                        color={PALETTE[i % PALETTE.length]}
                        i={i}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* ── Right column ── */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                {/* AI profile card */}
                <div style={{ background: 'linear-gradient(135deg, var(--accent) 0%, #7C3AED 100%)', borderRadius: 20, padding: '28px', position: 'relative', overflow: 'hidden' }}>
                  <div style={{ position: 'absolute', top: -20, right: -20, width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,255,255,0.07)' }} />
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Brain size={18} color="#fff" />
                    </div>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: '#fff' }}>AI Taste Profile</p>
                      <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', marginTop: 1 }}>Personalised mode active</p>
                    </div>
                    <span style={{ marginLeft: 'auto', background: 'rgba(255,255,255,0.2)', color: '#fff', fontSize: '0.6875rem', fontWeight: 700, padding: '3px 10px', borderRadius: 99, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Sparkles size={10} /> Active
                    </span>
                  </div>

                  {/* Mini bars for top categories */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {(data.categorySpending.length > 0 ? data.categorySpending.slice(0, 3) : [
                      { category: 'Electronics', percentage: 70 },
                      { category: 'Fashion', percentage: 55 },
                      { category: 'Home', percentage: 40 },
                    ]).map(({ category, percentage }) => (
                      <div key={category}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                          <span style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.75)', textTransform: 'capitalize' }}>{category}</span>
                          <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#fff' }}>{percentage}%</span>
                        </div>
                        <div style={{ height: 5, background: 'rgba(255,255,255,0.15)', borderRadius: 99, overflow: 'hidden' }}>
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percentage}%` }}
                            transition={{ duration: 0.8, ease: [0.16,1,0.3,1] }}
                            style={{ height: '100%', borderRadius: 99, background: 'rgba(255,255,255,0.85)' }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {data.favoriteCategory && (
                    <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.15)' }}>
                      <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.55)', marginBottom: 2 }}>Top category</p>
                      <p style={{ fontSize: '1rem', fontWeight: 800, color: '#fff', textTransform: 'capitalize', fontFamily: 'var(--font-display)' }}>{data.favoriteCategory}</p>
                    </div>
                  )}
                </div>

                {/* Activity heatmap */}
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: '24px', flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
                    <BarChart3 size={17} style={{ color: 'var(--accent)' }} />
                    <div>
                      <h2 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-1)', letterSpacing: '-0.01em' }}>Shopping Activity</h2>
                      <p style={{ fontSize: '0.8125rem', color: 'var(--text-4)', marginTop: 1 }}>Last 13 weeks</p>
                    </div>
                  </div>
                  <ActivityHeatmap orderCount={data.orderCount} />
                </div>
              </div>
            </div>
          )}

          {/* No data yet */}
          {!loading && !data && (
            <div style={{ textAlign: 'center', padding: '80px 24px', background: 'var(--surface)', borderRadius: 20, border: '1px solid var(--border)' }}>
              <BarChart3 size={40} style={{ color: 'var(--text-4)', margin: '0 auto 16px' }} />
              <p style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 8 }}>No analytics yet</p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-3)' }}>
                Place your first order and your spending insights will appear here.
              </p>
            </div>
          )}

        </div>
      </div>
    </AppShell>
  );
}
