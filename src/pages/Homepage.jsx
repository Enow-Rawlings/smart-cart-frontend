// import { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import { TrendingUp, Shirt, Laptop, Sofa, Sparkles, Dumbbell, UtensilsCrossed, ShoppingBag } from 'lucide-react';
// import Navbar from '../components/Navbar';
// import RecommendationCard from '../components/RecommendationCard';
// import { getPersonalized, getTrending, getRecentlyViewed } from '../api/recommendations';
// import { getCategories } from '../api/categories';
// import { addToCart } from '../api/cart';
// import { useAuth } from '../context/AuthContext';
// import { SkeletonProductGrid, SkeletonBlock } from '../components/Skeleton';
// import Toast from '../components/Toast';
// import { motion } from 'framer-motion';
// import PromoBanner from '../components/PromoBanner';
// import DealPopup from '../components/DealPopup';
// import { getCategoryIcon } from '../utils/categoryIcons';


// // const CATEGORY_ICONS = {
// //   fashion: Shirt,
// //   electronics: Laptop,
// //   'home & living': Sofa,
// //   beauty: Sparkles,
// //   sports: Dumbbell,
// //   kitchen: UtensilsCrossed,
// // };
// // const DefaultIcon = ShoppingBag;

// export default function Homepage() {
//   const { user } = useAuth();
//   const [categories, setCategories] = useState([]);
//   const [personalized, setPersonalized] = useState({ products: [], isColdStart: false });
//   const [trending, setTrending] = useState([]);
//   const [recentlyViewed, setRecentlyViewed] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [toast, setToast] = useState('');

//   useEffect(() => {
//     setLoading(true);
//     Promise.all([
//       getCategories(),
//       getPersonalized(8),
//       getTrending(6),
//       getRecentlyViewed(6),
//     ])
//       .then(([catData, personalizedData, trendingData, recentData]) => {
//         setCategories(catData.categories);
//         setPersonalized(personalizedData);
//         setTrending(trendingData.products);
//         setRecentlyViewed(recentData.products);
//       })
//       .finally(() => setLoading(false));
//   }, []);

//   const handleAddToCart = async (productId) => {
//     try {
//       await addToCart(productId, 1);
//       setToast('Added to cart');
//       setTimeout(() => setToast(''), 2000);
//     } catch (err) {
//       setToast(err.response?.data?.message || 'Could not add to cart');
//       setTimeout(() => setToast(''), 2000);
//     }
//   };

//   return (
//     <div className="min-h-screen bg-slate-50">
//       <Navbar />
//       <DealPopup />
//       <Toast message={toast} />

//       <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
//         <h1 className="text-3xl font-bold text-slate-900">
//           Welcome back, {user?.name?.split(' ')[0]}.
//         </h1>
//         <p className="text-slate-500 mt-2">
//           Ready to pick up where you left off? Here's what we've curated for you.
//         </p>
//         <div className="mt-6">
//   <PromoBanner />
// </div>

//         {/* Category shortcuts */}
//         {categories.length > 0 && (
//           <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
//             {categories.map((cat) => {
//   const Icon = getCategoryIcon(cat.name);
//   return (
//     <Link key={cat._id} to={`/shop?category=${cat.name}`} className="h-32 rounded-xl relative overflow-hidden group">
//       {cat.image ? (
//         <>
//           <img
//             src={cat.image}
//             alt=""
//             className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
//           />
//           <div className="absolute inset-0 bg-gradient-to-t from-slate-900/85 via-slate-900/20 to-transparent" />
//         </>
//       ) : (
//         <div className="absolute inset-0 bg-gradient-to-br from-primary to-slate-900" />
//       )}
//       <div className="absolute inset-0 flex items-end p-4">
//         {cat.icon ? (
//           <img src={cat.icon} alt="" className="absolute top-3 right-3 w-6 h-6 object-contain" />
//         ) : (
//           <Icon size={20} className="absolute top-3 right-3 text-white/80" />
//         )}
//         <span className="text-white font-semibold capitalize text-lg">{cat.name}</span>
//       </div>
//     </Link>
//   );
// })}
//           </div>
//         )}

//         {loading ? (
//   <div className="mt-14 space-y-14">
//     <div>
//       <SkeletonBlock className="h-6 w-48 mb-1" />
//       <SkeletonBlock className="h-4 w-64 mb-5" />
//       <SkeletonProductGrid count={4} cols="sm:grid-cols-3 md:grid-cols-4" />
//     </div>
//     <div>
//       <SkeletonBlock className="h-6 w-40 mb-5" />
//       <SkeletonProductGrid count={4} cols="sm:grid-cols-3 md:grid-cols-4" />
//     </div>
//   </div>
// ) : (
//           <>
//             {/* Personalized */}
//             {personalized.products.length > 0 && (
//               <section className="mt-14">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <h2 className="text-xl font-bold text-slate-900">Recommended for You</h2>
//                     <p className="text-sm text-slate-500">
//                       {personalized.isColdStart
//                         ? 'Based on your selected preferences — this improves as you browse.'
//                         : 'Based on your browsing and purchase history.'}
//                     </p>
//                   </div>
//                 </div>
//                 <motion.div
//   className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 mt-5"
//   initial="hidden"
//   animate="visible"
//   variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
// >
//   {personalized.products.map((p) => (
//     <motion.div
//       key={p.product._id}
//       variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
//     >
//       <RecommendationCard
//         product={{ ...p.product, confidence: p.confidence }}
//         onAddToCart={handleAddToCart}
//       />
//     </motion.div>
//   ))}
// </motion.div>
//               </section>
//             )}

//             {/* Trending */}
//             {trending.length > 0 && (
//               <section className="mt-14">
//                 <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
//   <TrendingUp size={20} className="text-blue-600" />
//   Trending Now
// </h2>
//                 <motion.div
//   className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 mt-5"
//   initial="hidden"
//   animate="visible"
//   variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
// >
//   {trending.map((p) => (
//     <motion.div
//       key={p._id}
//       variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
//     >
//       <RecommendationCard product={p} onAddToCart={handleAddToCart} />
//     </motion.div>
//   ))}
// </motion.div>
//               </section>
//             )}

//             {/* Recently viewed */}
//             {recentlyViewed.length > 0 && (
//               <section className="mt-14 mb-10">
//                 <h2 className="text-xl font-bold text-slate-900">Recently Viewed</h2>
//                 <motion.div
//   className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5 mt-5"
//   initial="hidden"
//   animate="visible"
//   variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
// >
//   {recentlyViewed.map((p) => (
//     <motion.div
//       key={p._id}
//       variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
//     >
//       <RecommendationCard product={p} onAddToCart={handleAddToCart} />
//     </motion.div>
//   ))}
// </motion.div>
//               </section>
//             )}

//             {personalized.products.length === 0 && trending.length === 0 && recentlyViewed.length === 0 && (
//               <p className="text-slate-400 mt-12">
//                 No recommendations yet — browse some products to get started.
//               </p>
//             )}
//           </>
//         )}
//       </div>
//     </div>
//   );
// }


import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Zap, Package, BarChart3, Grid3x3, TrendingUp, ChevronRight } from 'lucide-react';
import Navbar from '../components/Navbar';
import DealPopup from '../components/DealPopup';
import Toast from '../components/Toast';
import RecommendationCard from '../components/RecommendationCard';
import { SkeletonProductGrid, SkeletonBlock } from '../components/Skeleton';
import { getPersonalized, getTrending, getRecentlyViewed } from '../api/recommendations';
import { getCategories } from '../api/categories';
import { getActivePromotions } from '../api/promotions';
import { addToCart } from '../api/cart';
import { useAuth } from '../context/AuthContext';
import { getCategoryIcon } from '../utils/categoryIcons';

function useCountdown(endDate) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (!endDate) return;
    const tick = () => {
      const diff = new Date(endDate).getTime() - Date.now();
      if (diff <= 0) {
        setTimeLeft('Ended');
        return;
      }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setTimeLeft(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [endDate]);

  return timeLeft;
}

const QUICK_LINKS = [
  { to: '/shop', label: 'Deals', icon: Zap, color: 'bg-red-50 text-red-600' },
  { to: '/orders', label: 'Orders', icon: Package, color: 'bg-blue-50 text-blue-600' },
  { to: '/analytics', label: 'Insights', icon: BarChart3, color: 'bg-purple-50 text-purple-600' },
  { to: '/shop', label: 'Categories', icon: Grid3x3, color: 'bg-amber-50 text-amber-600' },
];

export default function Homepage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [personalized, setPersonalized] = useState({ products: [], isColdStart: false });
  const [trending, setTrending] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const [searchValue, setSearchValue] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getCategories(),
      getPersonalized(8),
      getTrending(6),
      getActivePromotions(),
    ])
      .then(([catData, personalizedData, trendingData, promoData]) => {
        setCategories(catData.categories);
        setPersonalized(personalizedData);
        setTrending(trendingData.products);
        setPromotions(promoData.promotions);
      })
      .finally(() => setLoading(false));
  }, []);

  // the promotion ending soonest — most useful thing to show in a countdown banner
  const featuredPromo = promotions.length > 0
    ? [...promotions].sort((a, b) => new Date(a.endDate) - new Date(b.endDate))[0]
    : null;
  const countdown = useCountdown(featuredPromo?.endDate);

  const handleAddToCart = async (productId) => {
    try {
      await addToCart(productId, 1);
      setToast('Added to cart');
      setTimeout(() => setToast(''), 2000);
    } catch (err) {
      setToast(err.response?.data?.message || 'Could not add to cart');
      setTimeout(() => setToast(''), 2000);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/shop${searchValue ? `?search=${encodeURIComponent(searchValue)}` : ''}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <DealPopup />
      <Toast message={toast} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
        {/* Search bar */}
        <form onSubmit={handleSearchSubmit} className="relative mb-6">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Search products, brands, or categories…"
            className="w-full h-12 pl-12 pr-4 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 ring-primary transition"
          />
        </form>

        {/* Quick links */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {QUICK_LINKS.map(({ to, label, icon: Icon, color }) => (
            <Link key={label} to={to} className="flex flex-col items-center gap-2 group">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color} group-active:scale-90 transition-transform`}>
                <Icon size={24} />
              </div>
              <span className="text-xs font-medium text-slate-600">{label}</span>
            </Link>
          ))}
        </div>

        {/* Lightning deal — real countdown to a real promotion's end date */}
        {featuredPromo && countdown && countdown !== 'Ended' && (
          <Link
            to={featuredPromo.scope === 'category' ? `/shop?category=${featuredPromo.category}` : '/shop'}
            className="block bg-slate-900 rounded-2xl p-6 relative overflow-hidden mb-8"
          >
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="flex items-center gap-1.5 px-3 py-1 bg-red-600 rounded-full text-white text-[10px] font-bold uppercase tracking-widest">
                  <Zap size={12} fill="currentColor" />
                  Limited Time
                </span>
                <span className="bg-white/10 backdrop-blur px-3 py-1.5 rounded-lg border border-white/20 text-red-400 font-bold text-xs font-mono">
                  Ends in {countdown}
                </span>
              </div>
              <h3 className="text-white text-lg font-bold">{featuredPromo.title}</h3>
              <p className="text-white/60 text-xs mt-1">
                {featuredPromo.discountType === 'percentage' ? `${featuredPromo.discountValue}% off` : `$${featuredPromo.discountValue} off`}
                {featuredPromo.scope === 'category' ? ` ${featuredPromo.category}` : ' everything'} — while it lasts.
              </p>
            </div>
          </Link>
        )}

        {loading ? (
          <div className="space-y-8">
            <SkeletonBlock className="h-8 w-48" />
            <SkeletonProductGrid count={4} cols="sm:grid-cols-3 md:grid-cols-4" />
          </div>
        ) : (
          <>
            {/* Categories — horizontal scroll */}
            {categories.length > 0 && (
              <section className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-slate-900">Top Categories</h2>
                  <Link to="/shop" className="text-primary text-xs font-semibold flex items-center gap-0.5">
                    View All <ChevronRight size={14} />
                  </Link>
                </div>
                <div className="flex gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
                  {categories.map((cat) => {
                    const Icon = getCategoryIcon(cat.name);
                    return (
                      <Link key={cat._id} to={`/shop?category=${cat.name}`} className="flex-shrink-0 w-28 group">
                        <div className="aspect-square rounded-2xl bg-slate-100 mb-2 overflow-hidden relative">
                          {cat.image ? (
                            <img src={cat.image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-slate-200">
                              <Icon size={28} className="text-primary" />
                            </div>
                          )}
                        </div>
                        <span className="text-xs font-medium text-slate-700 text-center block capitalize truncate">{cat.name}</span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Recommended for you */}
            {personalized.products.length > 0 && (
              <section className="mb-10">
                <div className="mb-4">
                  <h2 className="text-xl font-bold text-slate-900">Recommended for You</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {personalized.isColdStart ? 'Based on your selected preferences' : 'Based on your browsing and purchase history'}
                  </p>
                </div>
                <motion.div
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
                  initial="hidden"
                  animate="visible"
                  variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
                >
                  {personalized.products.map((p) => (
                    <motion.div key={p.product._id} variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}>
                      <RecommendationCard product={{ ...p.product, confidence: p.confidence }} onAddToCart={handleAddToCart} />
                    </motion.div>
                  ))}
                </motion.div>
              </section>
            )}

            {/* Trending */}
            {trending.length > 0 && (
              <section className="mb-6">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2 mb-4">
                  <TrendingUp size={20} className="text-primary" />
                  Trending Now
                </h2>
                <motion.div
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
                  initial="hidden"
                  animate="visible"
                  variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
                >
                  {trending.map((p) => (
                    <motion.div key={p._id} variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}>
                      <RecommendationCard product={p} onAddToCart={handleAddToCart} />
                    </motion.div>
                  ))}
                </motion.div>
              </section>
            )}

            {personalized.products.length === 0 && trending.length === 0 && (
              <p className="text-slate-400 text-center py-12">No recommendations yet — browse some products to get started.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}