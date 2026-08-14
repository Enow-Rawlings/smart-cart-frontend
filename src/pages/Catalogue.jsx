import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import ProductCard from '../components/ProductCard';
import { getProducts } from '../api/products';
import { getCategories } from '../api/categories';
import { addToCart } from '../api/cart';
import { SkeletonProductGrid } from '../components/Skeleton';
import { motion, AnimatePresence } from 'framer-motion';
import Toast from '../components/Toast';
import { useSearchParams } from 'react-router-dom';


export default function Catalogue() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchParams] = useSearchParams();
const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [minRating, setMinRating] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
 const [search, setSearch] = useState(searchParams.get('search') || '');
  const [page, setPage] = useState(1);

  const [toast, setToast] = useState('');

  // load category list once
  useEffect(() => {
    getCategories().then((data) => setCategories(data.categories));
  }, []);

  // reload products whenever a filter changes
  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 12 };
    if (selectedCategory) params.category = selectedCategory;
    if (search) params.search = search;

    getProducts(params)
      .then((data) => {
        let filtered = data.products;
        // client-side filters for fields the backend doesn't support yet (rating, stock)
        if (minRating > 0) filtered = filtered.filter((p) => p.avgRating >= minRating);
        if (inStockOnly) filtered = filtered.filter((p) => p.stock > 0);

        setProducts(filtered);
        setPagination(data.pagination);
      })
      .finally(() => setLoading(false));
  }, [selectedCategory, search, page, minRating, inStockOnly]);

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

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <Toast message={toast} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col md:flex-row gap-8">
        {/* Filters sidebar */}
        <aside className="w-full md:w-56 shrink-0">
          <h2 className="font-semibold text-slate-900 mb-3">Categories</h2>
          <div className="space-y-2 mb-8">
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input
                type="radio"
                checked={selectedCategory === ''}
                onChange={() => { setSelectedCategory(''); setPage(1); }}
              />
              All
            </label>
            {categories.map((cat) => (
  <label key={cat._id} className="flex items-center gap-2 text-sm text-slate-700 capitalize cursor-pointer">
    <input
      type="radio"
      checked={selectedCategory === cat.name}
      onChange={() => { setSelectedCategory(cat.name); setPage(1); }}
    />
    {cat.name}
  </label>
))}
          </div>

          <h2 className="font-semibold text-slate-900 mb-3">Customer Rating</h2>
          <div className="space-y-2 mb-8">
            {[4, 3, 2, 1].map((r) => (
              <label key={r} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="radio"
                  checked={minRating === r}
                  onChange={() => setMinRating(r)}
                />
                {'★'.repeat(r)}{'☆'.repeat(5 - r)} & Up
              </label>
            ))}
            <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
              <input type="radio" checked={minRating === 0} onChange={() => setMinRating(0)} />
              Any rating
            </label>
          </div>

          <h2 className="font-semibold text-slate-900 mb-3">Availability</h2>
          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            In Stock Only
          </label>
        </aside>

        {/* Product grid */}
        <main className="flex-1">
          <div className="flex items-center justify-between mb-4">
  <div>
    <h1 className="text-2xl font-bold text-slate-900 capitalize">
      {selectedCategory || 'All Products'}
    </h1>
    <p className="text-sm text-slate-500">{pagination.total} results</p>
  </div>
  <input
    type="text"
    value={search}
    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
    placeholder="Search…"
    className="px-4 py-2 rounded-full bg-white border border-slate-200 text-sm outline-none focus:ring-2 ring-primary"
  />
</div>

{/* Category quick-filter chips */}
<div className="flex gap-2 overflow-x-auto pb-4 mb-2" style={{ scrollbarWidth: 'none' }}>
  <button
    onClick={() => { setSelectedCategory(''); setPage(1); }}
    className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium border transition ${
      selectedCategory === '' ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
    }`}
  >
    All
  </button>
  {categories.map((cat) => (
    <button
      key={cat._id}
      onClick={() => { setSelectedCategory(cat.name); setPage(1); }}
      className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium capitalize border transition ${
        selectedCategory === cat.name ? 'bg-primary text-white border-primary' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
      }`}
    >
      {cat.name}
    </button>
  ))}
</div>
          {loading ? (
            <SkeletonProductGrid count={9} />
          ) : products.length === 0 ? (
            <p className="text-slate-400">No products match your filters.</p>
          ) : (
           <motion.div
  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
  initial="hidden"
  animate="visible"
  variants={{
    visible: { transition: { staggerChildren: 0.05 } },
  }}
>
  {products.map((product) => (
    <motion.div
      key={product._id}
      variants={{
        hidden: { opacity: 0, y: 12 },
        visible: { opacity: 1, y: 0 },
      }}
    >
      <ProductCard product={product} onAddToCart={handleAddToCart} />
    </motion.div>
  ))}
</motion.div>
          )}

          {pagination.pages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-10">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-2 rounded-lg disabled:opacity-30 hover:bg-slate-200"
              >
                ‹
              </button>
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium ${
                    p === page ? 'bg-primary text-white' : 'hover:bg-slate-200 text-slate-600'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-2 rounded-lg disabled:opacity-30 hover:bg-slate-200"
              >
                ›
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}