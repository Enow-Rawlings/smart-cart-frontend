import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

/* ── Auth ── */
import Login          from './pages/Login';
import Signup         from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword  from './pages/ResetPassword';

/* ── Customer ── */
import Onboarding    from './pages/Onboarding';
import Homepage      from './pages/Homepage';
import Catalogue     from './pages/Catalogue';
import ProductDetail from './pages/ProductDetail';
import Cart          from './pages/Cart';
import Checkout      from './pages/Checkout';
import Orders        from './pages/Orders';
import Analytics     from './pages/Analytics';
import Wishlist      from './pages/Wishlist';
import Contact       from './pages/Contact';
import Profile       from './pages/Profile';
import ComparePage   from './pages/ComparePage';

/* ── Admin ── */
import AdminDashboard  from './pages/AdminDashboard';
import AdminProducts   from './pages/AdminProducts';
import AdminOrders     from './pages/AdminOrders';
import AdminUsers      from './pages/AdminUsers';
import AdminCategories from './pages/AdminCategories';
import AdminPromotions from './pages/AdminPromotions';
import AdminFeatured   from './pages/AdminFeatured';
import AdminMessages   from './pages/AdminMessages';
import AdminSettings   from './pages/AdminSettings';

/* ── Public / marketing ── */
import About         from './pages/About';
import Careers       from './pages/Careers';
import Press         from './pages/Press';
import Blog          from './pages/Blog';
import HelpCenter    from './pages/HelpCenter';
import TrackOrder    from './pages/TrackOrder';
import PrivacyPolicy from './pages/PrivacyPolicy';
import ContactUs     from './pages/ContactUs';
import NotFound      from './pages/NotFound';

/* ── Guards ── */
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute     from './components/AdminRoute';
import RootRoute      from './components/RootRoute';

/* ─────────────────────────────────────────────
   Page transition wrapper
───────────────────────────────────────────── */
const pageVariants = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] } },
  exit:    { opacity: 0, y: -4, transition: { duration: 0.15, ease: [0.4, 0, 1, 1] } },
};

function Page({ children }) {
  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   Auth routes
───────────────────────────────────────────── */
function AuthRoutes() {
  return (
    <>
      <Route path="/login"                 element={<Page><Login /></Page>} />
      <Route path="/signup"                element={<Page><Signup /></Page>} />
      <Route path="/forgot-password"       element={<Page><ForgotPassword /></Page>} />
      <Route path="/reset-password/:token" element={<Page><ResetPassword /></Page>} />
    </>
  );
}

/* ─────────────────────────────────────────────
   Customer (protected) routes
───────────────────────────────────────────── */
function CustomerRoutes() {
  return (
    <>
      <Route path="/"             element={<Page><RootRoute /></Page>} />
      <Route path="/shop"         element={<ProtectedRoute><Page><Catalogue /></Page></ProtectedRoute>} />
      <Route path="/products/:id" element={<ProtectedRoute><Page><ProductDetail /></Page></ProtectedRoute>} />
      <Route path="/cart"         element={<ProtectedRoute><Page><Cart /></Page></ProtectedRoute>} />
      <Route path="/checkout"     element={<ProtectedRoute><Page><Checkout /></Page></ProtectedRoute>} />
      <Route path="/orders"       element={<ProtectedRoute><Page><Orders /></Page></ProtectedRoute>} />
      <Route path="/analytics"    element={<ProtectedRoute><Page><Analytics /></Page></ProtectedRoute>} />
      <Route path="/wishlist"     element={<ProtectedRoute><Page><Wishlist /></Page></ProtectedRoute>} />
      <Route path="/contact"      element={<ProtectedRoute><Page><Contact /></Page></ProtectedRoute>} />
      <Route path="/profile"      element={<ProtectedRoute><Page><Profile /></Page></ProtectedRoute>} />
      <Route path="/compare"      element={<ProtectedRoute><Page><ComparePage /></Page></ProtectedRoute>} />
      <Route path="/onboarding"   element={<ProtectedRoute><Page><Onboarding /></Page></ProtectedRoute>} />
    </>
  );
}

/* ─────────────────────────────────────────────
   Admin routes
───────────────────────────────────────────── */
function AdminRoutes() {
  return (
    <>
      <Route path="/admin"            element={<AdminRoute><Page><AdminDashboard /></Page></AdminRoute>} />
      <Route path="/admin/products"   element={<AdminRoute><Page><AdminProducts /></Page></AdminRoute>} />
      <Route path="/admin/orders"     element={<AdminRoute><Page><AdminOrders /></Page></AdminRoute>} />
      <Route path="/admin/users"      element={<AdminRoute><Page><AdminUsers /></Page></AdminRoute>} />
      <Route path="/admin/categories" element={<AdminRoute><Page><AdminCategories /></Page></AdminRoute>} />
      <Route path="/admin/promotions" element={<AdminRoute><Page><AdminPromotions /></Page></AdminRoute>} />
      <Route path="/admin/featured"   element={<AdminRoute><Page><AdminFeatured /></Page></AdminRoute>} />
      <Route path="/admin/messages"   element={<AdminRoute><Page><AdminMessages /></Page></AdminRoute>} />
      <Route path="/admin/settings"   element={<AdminRoute><Page><AdminSettings /></Page></AdminRoute>} />
    </>
  );
}

/* ─────────────────────────────────────────────
   Public / marketing routes (no auth)
───────────────────────────────────────────── */
function PublicRoutes() {
  return (
    <>
      <Route path="/about"          element={<Page><About /></Page>} />
      <Route path="/careers"        element={<Page><Careers /></Page>} />
      <Route path="/press"          element={<Page><Press /></Page>} />
      <Route path="/blog"           element={<Page><Blog /></Page>} />
      <Route path="/help"           element={<Page><HelpCenter /></Page>} />
      <Route path="/track-order"    element={<Page><TrackOrder /></Page>} />
      <Route path="/privacy-policy" element={<Page><PrivacyPolicy /></Page>} />
      <Route path="/terms"          element={<Page><PrivacyPolicy /></Page>} />
      <Route path="/contact-us"     element={<Page><ContactUs /></Page>} />
    </>
  );
}

/* ─────────────────────────────────────────────
   App — root router with AnimatePresence
───────────────────────────────────────────── */
export default function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={location.pathname}>
        {AuthRoutes()}
        {CustomerRoutes()}
        {AdminRoutes()}
        {PublicRoutes()}

        {/* 404 — catches everything else */}
        <Route path="*" element={<Page><NotFound /></Page>} />
      </Routes>
    </AnimatePresence>
  );
}
