import { NavLink, useNavigate } from 'react-router-dom';
// import { LayoutDashboard, Package, ShoppingCart, Users, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import { LayoutDashboard, Package, ShoppingCart, Users, Tag, Percent, Settings, LogOut, Star, MessageCircle } from 'lucide-react';
const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tag },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/promotions', label: 'Promotions', icon: Percent },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
  { to: '/admin/featured', label: 'Featured', icon: Star },
  { to: '/admin/messages', label: 'Messages', icon: MessageCircle },
];

export default function AdminLayout({ children }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { settings } = useSettings();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-60 bg-white border-r border-slate-200 flex flex-col shrink-0 rounded-r-2xl">
        <div className="p-6">
  <span className="text-xl font-bold text-primary flex items-center gap-2">
    {settings.logoUrl && <img src={settings.logoUrl} alt="" className="w-6 h-6 object-contain" />}
    {settings.siteName}
  </span>
  <p className="text-xs text-slate-400 mt-0.5">Admin Console</p>
</div>

        <nav className="flex-1 px-3 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
    isActive ? 'text-primary' : 'text-slate-600 hover:bg-slate-100'
  }`
}
style={({ isActive }) => isActive ? { backgroundColor: 'color-mix(in srgb, var(--color-primary) 10%, white)' } : {}}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-slate-200">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition"
          >
            <LogOut size={18} />
            Log Out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0">{children}</main>
    </div>
  );
}