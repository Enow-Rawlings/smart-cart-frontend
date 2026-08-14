import { useState, useEffect } from 'react';
import { Search, X, GripVertical, Plus, Star, TrendingUp } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { getFeatured, updateFeatured } from '../api/featured';
import { getProducts } from '../api/products';

function ProductPicker({ label, selected, onChange, icon: Icon }) {
  const [search, setSearch] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!search) {
      setResults([]);
      return;
    }
    setSearching(true);
    const timeout = setTimeout(() => {
      getProducts({ search, limit: 8 }).then((data) => setResults(data.products)).finally(() => setSearching(false));
    }, 300); // debounce so we don't search on every keystroke
    return () => clearTimeout(timeout);
  }, [search]);

  const addProduct = (product) => {
    if (selected.some((p) => p._id === product._id)) return;
    onChange([...selected, product]);
    setSearch('');
    setResults([]);
  };

  const removeProduct = (id) => {
    onChange(selected.filter((p) => p._id !== id));
  };

  const moveProduct = (index, direction) => {
    const next = [...selected];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6">
      <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-1">
        <Icon size={18} className="text-primary" />
        {label}
      </h2>
      <p className="text-sm text-slate-500 mb-4">
        {selected.length === 0
          ? 'No products curated — the storefront will show real trending products automatically.'
          : `${selected.length} product(s) curated, shown in this order.`}
      </p>

      {/* Selected products, reorderable */}
      <div className="space-y-2 mb-4">
        {selected.map((p, i) => (
          <div key={p._id} className="flex items-center gap-3 bg-slate-50 rounded-lg p-2.5">
            <GripVertical size={14} className="text-slate-300" />
            <div className="w-10 h-10 rounded-lg bg-slate-200 overflow-hidden shrink-0">
              {p.images?.[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" />}
            </div>
            <span className="flex-1 text-sm font-medium text-slate-800 truncate">{p.name}</span>
            <button type="button" onClick={() => moveProduct(i, -1)} disabled={i === 0} className="text-xs text-slate-400 hover:text-primary disabled:opacity-30 px-1">▲</button>
            <button type="button" onClick={() => moveProduct(i, 1)} disabled={i === selected.length - 1} className="text-xs text-slate-400 hover:text-primary disabled:opacity-30 px-1">▼</button>
            <button type="button" onClick={() => removeProduct(p._id)} className="text-red-400 hover:text-red-600 p-1">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Search to add */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products to add…"
          className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-100 text-sm outline-none focus:ring-2 ring-primary"
        />
        {search && (
          <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-lg border border-slate-200 shadow-lg max-h-56 overflow-y-auto z-10">
            {searching ? (
              <p className="p-3 text-sm text-slate-400">Searching…</p>
            ) : results.length === 0 ? (
              <p className="p-3 text-sm text-slate-400">No matches.</p>
            ) : (
              results.map((p) => (
                <button
                  key={p._id}
                  type="button"
                  onClick={() => addProduct(p)}
                  className="w-full flex items-center gap-3 p-2.5 hover:bg-slate-50 text-left transition"
                >
                  <div className="w-8 h-8 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                    {p.images?.[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" />}
                  </div>
                  <span className="text-sm text-slate-700 truncate flex-1">{p.name}</span>
                  <Plus size={14} className="text-primary shrink-0" />
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminFeatured() {
  const [heroProducts, setHeroProducts] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getFeatured()
      .then((data) => {
        setHeroProducts(data.heroIsCurated ? data.heroProducts : []);
        setTrendingProducts(data.trendingIsCurated ? data.trendingProducts : []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateFeatured(heroProducts.map((p) => p._id), trendingProducts.map((p) => p._id));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <p className="text-center text-slate-400 py-20">Loading…</p>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="max-w-3xl mx-auto px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900">Featured Selection</h1>
        <p className="text-slate-500 mt-1 mb-8">
          Hand-pick what appears in the landing page hero carousel and Trending Now section. Leave empty to fall back to real popularity-based ranking.
        </p>

        <div className="space-y-6">
          <ProductPicker label="Hero Carousel (max 3 recommended)" selected={heroProducts} onChange={setHeroProducts} icon={Star} />
          <ProductPicker label="Trending Now Section" selected={trendingProducts} onChange={setTrendingProducts} icon={TrendingUp} />
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full mt-6 py-3 rounded-full bg-primary hover:bg-primary-dark disabled:opacity-50 text-white font-semibold transition"
        >
          {saved ? 'Saved!' : saving ? 'Saving…' : 'Save Featured Selection'}
        </button>
      </div>
    </AdminLayout>
  );
}