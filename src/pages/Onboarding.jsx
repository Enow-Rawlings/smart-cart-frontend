import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shirt, Laptop, Sofa, Sparkles, Dumbbell, UtensilsCrossed, ShoppingBag } from 'lucide-react';
import { getCategories } from '../api/categories';
import { getBrands } from '../api/products';
import { updatePreferences } from '../api/auth';
import { useAuth } from '../context/AuthContext';


// Maps known category names to an emoji icon; falls back to a generic bag icon
// for any category that doesn't match — keeps this working even as the catalogue grows.
const CATEGORY_ICONS = {
  fashion: Shirt,
  electronics: Laptop,
  'home & living': Sofa,
  beauty: Sparkles,
  sports: Dumbbell,
  kitchen: UtensilsCrossed,
};
const DefaultIcon = ShoppingBag;

export default function Onboarding() {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [brandSearch, setBrandSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const navigate = useNavigate();
  const { setUser } = useAuth() || {};

  useEffect(() => {
    Promise.all([getCategories(), getBrands()])
      .then(([catData, brandData]) => {
        setCategories(catData.categories);
        setBrands(brandData.brands);
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleCategory = (cat) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleBrand = (brand) => {
    setSelectedBrands((prev) =>
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  const filteredBrands = brands.filter((b) =>
    b.toLowerCase().includes(brandSearch.toLowerCase())
  );

  const canContinue = selectedCategories.length >= 3;

  const handleContinue = async () => {
    setSaving(true);
    try {
      await updatePreferences(selectedCategories, selectedBrands);
      navigate('/');
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = () => {
    navigate('/');
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-400">Loading…</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Top bar */}
      <header className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <span className="text-xl font-bold text-blue-600">SmartCart</span>
      </header>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-slate-200">
        <div className="h-full bg-blue-600 w-full" />
      </div>

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 text-center">
          Tailor your shopping experience
        </h1>
        <p className="text-slate-500 text-center mt-3 max-w-xl mx-auto">
          Tell us what you love. Your selections help us curate a feed of products designed
          specifically for your style.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-12">
          {/* Categories */}
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Preferred Categories</h2>
            <p className="text-sm text-slate-500 mb-4">Select at least 3</p>
            <div className="grid grid-cols-2 gap-3">
            {categories.map((cat) => {
  const isSelected = selectedCategories.includes(cat.name);
  const Icon = CATEGORY_ICONS[cat.name.toLowerCase()] || DefaultIcon;
  return (
    <button
      key={cat._id}
      type="button"
      onClick={() => toggleCategory(cat.name)}
      className={`p-5 rounded-xl border-2 flex flex-col items-center gap-2 transition ${
        isSelected
          ? 'border-blue-600 bg-blue-50'
          : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      {cat.icon ? (
  <img src={cat.icon} alt="" className="w-6 h-6 object-contain" />
) : (
  <Icon size={26} className="text-slate-700" />
)}
<span className="text-sm font-medium text-slate-800 capitalize">{cat.name}</span>
    </button>
  );
})}
              {categories.length === 0 && (
                <p className="col-span-2 text-sm text-slate-400">No categories available yet.</p>
              )}
            </div>
          </div>

          {/* Brands */}
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Favorite Brands</h2>
            <p className="text-sm text-slate-500 mb-4">Search or pick from available brands</p>
            <input
              type="text"
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              placeholder="Search brands…"
              className="w-full px-4 py-3 rounded-lg bg-slate-100 border border-transparent focus:border-blue-500 focus:bg-white outline-none transition mb-4"
            />
            <div className="flex flex-wrap gap-2">
              {filteredBrands.map((brand) => {
                const isSelected = selectedBrands.includes(brand);
                return (
                  <button
                    key={brand}
                    type="button"
                    onClick={() => toggleBrand(brand)}
                    className={`px-4 py-2 rounded-full border text-sm font-medium transition ${
                      isSelected
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
              {filteredBrands.length === 0 && (
                <p className="text-sm text-slate-400">No matching brands.</p>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer bar */}
      <footer className="border-t border-slate-200 px-6 py-5 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          {canContinue ? '' : `Choose at least 3 categories to continue`}
        </p>
        <div className="flex items-center gap-6">
          <button onClick={handleSkip} className="text-slate-500 font-medium hover:text-slate-700">
            Skip for Now
          </button>
          <button
            onClick={handleContinue}
            disabled={!canContinue || saving}
            className="px-8 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-semibold transition"
          >
            {saving ? 'Saving…' : 'Continue'}
          </button>
        </div>
      </footer>
    </div>
  );
}