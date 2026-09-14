import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Search, ArrowRight, Sparkles, ChevronLeft } from 'lucide-react';
import { getCategories } from '../api/categories';
import { getBrands } from '../api/products';
import { updatePreferences } from '../api/auth';
import { getCategoryIcon } from '../utils/categoryIcons';
import { useSettings } from '../context/SettingsContext';

const slide = {
  enter: (dir) => ({ opacity: 0, x: dir > 0 ? 40 : -40 }),
  center: { opacity: 1, x: 0 },
  exit: (dir) => ({ opacity: 0, x: dir > 0 ? -40 : 40 }),
};

export default function Onboarding() {
  const [step, setStep] = useState(0);   // 0=categories, 1=brands
  const [dir, setDir] = useState(1);
  const [cats, setCats] = useState([]);
  const [brands, setBrands] = useState([]);
  const [selCats, setSelCats] = useState([]);
  const [selBrands, setSelBrands] = useState([]);
  const [brandSearch, setBrandSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { settings } = useSettings();

  useEffect(() => {
    Promise.all([getCategories(), getBrands()])
      .then(([c, b]) => { setCats(c.categories); setBrands(b.brands); })
      .finally(() => setLoading(false));
  }, []);

  const toggleCat = (n) => setSelCats(p => p.includes(n) ? p.filter(c => c !== n) : [...p, n]);
  const toggleBrand = (b) => setSelBrands(p => p.includes(b) ? p.filter(x => x !== b) : [...p, b]);

  const goNext = () => { setDir(1); setStep(1); };
  const goBack = () => { setDir(-1); setStep(0); };

  const finish = async () => {
    setSaving(true);
    try { await updatePreferences(selCats, selBrands); }
    catch (_) { /* best-effort */ }
    navigate('/');
  };

  const filteredBrands = brands.filter(b => b.toLowerCase().includes(brandSearch.toLowerCase()));
  const canNext = selCats.length >= 3;

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
      <div className="flex items-center gap-3" style={{ color: 'var(--text-3)' }}>
        <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"/>
        </svg>
        Loading…
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header className="glass border-b px-6 py-4 flex items-center justify-between shrink-0"
        style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'var(--accent)' }}>
            <Sparkles size={13} color="#fff" />
          </div>
          <span className="font-bold" style={{ color: 'var(--accent)', letterSpacing: '-0.02em' }}>
            {settings.siteName || 'SmartCart'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {[0, 1].map(i => (
            <div key={i} className="h-1.5 rounded-full transition-all duration-300"
              style={{ width: i === step ? 28 : 8, background: i <= step ? 'var(--accent)' : 'var(--border)' }} />
          ))}
          <span className="text-xs ml-1" style={{ color: 'var(--text-4)' }}>Step {step + 1} of 2</span>
        </div>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait" custom={dir}>
          {step === 0 ? (
            <motion.div key="cats" custom={dir} variants={slide}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.28, ease: [0.16,1,0.3,1] }}
              className="h-full overflow-y-auto">
              <div className="page-container max-w-3xl py-12">
                <div className="text-center mb-10">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
                    style={{ background: 'var(--accent-light)' }}>
                    <Sparkles size={24} style={{ color: 'var(--accent)' }} />
                  </div>
                  <h1 className="display-lg mb-3">What do you love shopping for?</h1>
                  <p className="body-lg">Pick at least 3 categories to personalise your feed.</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {cats.map(cat => {
                    const Icon = getCategoryIcon(cat.name);
                    const sel = selCats.includes(cat.name);
                    return (
                      <button key={cat._id} onClick={() => toggleCat(cat.name)}
                        className="relative flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all duration-150"
                        style={{
                          background: sel ? 'var(--accent-light)' : 'var(--surface)',
                          borderColor: sel ? 'var(--accent)' : 'var(--border)',
                          boxShadow: sel ? '0 0 0 1px var(--accent)' : 'var(--shadow-sm)',
                        }}>
                        {sel && (
                          <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center"
                            style={{ background: 'var(--accent)' }}>
                            <Check size={11} color="#fff" />
                          </span>
                        )}
                        {cat.icon
                          ? <img src={cat.icon} alt="" className="w-9 h-9 object-contain" />
                          : (
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                              style={{ background: sel ? 'var(--accent)' : 'var(--surface-3)' }}>
                              <Icon size={20} style={{ color: sel ? '#fff' : 'var(--text-3)' }} />
                            </div>
                          )}
                        <span className="text-sm font-medium capitalize text-center" style={{ color: sel ? 'var(--accent)' : 'var(--text-1)' }}>
                          {cat.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="brands" custom={dir} variants={slide}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.28, ease: [0.16,1,0.3,1] }}
              className="h-full overflow-y-auto">
              <div className="page-container max-w-3xl py-12">
                <div className="text-center mb-10">
                  <h1 className="display-lg mb-3">Any favourite brands?</h1>
                  <p className="body-lg">Optional — helps surface the right products for you.</p>
                </div>
                <div className="relative mb-5">
                  <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'var(--text-4)' }} />
                  <input value={brandSearch} onChange={e => setBrandSearch(e.target.value)}
                    placeholder="Search brands…" className="input-field pl-10" />
                </div>
                <div className="flex flex-wrap gap-2">
                  {filteredBrands.map(b => {
                    const sel = selBrands.includes(b);
                    return (
                      <button key={b} onClick={() => toggleBrand(b)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border-2 transition-all"
                        style={{
                          background: sel ? 'var(--accent)' : 'var(--surface)',
                          borderColor: sel ? 'var(--accent)' : 'var(--border)',
                          color: sel ? '#fff' : 'var(--text-2)',
                        }}>
                        {sel && <Check size={12} />} {b}
                      </button>
                    );
                  })}
                  {filteredBrands.length === 0 && <p className="text-sm" style={{ color: 'var(--text-4)' }}>No brands found.</p>}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <footer className="border-t px-6 py-4 flex items-center justify-between shrink-0 glass"
        style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          {step === 1 && (
            <button onClick={goBack} className="btn btn-ghost btn-sm gap-1.5">
              <ChevronLeft size={14} /> Back
            </button>
          )}
          <p className="text-sm" style={{ color: 'var(--text-4)' }}>
            {step === 0 && !canNext && `Select ${3 - selCats.length} more categor${3 - selCats.length === 1 ? 'y' : 'ies'}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={finish} className="btn btn-ghost btn-sm" style={{ color: 'var(--text-3)' }}>
            Skip for now
          </button>
          {step === 0
            ? <button disabled={!canNext} onClick={goNext} className="btn btn-primary btn-sm gap-1.5">
                Continue <ArrowRight size={14} />
              </button>
            : <button disabled={saving} onClick={finish} className="btn btn-primary btn-sm gap-1.5">
                <Sparkles size={13} /> {saving ? 'Saving…' : 'Finish Setup'}
              </button>
          }
        </div>
      </footer>
    </div>
  );
}
