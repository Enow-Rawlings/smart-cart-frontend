import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { getActivePromotions } from '../api/promotions';

export default function PromoBanner() {
  const [promotions, setPromotions] = useState([]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    getActivePromotions().then((data) => setPromotions(data.promotions));
  }, []);

  // auto-rotate if there's more than one live promotion
  useEffect(() => {
    if (promotions.length <= 1) return;
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % promotions.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [promotions.length]);

  if (promotions.length === 0) return null;

  const promo = promotions[index];
  const discountLabel =
    promo.discountType === 'percentage' ? `${promo.discountValue}% OFF` : `$${promo.discountValue} OFF`;
  const linkTo = promo.scope === 'category' ? `/shop?category=${promo.category}` : '/shop';

  return (
    <div className="relative h-48 md:h-56 rounded-2xl overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={promo._id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0"
        >
          <img
            src={promo.bannerImage || 'https://loremflickr.com/1200/400/sale,shopping'}
            alt=""
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/85 via-slate-900/40 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-center px-6 md:px-10">
            <span className="inline-block w-fit bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full mb-3">
              {discountLabel}
            </span>
            <h3 className="text-2xl md:text-3xl font-bold text-white max-w-md">{promo.title}</h3>
            {promo.description && (
              <p className="text-slate-200 text-sm mt-2 max-w-sm">{promo.description}</p>
            )}
            <Link
              to={linkTo}
              className="inline-flex items-center gap-2 mt-5 w-fit px-5 py-2.5 rounded-lg bg-white text-slate-900 font-semibold text-sm hover:bg-slate-100 transition"
            >
              Shop the Sale
              <ArrowRight size={15} />
            </Link>
          </div>
        </motion.div>
      </AnimatePresence>

      {promotions.length > 1 && (
        <div className="absolute bottom-4 right-4 flex gap-1.5">
          {promotions.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`w-1.5 h-1.5 rounded-full transition ${i === index ? 'bg-white w-4' : 'bg-white/40'}`}
              aria-label={`Show promotion ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}