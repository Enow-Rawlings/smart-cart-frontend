import { useState, useEffect } from 'react';
import { Search, X, Plus, Star, TrendingUp, Save } from 'lucide-react';
import AdminLayout from '../layouts/AdminLayout';
import { getFeatured, updateFeatured } from '../api/featured';
import { getProducts } from '../api/products';

function ProductPicker({ label, icon: Icon, selected, onChange }) {
  const [search, setSearch]   = useState('');
  const [results, setResults] = useState([]);
  const [busy, setBusy]       = useState(false);

  useEffect(() => {
    if (!search.trim()) { setResults([]); return; }
    setBusy(true);
    const t = setTimeout(() => {
      getProducts({ search: search.trim(), limit: 8 })
        .then(d => setResults(d.products))
        .finally(() => setBusy(false));
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const add    = p => { if (!selected.some(s => s._id === p._id)) onChange([...selected, p]); setSearch(''); setResults([]); };
  const remove = id => onChange(selected.filter(p => p._id !== id));
  const move   = (i, dir) => {
    const a = [...selected], t = i + dir;
    if (t < 0 || t >= a.length) return;
    [a[i], a[t]] = [a[t], a[i]]; onChange(a);
  };

  return (
    <div className="rounded-2xl p-6"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
      <div className="flex items-center gap-2 mb-1">
        <Icon size={16} style={{ color: 'var(--accent)' }} />
        <h2 className="heading-lg">{label}</h2>
      </div>
      <p className="body-sm mb-5">
        {selected.length === 0
          ? 'No products curated — storefront falls back to popularity ranking.'
          : `${selected.length} product(s) curated.`}
      </p>

      {/* Selected list */}
      <div className="space-y-2 mb-4">
        {selected.map((p, i) => (
          <div key={p._id} className="flex items-center gap-3 p-3 rounded-xl"
            style={{ background: 'var(--surface-3)' }}>
            <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0" style={{ background: 'var(--surface-2)' }}>
              {p.images?.[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" />}
            </div>
            <span className="flex-1 text-sm font-medium truncate" style={{ color: 'var(--text-1)' }}>{p.name}</span>
            <div className="flex gap-0.5 shrink-0">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0}
                className="btn btn-ghost btn-icon-sm text-xs disabled:opacity-30"
                style={{ fontSize: 12 }}>▲</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === selected.length - 1}
                className="btn btn-ghost btn-icon-sm text-xs disabled:opacity-30"
                style={{ fontSize: 12 }}>▼</button>
            </div>
            <button type="button" onClick={() => remove(p._id)}
              className="btn btn-ghost btn-icon-sm shrink-0"
              style={{ color: 'var(--red)' }}>
              <X size={13} />
            </button>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={13} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: 'var(--text-4)' }} />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search products to add…"
          className="input-field pl-10 py-2.5 text-sm rounded-xl" />
        {search && (
          <div className="absolute left-0 right-0 top-full mt-1 rounded-xl overflow-hidden z-10"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-xl)', maxHeight: 220, overflowY: 'auto' }}>
            {busy
              ? <p className="p-3 text-sm" style={{ color: 'var(--text-4)' }}>Searching…</p>
              : results.length === 0
                ? <p className="p-3 text-sm" style={{ color: 'var(--text-4)' }}>No matches found.</p>
                : results.map(p => (
                    <button key={p._id} type="button" onClick={() => add(p)}
                      className="w-full flex items-center gap-3 p-3 text-left transition-colors"
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-3)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0" style={{ background: 'var(--surface-3)' }}>
                        {p.images?.[0] && <img src={p.images[0]} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <span className="text-sm flex-1 truncate" style={{ color: 'var(--text-1)' }}>{p.name}</span>
                      <Plus size={13} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                    </button>
                  ))
            }
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminFeatured() {
  const [hero, setHero]         = useState([]);
  const [trending, setTrending] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(false);

  useEffect(() => {
    getFeatured().then(d => {
      setHero(d.heroIsCurated ? d.heroProducts : []);
      setTrending(d.trendingIsCurated ? d.trendingProducts : []);
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateFeatured(hero.map(p => p._id), trending.map(p => p._id));
      setSaved(true); setTimeout(() => setSaved(false), 2200);
    } finally { setSaving(false); }
  };

  if (loading) return (
    <AdminLayout>
      <div className="page-container py-20 text-center body-sm" style={{ color: 'var(--text-4)' }}>Loading…</div>
    </AdminLayout>
  );

  return (
    <AdminLayout>
      <div className="page-container py-8 max-w-3xl">
        <h1 className="display-lg mb-1">Featured Selection</h1>
        <p className="body-md mb-8">
          Hand-pick the hero carousel and Trending Now section. Leave empty to fall back to popularity ranking.
        </p>
        <div className="space-y-5">
          <ProductPicker label="Hero Carousel" icon={Star} selected={hero} onChange={setHero} />
          <ProductPicker label="Trending Now" icon={TrendingUp} selected={trending} onChange={setTrending} />
        </div>
        <button onClick={handleSave} disabled={saving}
          className="btn btn-primary btn-lg w-full rounded-2xl mt-6 gap-2">
          <Save size={16} />
          {saved ? '✓ Saved!' : saving ? 'Saving…' : 'Save Featured Selection'}
        </button>
      </div>
    </AdminLayout>
  );
}
