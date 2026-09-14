import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, SlidersHorizontal, X, ChevronDown, Star,
  Package, ShoppingCart, Heart,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import ProductCard from '../components/ProductCard';
import { Toast, useToast } from '../components/ui/Toast';
import { getProducts } from '../api/products';
import { getCategories } from '../api/categories';
import { addToCart } from '../api/cart';
import { useWishlist } from '../context/WishlistContext';
import { useCurrency } from '../context/CurrencyContext';

/* ─────────────────────────────────────────
   QUICK-VIEW MODAL
───────────────────────────────────────── */
function QuickViewModal({ product, onClose }) {
  const { formatPrice } = useCurrency();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { show: showToast } = useToast();
  const [qty, setQty] = useState(1);
  const wishlisted = product ? isWishlisted(product._id) : false;

  useEffect(() => {
    const fn = e => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, [onClose]);

  const handleAdd = async () => {
    try { await addToCart(product._id, qty); showToast('Added to cart'); onClose(); }
    catch { showToast('Could not add to cart', 'error'); }
  };

  if (!product) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
        onClick={onClose} />
      <motion.div initial={{ opacity: 0, scale: 0.95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.22, ease: [0.16,1,0.3,1] }}
        style={{
          position: 'relative', width: '100%', maxWidth: 620,
          background: 'var(--surface)', borderRadius: 20, overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
        }}>
        {/* Close */}
        <button onClick={onClose} style={{ position: 'absolute', top: 14, right: 14, zIndex: 2, width: 32, height: 32, borderRadius: '50%', border: '1px solid var(--border)', background: 'var(--surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <X size={16} style={{ color: 'var(--text-3)' }} />
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
          {/* Image */}
          <div style={{ background: 'var(--surface-3)', aspectRatio: '1/1', position: 'relative' }}>
            {product.images?.[0]
              ? <img src={product.images[0]} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>🛍️</div>
            }
            {product.promotion && (
              <span style={{ position: 'absolute', top: 12, left: 12, background: 'var(--rose)', color: '#fff', fontSize: '0.6875rem', fontWeight: 700, padding: '3px 9px', borderRadius: 6 }}>
                -{product.promotion.discountType === 'percentage' ? `${product.promotion.discountValue}%` : formatPrice(product.promotion.discountValue)}
              </span>
            )}
          </div>

          {/* Info */}
          <div style={{ padding: '24px 24px 24px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ fontSize: '0.6875rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--text-4)' }}>
              {product.category}
            </span>
            <h2 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)', lineHeight: 1.4 }}>{product.name}</h2>
            {product.ratingCount > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {[1,2,3,4,5].map(s => <Star key={s} size={12} fill={s <= Math.round(product.avgRating) ? '#F59E0B' : 'none'} stroke={s <= Math.round(product.avgRating) ? '#F59E0B' : '#ccc'} />)}
                <span style={{ fontSize: '0.75rem', color: 'var(--text-4)' }}>({product.ratingCount})</span>
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: '1.375rem', fontWeight: 800, color: product.promotion ? 'var(--rose)' : 'var(--text-1)', letterSpacing: '-0.02em' }}>
                {formatPrice(product.promotion ? product.promotion.finalPrice : product.price)}
              </span>
              {product.promotion && <span style={{ fontSize: '0.875rem', color: 'var(--text-4)', textDecoration: 'line-through' }}>{formatPrice(product.price)}</span>}
            </div>
            {product.description && <p style={{ fontSize: '0.8125rem', color: 'var(--text-3)', lineHeight: 1.65, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{product.description}</p>}

            {/* Qty */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
                <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ width: 34, height: 36, border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.125rem', color: 'var(--text-2)' }}>−</button>
                <span style={{ width: 36, textAlign: 'center', fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-1)' }}>{qty}</span>
                <button onClick={() => setQty(q => q + 1)} style={{ width: 34, height: 36, border: 'none', background: 'none', cursor: 'pointer', fontSize: '1.125rem', color: 'var(--text-2)' }}>+</button>
              </div>
              <button onClick={handleAdd} disabled={product.stock === 0}
                style={{ flex: 1, height: 36, background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '0.875rem', cursor: product.stock === 0 ? 'not-allowed' : 'pointer', opacity: product.stock === 0 ? 0.5 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <ShoppingCart size={15} /> {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>

            <button onClick={() => toggleWishlist(product)}
              style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 14px', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, color: wishlisted ? 'var(--rose)' : 'var(--text-2)' }}>
              <Heart size={14} fill={wishlisted ? 'var(--rose)' : 'none'} stroke={wishlisted ? 'var(--rose)' : 'currentColor'} />
              {wishlisted ? 'Saved to Wishlist' : 'Save to Wishlist'}
            </button>

            <Link to={`/products/${product._id}`} onClick={onClose}
              style={{ textAlign: 'center', fontSize: '0.8125rem', color: 'var(--accent)', textDecoration: 'none', marginTop: 4 }}>
              View full details →
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ─────────────────────────────────────────
   PRODUCT SKELETON
───────────────────────────────────────── */
function ProductSkeleton() {
  return (
    <div style={{ borderRadius: 16, overflow: 'hidden', background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="skeleton" style={{ aspectRatio: '4/3', borderRadius: 0 }} />
      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="skeleton" style={{ height: 11, width: '50%', borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 13, width: '90%', borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 13, width: '70%', borderRadius: 6 }} />
        <div className="skeleton" style={{ height: 18, width: '40%', borderRadius: 6, marginTop: 4 }} />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   FILTER ACCORDION ITEM
───────────────────────────────────────── */
function FilterGroup({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: open ? 16 : 0 }}>
      <button onClick={() => setOpen(v => !v)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', background: 'none', border: 'none', cursor: 'pointer' }}>
        <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-1)' }}>{title}</span>
        <ChevronDown size={16} style={{ color: 'var(--text-4)', transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }} />
      </button>
      {open && <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>{children}</div>}
    </div>
  );
}

function RadioOption({ checked, onChange, label }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
      <div style={{
        width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
        border: checked ? '5px solid var(--accent)' : '2px solid var(--border-strong)',
        background: 'var(--surface)',
        transition: 'border 0.15s',
      }} onClick={onChange} />
      <span style={{ fontSize: '0.875rem', color: checked ? 'var(--accent)' : 'var(--text-2)', fontWeight: checked ? 600 : 400 }}>{label}</span>
    </label>
  );
}

/* ─────────────────────────────────────────
   CATALOGUE PAGE
───────────────────────────────────────── */
export default function Catalogue() {
  const [sp] = useSearchParams();
  const { message: toast, show: showToast } = useToast();

  const [products, setProducts]     = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [drawerOpen, setDrawer]     = useState(false);
  const [quickView, setQuickView]   = useState(null);

  /* Filters */
  const [selCat,   setSelCat]   = useState(sp.get('category') || '');
  const [minRating,setRating]   = useState(0);
  const [inStock,  setInStock]  = useState(false);
  const [sortBy,   setSortBy]   = useState('');
  const [page,     setPage]     = useState(1);

  /* Search — separate state so typing doesn't trigger fetch */
  const [searchInput, setSI]     = useState(sp.get('search') || '');
  const [search,      setSearch] = useState(sp.get('search') || '');

  useEffect(() => { getCategories().then(d => setCategories(d.categories)); }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 12 };
    if (selCat)  params.category = selCat;
    if (search)  params.search   = search;
    getProducts(params).then(data => {
      let list = data.products;
      if (minRating > 0) list = list.filter(p => p.avgRating >= minRating);
      if (inStock)        list = list.filter(p => p.stock > 0);
      if (sortBy === 'price_asc')  list = [...list].sort((a,b) => a.price - b.price);
      if (sortBy === 'price_desc') list = [...list].sort((a,b) => b.price - a.price);
      if (sortBy === 'rating')     list = [...list].sort((a,b) => b.avgRating - a.avgRating);
      setProducts(list); setPagination(data.pagination);
    }).finally(() => setLoading(false));
  }, [selCat, search, page, minRating, inStock, sortBy]);

  const addToCartHandler = async id => {
    try { await addToCart(id, 1); showToast('Added to cart'); }
    catch (err) { showToast(err.response?.data?.message || 'Could not add', 'error'); }
  };

  const clearFilters = () => { setSelCat(''); setRating(0); setInStock(false); setSortBy(''); setSearch(''); setSI(''); setPage(1); };
  const activeCount = [selCat, minRating > 0, inStock, sortBy].filter(Boolean).length;

  /* ── Filter panel (reused in sidebar & drawer) ── */
  const FilterPanel = () => (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      <FilterGroup title="Category">
        <RadioOption checked={selCat === ''} onChange={() => { setSelCat(''); setPage(1); }} label="All Products" />
        {categories.map(c => (
          <RadioOption key={c._id} checked={selCat === c.name}
            onChange={() => { setSelCat(c.name); setPage(1); }} label={c.name} />
        ))}
      </FilterGroup>

      <FilterGroup title="Sort By">
        {[
          ['',           'Relevance'],
          ['price_asc',  'Price: Low → High'],
          ['price_desc', 'Price: High → Low'],
          ['rating',     'Highest Rated'],
        ].map(([v, l]) => (
          <RadioOption key={v} checked={sortBy === v} onChange={() => setSortBy(v)} label={l} />
        ))}
      </FilterGroup>

      <FilterGroup title="Customer Rating" defaultOpen={false}>
        {[4,3,2,1].map(r => (
          <label key={r} style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
            <div style={{ width: 16, height: 16, borderRadius: '50%', flexShrink: 0, border: minRating === r ? '5px solid var(--accent)' : '2px solid var(--border-strong)', background: 'var(--surface)', transition: 'border 0.15s' }} onClick={() => setRating(r)} />
            <span style={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: '0.875rem', color: minRating === r ? 'var(--accent)' : 'var(--text-2)', fontWeight: minRating === r ? 600 : 400 }}>
              {[1,2,3,4,5].map(s => <Star key={s} size={12} fill={s <= r ? '#F59E0B' : 'none'} stroke={s <= r ? '#F59E0B' : '#ccc'} />)}
              <span style={{ marginLeft: 4 }}>& up</span>
            </span>
          </label>
        ))}
        <RadioOption checked={minRating === 0} onChange={() => setRating(0)} label="Any rating" />
      </FilterGroup>

      <FilterGroup title="Availability" defaultOpen={false}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <div onClick={() => setInStock(v => !v)} style={{ width: 38, height: 22, borderRadius: 11, background: inStock ? 'var(--accent)' : 'var(--border-strong)', position: 'relative', transition: 'background 0.2s', flexShrink: 0 }}>
            <div style={{ position: 'absolute', top: 3, left: inStock ? 18 : 3, width: 16, height: 16, borderRadius: '50%', background: '#fff', transition: 'left 0.2s' }} />
          </div>
          <span style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>In Stock Only</span>
        </label>
      </FilterGroup>

      {activeCount > 0 && (
        <button onClick={clearFilters}
          style={{ marginTop: 20, padding: '10px', borderRadius: 10, background: 'var(--rose-light)', color: 'var(--rose)', border: '1px solid rgba(244,63,94,0.2)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
          Clear all filters ({activeCount})
        </button>
      )}
    </div>
  );

  return (
    <AppShell>
      <Toast message={toast} />

      {/* Quick-view */}
      <AnimatePresence>
        {quickView && <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />}
      </AnimatePresence>

      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        {/* ── TOP BAR ── */}
        <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '20px 0' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
            {/* Page title + result count */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
              <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.375rem, 3vw, 1.875rem)', color: 'var(--text-1)', letterSpacing: '-0.025em', textTransform: 'capitalize' }}>
                {selCat || 'All Products'}
              </h1>
              {!loading && (
                <span style={{ fontSize: '0.875rem', color: 'var(--text-4)', fontWeight: 500 }}>
                  {pagination.total} result{pagination.total !== 1 ? 's' : ''}
                </span>
              )}
            </div>

            {/* Search bar — full width, standalone row */}
            <div style={{ position: 'relative', maxWidth: 560, marginBottom: 16 }}>
              <Search size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-4)', pointerEvents: 'none' }} />
              <input
                value={searchInput}
                onChange={e => setSI(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { setSearch(searchInput); setPage(1); } }}
                placeholder="Search products, brands…"
                style={{
                  width: '100%', paddingLeft: 44, paddingRight: searchInput ? 44 : 16,
                  height: 44, border: '1.5px solid var(--border)', borderRadius: 12,
                  background: 'var(--surface)', fontSize: '0.9375rem', color: 'var(--text-1)',
                  outline: 'none', transition: 'border-color 0.15s',
                }}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
              {searchInput && (
                <button onClick={() => { setSI(''); setSearch(''); setPage(1); }}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-4)', display: 'flex' }}>
                  <X size={15} />
                </button>
              )}
              {searchInput !== search && searchInput && (
                <button onClick={() => { setSearch(searchInput); setPage(1); }}
                  style={{ position: 'absolute', right: 44, top: '50%', transform: 'translateY(-50%)', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 8, padding: '4px 10px', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}>
                  Search
                </button>
              )}
            </div>

            {/* Category chips + mobile filter btn */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {[{ name: '', label: 'All' }, ...categories.map(c => ({ name: c.name, label: c.name }))].map(({ name, label }) => (
                <button key={name} onClick={() => { setSelCat(name); setPage(1); }}
                  style={{
                    padding: '6px 16px', borderRadius: 999, fontSize: '0.8125rem', fontWeight: 600,
                    border: `1.5px solid ${selCat === name ? 'var(--accent)' : 'var(--border)'}`,
                    background: selCat === name ? 'var(--accent)' : 'var(--surface)',
                    color: selCat === name ? '#fff' : 'var(--text-2)',
                    cursor: 'pointer', transition: 'all 0.15s', textTransform: 'capitalize',
                    whiteSpace: 'nowrap',
                  }}>
                  {label}
                </button>
              ))}

              {/* Mobile filter button */}
              <button onClick={() => setDrawer(true)}
                style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, padding: '7px 16px', borderRadius: 10, border: '1.5px solid var(--border)', background: 'var(--surface)', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', cursor: 'pointer' }}
                className="lg:hidden-cat">
                <SlidersHorizontal size={14} />
                Filters {activeCount > 0 && `(${activeCount})`}
              </button>
            </div>
          </div>
        </div>

        {/* ── MAIN CONTENT ── */}
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '24px 16px', display: 'flex', gap: 24, alignItems: 'flex-start' }}>

          {/* ── DESKTOP SIDEBAR ── */}
          <aside style={{
            width: 240, flexShrink: 0, position: 'sticky', top: 82,
            background: 'var(--surface)', border: '1px solid var(--border)',
            borderRadius: 16, padding: '8px 20px 20px',
          }}
            className="catalogue-sidebar">
            <style>{`.catalogue-sidebar{display:none}@media(min-width:1024px){.catalogue-sidebar{display:block}}.lg\\:hidden-cat{display:flex}@media(min-width:1024px){.lg\\:hidden-cat{display:none!important}}`}</style>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 14, marginBottom: 4 }}>
              <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-1)' }}>Filters</span>
              {activeCount > 0 && (
                <button onClick={clearFilters} style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--rose)', background: 'none', border: 'none', cursor: 'pointer' }}>
                  Clear ({activeCount})
                </button>
              )}
            </div>
            <FilterPanel />
          </aside>

          {/* ── PRODUCTS ── */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {loading ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20 }}>
                {Array.from({ length: 12 }).map((_, i) => <ProductSkeleton key={i} />)}
              </div>
            ) : products.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '80px 24px', background: 'var(--surface)', borderRadius: 20, border: '1px solid var(--border)' }}>
                <Package size={40} style={{ color: 'var(--text-4)', margin: '0 auto 16px' }} />
                <p style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 8 }}>No products found</p>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-3)', marginBottom: 24 }}>Try a different search or filter combination.</p>
                <button onClick={clearFilters} style={{ padding: '10px 24px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 999, fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer' }}>
                  Clear filters
                </button>
              </div>
            ) : (
              <motion.div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20 }}
                initial="hidden" animate="visible"
                variants={{ visible: { transition: { staggerChildren: 0.04 } } }}>
                {products.map(p => (
                  <motion.div key={p._id} variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.28 } } }}>
                    <ProductCard product={p} onAddToCart={addToCartHandler} onQuickView={setQuickView} />
                  </motion.div>
                ))}
              </motion.div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 48 }}>
                <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
                  style={{ padding: '9px 18px', borderRadius: 10, border: '1.5px solid var(--border)', background: 'var(--surface)', color: 'var(--text-2)', fontWeight: 600, fontSize: '0.875rem', cursor: page <= 1 ? 'not-allowed' : 'pointer', opacity: page <= 1 ? 0.4 : 1 }}>
                  ← Prev
                </button>
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(n => (
                  <button key={n} onClick={() => setPage(n)}
                    style={{ width: 40, height: 40, borderRadius: 10, border: `1.5px solid ${n === page ? 'var(--accent)' : 'var(--border)'}`, background: n === page ? 'var(--accent)' : 'var(--surface)', color: n === page ? '#fff' : 'var(--text-2)', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer' }}>
                    {n}
                  </button>
                ))}
                <button disabled={page >= pagination.pages} onClick={() => setPage(p => p + 1)}
                  style={{ padding: '9px 18px', borderRadius: 10, border: '1.5px solid var(--border)', background: 'var(--surface)', color: 'var(--text-2)', fontWeight: 600, fontSize: '0.875rem', cursor: page >= pagination.pages ? 'not-allowed' : 'pointer', opacity: page >= pagination.pages ? 0.4 : 1 }}>
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── MOBILE FILTER DRAWER ── */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(3px)', zIndex: 50 }}
              onClick={() => setDrawer(false)} />
            <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 340, damping: 32 }}
              style={{ position: 'fixed', top: 0, left: 0, bottom: 0, width: 300, background: 'var(--surface)', zIndex: 51, overflowY: 'auto', padding: '20px 20px 40px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)' }}>Filters</span>
                <button onClick={() => setDrawer(false)} style={{ width: 30, height: 30, borderRadius: '50%', border: '1px solid var(--border)', background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <X size={15} style={{ color: 'var(--text-2)' }} />
                </button>
              </div>
              <FilterPanel />
              <button onClick={() => setDrawer(false)}
                style={{ width: '100%', marginTop: 24, padding: '13px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 12, fontWeight: 700, fontSize: '0.9375rem', cursor: 'pointer' }}>
                Show Results
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
