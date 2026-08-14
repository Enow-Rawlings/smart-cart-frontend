import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Package, LogOut, Search, Shield, Heart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
// import { Shield } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useState } from 'react';
import { useCurrency } from '../context/CurrencyContext';


export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { settings } = useSettings();

  const { currency, setCurrency, CURRENCY_META } = useCurrency();
const [currencyOpen, setCurrencyOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="border-b border-slate-200 bg-white sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-4">
        <Link to="/" className="text-xl font-bold text-primary shrink-0 flex items-center gap-2">
  {settings.logoUrl && <img src={settings.logoUrl} alt="" className="w-7 h-7 object-contain" />}
  {settings.siteName}
</Link>

        <div className="hidden sm:flex flex-1 max-w-md relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search products…"
            className="w-full pl-10 pr-4 py-2 rounded-full bg-slate-100 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-5 ml-auto text-sm font-medium text-slate-600">
          <Link to="/shop" className="hover:text-blue-600">
            Shop
          </Link>
          {user?.role === 'admin' && (
  <Link to="/admin" className="hover:text-blue-600 flex items-center gap-1">
    <Shield size={16} />
    <span className="hidden sm:inline">Admin</span>
  </Link>
)}
          <Link to="/orders" className="hover:text-blue-600 flex items-center gap-1">
            <Package size={16} />
            <span className="hidden sm:inline">Orders</span>
          </Link>
          <Link to="/analytics" className="hover:text-blue-600 hidden sm:inline">
  Insights
</Link>
<Link to="/wishlist" className="hover:text-primary flex items-center gap-1">
  <Heart size={16} />
  <span className="hidden sm:inline">Wishlist</span>
</Link>
<Link to="/contact" className="hidden sm:flex hover:text-primary items-center gap-1">
  Support
</Link>
          <Link to="/cart" className="hover:text-primary flex items-center gap-1">
            <ShoppingCart size={16} />
            <span className="hidden sm:inline">Cart</span>
          </Link>
          <span className="hidden sm:inline text-slate-400">|</span>
          <span className="hidden sm:inline">Hi, {user?.name?.split(' ')[0]}</span>
          <div className="relative">
  <button
    onClick={() => setCurrencyOpen((v) => !v)}
    className="hover:text-primary font-medium"
  >
    {currency}
  </button>
  {currencyOpen && (
    <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl border border-slate-200 shadow-lg py-1 z-20">
      {Object.entries(CURRENCY_META).map(([code, { symbol, label }]) => (
        <button
          key={code}
          onClick={() => { setCurrency(code); setCurrencyOpen(false); }}
          className={`w-full flex items-center justify-between px-4 py-2 text-sm text-left hover:bg-slate-50 transition ${
            currency === code ? 'text-primary font-semibold' : 'text-slate-700'
          }`}
        >
          <span>{symbol} {label}</span>
          {currency === code && <span>✓</span>}
        </button>
      ))}
    </div>
  )}
</div>
          <button onClick={handleLogout} className="hover:text-blue-600 flex items-center gap-1">
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}