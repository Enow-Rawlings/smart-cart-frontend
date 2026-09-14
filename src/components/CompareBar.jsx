import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { X, ArrowRight, BarChart2 } from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import { useCurrency } from '../context/CurrencyContext';

export default function CompareBar() {
  const { items, remove, clear } = useCompare();
  const { formatPrice } = useCurrency();

  return (
    <AnimatePresence>
      {items.length > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 36 }}
          style={{
            position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
            zIndex: 45, width: 'calc(100% - 48px)', maxWidth: 680,
          }}
        >
          <div style={{
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 20, padding: '14px 18px',
            boxShadow: '0 16px 48px rgba(0,0,0,0.18)',
            display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
          }}>
            {/* Label */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
              <BarChart2 size={17} style={{ color: 'var(--accent)' }} />
              <span style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--text-1)' }}>
                Compare
              </span>
              <span style={{ padding: '2px 8px', borderRadius: 99, background: 'var(--accent-light)', color: 'var(--accent)', fontSize: '0.6875rem', fontWeight: 700 }}>
                {items.length}/3
              </span>
            </div>

            {/* Slots */}
            <div style={{ display: 'flex', gap: 10, flex: 1, minWidth: 0 }}>
              {[0, 1, 2].map(i => {
                const p = items[i];
                return (
                  <div key={i} style={{
                    flex: 1, minWidth: 0, height: 52, borderRadius: 12, overflow: 'hidden',
                    border: `1.5px solid ${p ? 'var(--accent-border)' : 'var(--border)'}`,
                    background: p ? 'var(--accent-light)' : 'var(--surface-3)',
                    display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px',
                    position: 'relative',
                  }}>
                    {p ? (
                      <>
                        <div style={{ width: 32, height: 32, borderRadius: 8, overflow: 'hidden', flexShrink: 0, background: 'var(--surface)' }}>
                          {p.images?.[0]
                            ? <img src={p.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1rem' }}>🛍️</div>
                          }
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-1)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {p.name}
                          </p>
                          <p style={{ fontSize: '0.6875rem', color: 'var(--accent)', fontWeight: 700 }}>
                            {formatPrice(p.price)}
                          </p>
                        </div>
                        <button onClick={() => remove(p._id)}
                          style={{ position: 'absolute', top: 5, right: 5, width: 18, height: 18, borderRadius: '50%', background: 'var(--surface)', border: '1px solid var(--border)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0 }}>
                          <X size={10} style={{ color: 'var(--text-3)' }} />
                        </button>
                      </>
                    ) : (
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', width: '100%', textAlign: 'center' }}>
                        Add product
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
              <button onClick={clear}
                style={{ padding: '8px 14px', borderRadius: 999, border: '1.5px solid var(--border)', background: 'transparent', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', cursor: 'pointer', transition: 'all 0.12s', whiteSpace: 'nowrap' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--rose)'; e.currentTarget.style.color = 'var(--rose)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-2)'; }}
              >
                Clear
              </button>
              {items.length >= 2 && (
                <Link to="/compare"
                  style={{ padding: '8px 16px', borderRadius: 999, background: 'var(--accent)', color: '#fff', border: 'none', fontSize: '0.875rem', fontWeight: 700, cursor: 'pointer', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 5, whiteSpace: 'nowrap', transition: 'background 0.12s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}
                >
                  Compare <ArrowRight size={14} />
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
