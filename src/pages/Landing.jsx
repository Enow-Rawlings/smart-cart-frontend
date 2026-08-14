import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search, Sparkles, ShieldCheck, Truck, ArrowRight, Star, Heart,
  ShoppingCart, ChevronLeft, ChevronRight, Brain, Gift, DollarSign, Lock
} from 'lucide-react';
import { getCategories } from '../api/categories';
import { getTrending } from '../api/recommendations';
import { getActivePromotions } from '../api/promotions';
import { getPublicStats, getBrands } from '../api/products';
import { useSettings } from '../context/SettingsContext';
import { useCurrency } from '../context/CurrencyContext';
import { getCategoryIcon } from '../utils/categoryIcons';
import { ChevronDown } from 'lucide-react';
import { getFeatured } from '../api/featured';

// import { Truck, ShieldCheck } from 'lucide-react';
// import {  } from 'lucide-react';



const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};
const staggerParent = { visible: { transition: { staggerChildren: 0.08 } } };

export default function Landing() {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const { formatPrice } = useCurrency();

  const [categories, setCategories] = useState([]);
  const [trending, setTrending] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [brands, setBrands] = useState([]);
  const [stats, setStats] = useState(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [searchValue, setSearchValue] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [heroProducts, setHeroProducts] = useState([]);

  const [heroSlide, setHeroSlide] = useState(0);
const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
const [selectedSearchCategory, setSelectedSearchCategory] = useState('All Categories');

useEffect(() => {
  if (heroProducts.length === 0) return;
  const interval = setInterval(() => {
    setHeroSlide((i) => (i + 1) % Math.min(heroProducts.length, 3));
  }, 5000);
  return () => clearInterval(interval);
}, [heroProducts]);


  useEffect(() => {
    getCategories().then((data) => setCategories(data.categories));
    getFeatured().then((data) => {
  setHeroProducts(data.heroProducts);
  setTrending(data.trendingProducts);
});
    getActivePromotions().then((data) => setPromotions(data.promotions));
    getBrands().then((data) => setBrands(data.brands.slice(0, 10)));
    getPublicStats().then(setStats);
  }, []);

  const goToSignup = () => navigate('/signup');

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    goToSignup(); // browsing requires an account in this build
  };

  const heroProduct = trending[heroIndex];
  const thumbProducts = trending.slice(0, 3);
  const featuredPromo = promotions[0] || null;

  const filteredProducts = activeTab === 'all'
    ? trending
    : trending.filter((p) => p.category?.toLowerCase() === activeTab);

  return (
    <div className="min-h-screen bg-[#FDFBF7]">
      {/* Announcement bar — real live promo when one exists, honest fallback otherwise */}
<div className="bg-slate-900 text-white text-center py-2 px-6 text-xs font-semibold uppercase tracking-widest">
  {featuredPromo ? (
    <button onClick={goToSignup} className="hover:underline">
      {featuredPromo.title} — {featuredPromo.discountType === 'percentage' ? `${featuredPromo.discountValue}% off` : `${formatPrice(featuredPromo.discountValue)} off`} · Shop Now
    </button>
  ) : (
    <span>Personalized recommendations, built as you shop — {settings.siteName}</span>
  )}
</div>

{/* Sticky header */}
<header className="bg-white sticky top-0 z-50 border-b border-slate-200">
  <div className="max-w-7xl mx-auto px-6">
    <div className="flex items-center justify-between py-5 gap-6">
      <Link to="/" className="font-bold text-2xl tracking-tight text-slate-900 flex items-center gap-2 shrink-0">
        {settings.logoUrl && <img src={settings.logoUrl} alt="" className="w-7 h-7 object-contain" />}
        {settings.siteName}
      </Link>

      <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-xl mx-8 relative">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 z-10" />
        <input
          type="text"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder="Search the marketplace…"
          className="w-full bg-slate-50 border-b border-slate-200 focus:border-primary pl-11 pr-32 py-3 text-sm outline-none transition"
        />
        <div className="absolute right-1 top-1/2 -translate-y-1/2">
          <button
            type="button"
            onClick={() => setCategoryDropdownOpen((v) => !v)}
            className="flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase tracking-wide border-l border-slate-200 pl-3 pr-2 py-2 hover:text-primary transition"
          >
            {selectedSearchCategory}
            <ChevronDown size={13} />
          </button>
          {categoryDropdownOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl border border-slate-200 shadow-lg py-1 z-20">
              <button
                type="button"
                onClick={() => { setSelectedSearchCategory('All Categories'); setCategoryDropdownOpen(false); }}
                className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 transition"
              >
                All Categories
              </button>
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => { setSelectedSearchCategory(cat.name); setCategoryDropdownOpen(false); }}
                  className="w-full text-left px-4 py-2 text-sm capitalize hover:bg-slate-50 transition"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </form>

      <div className="flex items-center gap-5 shrink-0">
        {/* <Link to="/login" className="hidden md:flex text-slate-500 hover:text-primary transition" aria-label="Log in">
          <Search size={0} />
        </Link> */}
        <button onClick={goToSignup} className="hidden md:block text-slate-500 hover:text-primary transition" aria-label="Wishlist">
          <Heart size={20} />
        </button>
        <button onClick={goToSignup} className="text-slate-500 hover:text-primary transition" aria-label="Cart">
          <ShoppingCart size={20} />
        </button>
        <Link to="/login" className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-primary transition">
          Log In
        </Link>
        <Link to="/signup" className="px-5 py-2.5 rounded-full bg-primary hover:bg-primary-dark text-white text-sm font-semibold transition">
          Sign Up
        </Link>
      </div>
    </div>

    <nav className="hidden md:flex items-center gap-8 py-3 border-t border-slate-100 overflow-x-auto">
      {categories.slice(0, 5).map((cat) => (
        <button
          key={cat._id}
          onClick={goToSignup}
          className="text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-primary transition whitespace-nowrap capitalize"
        >
          {cat.name}
        </button>
      ))}
      <button onClick={goToSignup} className="text-xs font-semibold uppercase tracking-wider text-primary border-b-2 border-primary pb-3 -mb-3 ml-auto whitespace-nowrap">
        Discover
      </button>
    </nav>
  </div>
</header>

{/* Hero — real auto-rotating carousel of actual trending products */}
{trending.length > 0 && (
  <section className="relative w-full h-[70vh] md:h-[80vh] overflow-hidden bg-slate-900">
   {heroProducts.slice(0, 3).map((p, i) => (
      <motion.div
        key={p._id}
        initial={{ opacity: 0 }}
        animate={{ opacity: heroSlide === i ? 1 : 0 }}
        transition={{ duration: 0.8 }}
        className="absolute inset-0"
      >
        {p.images?.[0] && (
          <img src={p.images[0]} alt="" className="absolute inset-0 w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/85 via-slate-900/40 to-transparent" />
      </motion.div>
    ))}

    <div className="absolute inset-0 flex items-center">
      <div className="w-full max-w-7xl mx-auto px-6">
        <div className="max-w-2xl text-white">
          <span className="inline-block py-1 px-3 bg-white/10 backdrop-blur-sm border border-white/20 text-xs font-semibold uppercase tracking-widest mb-6 rounded-sm">
            Trending Now
          </span>
          <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
            {heroProducts[heroSlide]?.name || 'Discover Every Niche'}
          </h1>
          <p className="text-lg mb-10 text-white/80 max-w-xl">
            Curated recommendations that get sharper the more you shop — explore {settings.siteName}'s full catalogue.
          </p>
          <button
            onClick={goToSignup}
            className="bg-primary hover:bg-primary-dark text-white px-8 py-4 text-sm font-semibold uppercase tracking-widest transition inline-flex items-center gap-3"
          >
            Shop The Collection <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>

    <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-3">
      {trending.slice(0, 3).map((_, i) => (
        <button
          key={i}
          onClick={() => setHeroSlide(i)}
          className={`w-12 h-1 rounded-full overflow-hidden transition ${heroSlide === i ? 'bg-white' : 'bg-white/30 hover:bg-white/50'}`}
        />
      ))}
    </div>
  </section>
)}

{/* Category hub — real category images/gradients, no stock photography */}
{categories.length > 0 && (
  <motion.section
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.15 }}
    variants={staggerParent}
    className="max-w-7xl mx-auto px-6 py-20"
  >
    <motion.div variants={fadeUp} className="mb-10">
      <h2 className="text-3xl font-bold text-slate-900 mb-2">Explore the Curations</h2>
      <p className="text-slate-500">Shop by our foundational pillars.</p>
    </motion.div>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
      {categories.slice(0, 8).map((cat) => {
        const Icon = getCategoryIcon(cat.name);
        return (
          <motion.button
            key={cat._id}
            variants={fadeUp}
            onClick={goToSignup}
            className="group relative aspect-[3/4] overflow-hidden bg-slate-100 block text-left rounded-2xl"
          >
            {cat.image ? (
              <img src={cat.image} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-slate-800 flex items-center justify-center">
                <Icon size={48} className="text-white/70" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/10 to-transparent opacity-70 group-hover:opacity-90 transition-opacity" />
            <div className="absolute bottom-0 left-0 p-6 w-full">
              <h3 className="text-xl font-bold text-white mb-1 capitalize">{cat.name}</h3>
              <div className="flex items-center gap-2 text-white/80 text-xs font-semibold uppercase tracking-widest group-hover:text-white transition-colors">
                <span>View Edits</span>
                <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </motion.button>
        );
      })}
    </div>
  </motion.section>
)}
      {/* Category circles
      {categories.length > 0 && (
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={staggerParent}
          className="px-6 py-10 max-w-7xl mx-auto"
        >
          <div className="flex items-center gap-4 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
            {categories.map((cat) => {
              const Icon = getCategoryIcon(cat.name);
              return (
                <motion.button
                  key={cat._id}
                  variants={fadeUp}
                  onClick={goToSignup}
                  className="flex-shrink-0 flex flex-col items-center gap-3 bg-white p-3 rounded-full border border-slate-100 shadow-sm w-28 hover:shadow-md transition"
                >
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-100 flex items-center justify-center">
                    {cat.image ? (
                      <img src={cat.image} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Icon size={26} className="text-primary" />
                    )}
                  </div>
                  <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase text-center">
                    {cat.name}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.section>
      )} */}

     {/* Trending Now — real products, hover Quick Add */}
{trending.length > 0 && (
  <motion.section
    id="trending"
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.1 }}
    variants={staggerParent}
    className="max-w-7xl mx-auto px-6 py-24 border-t border-slate-100"
  >
    <motion.div variants={fadeUp} className="flex items-end justify-between mb-12">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 mb-2">Trending Now</h2>
        <p className="text-slate-500">The most sought-after pieces across all categories.</p>
      </div>
      <button onClick={goToSignup} className="hidden md:inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-primary border-b border-primary pb-1 hover:text-primary-dark transition">
        View All Trending
      </button>
    </motion.div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-16">
      {trending.slice(0, 8).map((p) => (
        <motion.article key={p._id} variants={fadeUp} className="group cursor-pointer" onClick={goToSignup}>
          <div className="relative aspect-[4/5] bg-slate-50 mb-4 overflow-hidden border border-slate-100">
            {p.images?.[0] ? (
              <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300 text-sm">No image</div>
            )}
            <span className="absolute top-4 left-4 bg-white text-slate-900 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest capitalize">
              {p.category}
            </span>
            <button
              onClick={(e) => { e.stopPropagation(); goToSignup(); }}
              className="absolute bottom-4 left-4 right-4 bg-primary text-white py-3 text-xs font-semibold uppercase tracking-widest opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-primary-dark"
            >
              Quick Add
            </button>
          </div>
          <h3 className="font-medium text-slate-900 text-sm mb-1">{p.name}</h3>
          <p className="font-bold text-slate-900">{formatPrice(p.promotion ? p.promotion.finalPrice : p.price)}</p>
        </motion.article>
      ))}
    </div>
  </motion.section>
)}

{/* Editorial spotlight banner */}
<motion.section
  initial="hidden"
  whileInView="visible"
  viewport={{ once: true, amount: 0.3 }}
  variants={fadeUp}
  className="relative h-[420px] overflow-hidden group"
>
  {(categories.find((c) => c.name === 'home & living')?.image || trending[4]?.images?.[0]) ? (
    <img
      src={categories.find((c) => c.name === 'home & living')?.image || trending[4]?.images?.[0]}
      alt=""
      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
    />
  ) : (
    <div className="absolute inset-0 bg-gradient-to-br from-primary to-slate-900" />
  )}
  <div className="absolute inset-0 bg-primary/30 group-hover:bg-primary/50 transition-colors duration-500" />
  <div className="relative z-10 h-full flex items-center justify-center text-center px-6">
    <div className="max-w-md">
      <span className="inline-block px-3 py-1 bg-white/90 backdrop-blur-md text-primary text-xs font-semibold uppercase tracking-widest mb-6">
        {featuredPromo ? 'Limited Time' : 'Curated'}
      </span>
      <h2 className="text-3xl font-bold text-white mb-4">
        {featuredPromo ? featuredPromo.title : 'The New Minimalism'}
      </h2>
      <p className="text-white/90 mb-8">
        {featuredPromo
          ? (featuredPromo.description || 'Take advantage of this sale while it lasts.')
          : 'Foundational pieces, curated across every category, matched to how you shop.'}
      </p>
      <button
        onClick={goToSignup}
        className="inline-block border border-white text-white px-8 py-3 text-xs font-semibold uppercase tracking-widest hover:bg-white hover:text-primary transition-colors"
      >
        {featuredPromo ? 'Shop the Sale' : 'Explore Now'}
      </button>
    </div>
  </div>
</motion.section>

{/* Trust elements — honest claims only, matched to what's actually built */}
<motion.section
  initial="hidden"
  whileInView="visible"
  viewport={{ once: true, amount: 0.3 }}
  variants={staggerParent}
  className="bg-slate-50 py-16"
>
  <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
    {[
      { icon: Lock, title: 'Secure Sign-In', desc: 'JWT-authenticated accounts keep your data protected.' },
      { icon: Sparkles, title: 'Personalized Picks', desc: 'A recommendation engine that learns as you shop.' },
      { icon: ShieldCheck, title: 'Simple Checkout', desc: 'A streamlined, transparent cart-to-order flow.' },
      { icon: DollarSign, title: 'Multi-Currency Pricing', desc: 'Shop in USD, GBP, EUR, XAF, NGN, or CAD.' },
    ].map(({ icon: Icon, title, desc }) => (
      <motion.div key={title} variants={fadeUp} className="flex flex-col items-center">
        <Icon size={28} className="text-primary mb-4" />
        <h4 className="font-semibold text-slate-900 mb-2 text-sm">{title}</h4>
        <p className="text-xs text-slate-500 max-w-xs">{desc}</p>
      </motion.div>
    ))}
  </div>
</motion.section>

      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={staggerParent}
        className="max-w-7xl mx-auto px-6 py-24"
      >
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={staggerParent}
        >
          {filteredProducts.slice(0, 8).map((p) => (
            <motion.div key={p._id} variants={fadeUp} className="group">
              <div className="aspect-square bg-slate-50 rounded-2xl relative overflow-hidden">
                {p.images?.[0] ? (
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300 text-sm">No image</div>
                )}
                <button
                  onClick={goToSignup}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white flex items-center justify-center hover:scale-105 transition"
                  aria-label="Add to wishlist"
                >
                  <Heart size={15} className="text-slate-400" />
                </button>
                {p.promotion && (
                  <span className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-full">
                    -{p.promotion.discountType === 'percentage' ? `${p.promotion.discountValue}%` : formatPrice(p.promotion.discountValue)}
                  </span>
                )}
              </div>
              <h4 className="font-medium text-gray-900 mt-3 text-sm truncate">{p.name}</h4>
              {p.ratingCount > 0 && (
                <p className="flex items-center gap-1 text-xs text-amber-500 mt-0.5">
                  <Star size={11} fill="currentColor" /> {p.avgRating.toFixed(1)}
                </p>
              )}
              <div className="flex justify-between items-center mt-2">
                <span className="font-bold text-base text-slate-900">
                  {formatPrice(p.promotion ? p.promotion.finalPrice : p.price)}
                </span>
                <button
                  onClick={goToSignup}
                  className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition"
                  aria-label="Add to cart"
                >
                  <ShoppingCart size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <button
          onClick={goToSignup}
          className="border border-slate-200 hover:border-slate-400 rounded-full px-6 py-2.5 text-sm font-medium mx-auto block mt-10 transition"
        >
          See More
        </button>
      </motion.section>

      {/* How it works — real, honest, replaces fabricated testimonials */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={staggerParent}
        className="max-w-6xl mx-auto px-6 py-16"
      >
        <motion.div variants={fadeUp} className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">How {settings.siteName} Learns Your Taste</h2>
          <p className="text-slate-500 mt-2 max-w-xl mx-auto text-sm">
            Every interaction quietly shapes what we show you next — no manual setup required.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          {[
            { icon: Search, step: '01', title: 'You browse', desc: 'Every product you view, search for, or add to cart is logged as a signal of your taste.' },
            { icon: Brain, step: '02', title: 'We learn', desc: 'Our engine blends your behavior with product similarity and category trends to build your profile.' },
            { icon: Gift, step: '03', title: 'You get matched', desc: 'Recommendations arrive with a confidence score, so you always know how closely they fit your taste.' },
          ].map(({ icon: Icon, step, title, desc }) => (
            <motion.div key={step} variants={fadeUp} className="relative">
              <span className="text-6xl font-bold text-slate-100 absolute -top-4 -left-1 select-none">{step}</span>
              <div className="relative pt-6">
                <div className="w-11 h-11 rounded-xl bg-primary text-white flex items-center justify-center mb-4">
                  <Icon size={20} />
                </div>
                <h3 className="font-semibold text-slate-900">{title}</h3>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">{desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* Real stats */}
      {stats && (
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={fadeUp}
          className="border-y border-slate-100 bg-white"
        >
          <div className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-3 divide-x divide-slate-200">
            <div className="text-center px-4">
              <p className="text-3xl font-bold text-slate-900">{stats.totalProducts}+</p>
              <p className="text-sm text-slate-500 mt-1">Products</p>
            </div>
            <div className="text-center px-4">
              <p className="text-3xl font-bold text-slate-900">{stats.totalCategories}</p>
              <p className="text-sm text-slate-500 mt-1">Categories</p>
            </div>
            <div className="text-center px-4">
              <p className="text-3xl font-bold text-slate-900">{stats.totalBrands}+</p>
              <p className="text-sm text-slate-500 mt-1">Brands</p>
            </div>
          </div>
        </motion.section>
      )}

      {/* Popular brands — real catalogue data, not implied partnerships */}
      {brands.length > 0 && (
        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={staggerParent}
          className="px-6 py-10 max-w-7xl mx-auto"
        >
          <motion.p variants={fadeUp} className="text-center text-xs font-semibold text-slate-400 uppercase tracking-wider mb-6">
            Brands in our catalogue
          </motion.p>
          <div className="flex flex-wrap justify-center items-center gap-3 opacity-60">
            {brands.map((b) => (
              <motion.span key={b} variants={fadeUp} className="px-4 py-2 rounded-full border border-slate-200 text-sm font-semibold text-slate-600">
                {b}
              </motion.span>
            ))}
          </div>
        </motion.section>
      )}

      {/* Final CTA */}
      <motion.section
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        variants={fadeUp}
        className="max-w-4xl mx-auto px-6 py-20 text-center"
      >
        <h2 className="text-3xl font-bold text-slate-900">Ready to shop smarter?</h2>
        <p className="text-slate-500 mt-3 mb-8">Create your free account and start getting personalized picks today.</p>
        <button
          onClick={goToSignup}
          className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-primary hover:bg-primary-dark text-white font-semibold transition"
        >
          Get Started
          <ArrowRight size={18} />
        </button>
      </motion.section>

      {/* Footer */}
      <footer className="bg-[#0A0A0A] text-white pt-16 pb-6 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 pb-12 border-b border-white/10">
          <div>
            <span className="font-bold text-xl flex items-center gap-2">
              {settings.logoUrl && <img src={settings.logoUrl} alt="" className="w-6 h-6 object-contain" />}
              {settings.siteName}
            </span>
            <p className="text-white/50 text-sm mt-3 max-w-xs">
              A marketplace that learns what you love, one interaction at a time.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-4">Explore</h4>
            <ul className="space-y-2 text-sm text-white/50">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat._id}>
                  <button onClick={goToSignup} className="hover:text-white transition capitalize">{cat.name}</button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm text-white/50">
              <li><button onClick={goToSignup} className="hover:text-white transition">Help Center</button></li>
              <li><button onClick={goToSignup} className="hover:text-white transition">Track an Order</button></li>
              <li><button onClick={goToSignup} className="hover:text-white transition">Contact Us</button></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-white/40">
          <span>© 2026 {settings.siteName}. All rights reserved.</span>
          <div className="flex gap-4">
            <span>Privacy Policy</span>
            <span>Terms of Use</span>
          </div>
        </div>
      </footer>
    </div>
  );
}