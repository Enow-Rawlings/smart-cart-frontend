import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import AppShell from '../layouts/AppShell';
import { Toast, useToast } from '../components/ui/Toast';
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../context/WishlistContext';
import { addToCart } from '../api/cart';

export default function Wishlist() {
  const { wishlist } = useWishlist();
  const { message: toast, show: showToast } = useToast();

  const handleAdd = async (pid) => {
    try { await addToCart(pid, 1); showToast('Added to cart'); }
    catch (err) { showToast(err.response?.data?.message || 'Could not add', 'error'); }
  };

  return (
    <AppShell>
      <style>{`
        .wl-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        @media (max-width: 1024px) { .wl-grid { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 640px)  { .wl-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; } }
      `}</style>
      <Toast message={toast} />
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 16px 60px' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.5rem,4vw,2.2rem)', letterSpacing: '-0.025em', color: 'var(--text-1)', marginBottom: 4 }}>Wishlist</h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-3)', marginBottom: 28 }}>{wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} saved</p>

        {wishlist.length === 0 ? (
          <div style={{ padding: '80px 24px', textAlign: 'center', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20 }}>
            <div style={{ width: 72, height: 72, borderRadius: 20, background: 'var(--surface-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
              <Heart size={30} style={{ color: 'var(--text-4)' }} />
            </div>
            <h3 style={{ fontWeight: 700, fontSize: '1.125rem', color: 'var(--text-1)', marginBottom: 8 }}>Nothing saved yet</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-3)', marginBottom: 20 }}>Tap the heart on any product to save it here.</p>
            <Link to="/shop" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 24px', background: 'var(--accent)', color: '#fff', borderRadius: 999, fontWeight: 700, fontSize: '0.9rem', textDecoration: 'none' }}>Browse Products</Link>
          </div>
        ) : (
          <motion.div className="wl-grid"
            initial="hidden" animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.05 } } }}>
            {wishlist.map(p => (
              <motion.div key={p._id}
                variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0, transition: { duration: 0.28, ease: [0.16,1,0.3,1] } } }}>
                <ProductCard product={p} onAddToCart={handleAdd} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </AppShell>
  );
}
