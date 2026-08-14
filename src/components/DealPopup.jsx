import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles } from 'lucide-react';
import { getActivePromotions } from '../api/promotions';

const STORAGE_KEY = 'smartcart_deal_popup_last_shown';
const SHOW_AFTER_MS = 4000; // wait a few seconds before interrupting the user
const REPEAT_AFTER_HOURS = 24; // don't nag on every visit

export default function DealPopup() {
  const [promo, setPromo] = useState(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const lastShown = localStorage.getItem(STORAGE_KEY);
    const hoursSinceLastShown = lastShown
      ? (Date.now() - Number(lastShown)) / (1000 * 60 * 60)
      : Infinity;

    if (hoursSinceLastShown < REPEAT_AFTER_HOURS) return; // seen recently, skip

    getActivePromotions().then((data) => {
      if (data.promotions.length === 0) return; // nothing real to show — don't fabricate a popup

      // pick one at random, so returning users see variety if multiple sales are live
      const chosen = data.promotions[Math.floor(Math.random() * data.promotions.length)];
      setPromo(chosen);

      const timer = setTimeout(() => {
        setVisible(true);
        localStorage.setItem(STORAGE_KEY, Date.now().toString());
      }, SHOW_AFTER_MS);

      return () => clearTimeout(timer);
    });
  }, []);

  if (!promo) return null;

  const discountLabel =
    promo.discountType === 'percentage' ? `${promo.discountValue}% OFF` : `$${promo.discountValue} OFF`;
  const linkTo = promo.scope === 'category' ? `/shop?category=${promo.category}` : '/shop';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-6 right-6 z-50 w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        >
          <div className="relative h-32">
            <img
              src={promo.bannerImage || 'https://loremflickr.com/500/200/sale,shopping'}
              alt=""
              className="w-full h-full object-cover"
            />
            <button
              onClick={() => setVisible(false)}
              className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition"
              aria-label="Close"
            >
              <X size={14} />
            </button>
            <span className="absolute bottom-2 left-3 bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
              <Sparkles size={11} />
              {discountLabel}
            </span>
          </div>
          <div className="p-4">
            <h3 className="font-bold text-slate-900">{promo.title}</h3>
            {promo.description && (
              <p className="text-sm text-slate-500 mt-1">{promo.description}</p>
            )}
            <div className="flex gap-2 mt-4">
              <Link
                to={linkTo}
                onClick={() => setVisible(false)}
                className="flex-1 text-center py-2.5 rounded-lg bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition"
              >
                Shop the Deal
              </Link>
              <button
                onClick={() => setVisible(false)}
                className="px-4 py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-600 text-sm font-medium transition"
              >
                Dismiss
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}