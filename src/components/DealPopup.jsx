import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Zap, ArrowRight } from 'lucide-react';
import { getActivePromotions } from '../api/promotions';

const KEY = 'smartcart_deal_popup_last_shown';

export default function DealPopup() {
  const [promo, setPromo] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const last = localStorage.getItem(KEY);
    if (last && (Date.now() - Number(last)) / 3600000 < 24) return;
    getActivePromotions().then(d => {
      if (!d.promotions.length) return;
      const chosen = d.promotions[Math.floor(Math.random() * d.promotions.length)];
      setPromo(chosen);
      const id = setTimeout(() => { setVisible(true); localStorage.setItem(KEY, Date.now().toString()); }, 4500);
      return () => clearTimeout(id);
    });
  }, []);

  if (!promo) return null;
  const discountLabel = promo.discountType === 'percentage' ? `${promo.discountValue}% OFF` : `$${promo.discountValue} OFF`;
  const linkTo = promo.scope === 'category' ? `/shop?category=${promo.category}` : '/shop';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 300, damping: 26 }}
          className="fixed bottom-5 right-4 sm:right-5 z-50 w-full max-w-sm overflow-hidden rounded-2xl"
          style={{ background: 'var(--c-surface)', border: '1px solid var(--c-border)', boxShadow: 'var(--shadow-xl)' }}
          role="dialog" aria-label="Special offer">

          {/* Banner */}
          <div className="relative h-28">
            {promo.bannerImage
              ? <img src={promo.bannerImage} alt="" className="w-full h-full object-cover" />
              : <div className="w-full h-full" style={{ background: 'linear-gradient(135deg, var(--c-primary-h), var(--c-primary-l))' }} />
            }
            <div className="absolute inset-0" style={{ background: 'linear-gradient(to right, rgba(26,40,36,0.6), transparent)' }} />
            <span className="absolute bottom-3 left-4 badge badge-accent flex items-center gap-1">
              <Zap size={10} fill="currentColor" /> {discountLabel}
            </span>
            <button onClick={() => setVisible(false)}
              className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full flex items-center justify-center transition-all"
              style={{ background: 'rgba(0,0,0,0.45)', color: '#fff' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,0,0,0.65)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0.45)'}
              aria-label="Close">
              <X size={13} />
            </button>
          </div>

          {/* Body */}
          <div className="p-4">
            <h3 className="font-bold leading-snug mb-1" style={{ color: 'var(--c-text)' }}>{promo.title}</h3>
            {promo.description && <p className="text-sm leading-relaxed mb-3" style={{ color: 'var(--c-text-3)' }}>{promo.description}</p>}
            <div className="flex gap-2">
              <Link to={linkTo} onClick={() => setVisible(false)} className="btn btn-primary flex-1 gap-2 rounded-xl">
                Shop the Deal <ArrowRight size={13} />
              </Link>
              <button onClick={() => setVisible(false)}
                className="btn btn-ghost px-4 rounded-xl" style={{ border: '1.5px solid var(--c-border)' }}>
                Later
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
