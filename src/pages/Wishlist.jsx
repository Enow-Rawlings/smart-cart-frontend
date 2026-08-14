import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import Navbar from '../components/Navbar';
import Toast from '../components/Toast';
import ProductCard from '../components/ProductCard';
import { useWishlist } from '../context/WishlistContext';
import { addToCart } from '../api/cart';
import { useState } from 'react';

export default function Wishlist() {
  const { wishlist } = useWishlist();
  const [toast, setToast] = useState('');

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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900">Your Wishlist</h1>
        <p className="text-slate-500 mt-1 mb-8">
          {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'} saved
        </p>

        {wishlist.length === 0 ? (
          <div className="text-center py-20">
            <Heart size={40} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-400 mb-4">Nothing saved yet.</p>
            <Link to="/shop" className="text-primary font-semibold hover:underline">
              Browse products
            </Link>
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5"
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
          >
            {wishlist.map((product) => (
              <motion.div key={product._id} variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}>
                <ProductCard product={product} onAddToCart={handleAddToCart} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
