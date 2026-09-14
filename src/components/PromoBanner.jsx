import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Tag } from 'lucide-react';
import { getActivePromotions } from '../api/promotions';

export default function PromoBanner() {
  const [promos, setPromos] = useState([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => { getActivePromotions().then(d => setPromos(d.promotions)); }, []);
  useEffect(() => {
    if (promos.length <= 1) return;
    const id = setInterval(() => setIdx(i => (i + 1) % promos.length), 5000);
    return () => clearInterval(id);
  }, [promos.length]);

  if (!promos.length) return null;
  const p = promos[idx];
  const label = p.discountType === 'percentage' ? `${p.discountValue}% OFF` : `$${p.discountValue} OFF`;
  const to = p.scope === 'category' ? `/shop?category=${p.category}` : '/shop';

  return (
    <div className="relative rounded-2xl overflow-hidden" style={{ height: 180, boxShadow: 'var(--shadow-md)' }}>
      <AnimatePresence mode="wait">
        <motion.div key={p._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
          className="absolute inset-0">
          {p.bannerImage
            ? <img src={p.bannerImage} alt="" className="w-full h-full object-cover" />
            : <div className="w-full h-full" style={{ background: 'linear-gradient(135deg, var(--c-primary-h), var(--c-primary-l))' }} />
          }
          <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(26,40,36,0.82) 0%, rgba(26,40,36,0.3) 60%, transparent 100%)' }} />
          <div className="absolute inset-0 flex flex-col justify-center px-6">
            <span className="badge badge-accent mb-3 w-fit"><Tag size={10} /> {label}</span>
            <h3 className="font-bold text-white text-xl max-w-xs">{p.title}</h3>
            {p.description && <p className="text-sm mt-1 max-w-xs" style={{ color: 'rgba(255,255,255,0.65)' }}>{p.description}</p>}
            <Link to={to}
              className="btn btn-sm gap-2 mt-4 w-fit rounded-xl"
              style={{ background: 'var(--c-surface)', color: 'var(--c-primary)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--c-primary-bg)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--c-surface)'}>
              Shop the Sale <ArrowRight size={13} />
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>
      {promos.length > 1 && (
        <div className="absolute bottom-3 right-4 flex gap-1.5">
          {promos.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{ width: i === idx ? 20 : 6, background: i === idx ? '#fff' : 'rgba(255,255,255,0.4)' }} />
          ))}
        </div>
      )}
    </div>
  );
}
