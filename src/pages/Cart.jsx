import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import Navbar from '../components/Navbar';
import Toast from '../components/Toast';
import { SkeletonBlock } from '../components/Skeleton';
import { getCart, updateCartItem, removeCartItem } from '../api/cart';
import { useCurrency } from '../context/CurrencyContext';

export default function Cart() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();

  const loadCart = () => {
    setLoading(true);
    getCart().then((data) => setCart(data.cart)).finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCart();
  }, []);

  const handleQuantityChange = async (productId, newQty) => {
    if (newQty < 1) return;
    setCart((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.productId._id === productId ? { ...item, quantity: newQty } : item
      ),
    }));
    await updateCartItem(productId, newQty);
  };

  const handleRemove = async (productId) => {
    setCart((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.productId._id !== productId),
    }));
    await removeCartItem(productId);
    setToast('Removed from cart');
    setTimeout(() => setToast(''), 2000);
  };

  const items = cart?.items || [];
  const getItemPrice = (item) => (item.productId.promotion ? item.productId.promotion.finalPrice : item.productId.price);
  const subtotal = items.reduce((sum, item) => sum + getItemPrice(item) * item.quantity, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <SkeletonBlock className="h-8 w-56 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl border border-slate-200 p-4 flex gap-4">
                  <SkeletonBlock className="w-24 h-24 rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <SkeletonBlock className="h-4 w-1/2" />
                    <SkeletonBlock className="h-3 w-1/4" />
                    <SkeletonBlock className="h-8 w-32 mt-4" />
                  </div>
                </div>
              ))}
            </div>
            <SkeletonBlock className="h-64 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <Toast message={toast} />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold text-slate-900">Shopping Cart</h1>
        <p className="text-slate-500 mt-1">
          You have {items.length} {items.length === 1 ? 'item' : 'items'} in your cart.
        </p>

        {items.length === 0 ? (
          <div className="text-center py-20">
            <ShoppingBag size={40} className="mx-auto text-slate-300 mb-4" />
            <p className="text-slate-400 mb-4">Your cart is empty.</p>
            <Link to="/shop" className="text-primary font-semibold hover:underline">
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
            <motion.div
              className="lg:col-span-2 space-y-4"
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
            >
              {items.map((item) => (
                <motion.div
                  key={item.productId._id}
                  variants={{ hidden: { opacity: 0, x: -12 }, visible: { opacity: 1, x: 0 } }}
                  className="bg-white rounded-2xl border border-slate-200 p-4 flex gap-4"
                >
                  <Link
                    to={`/products/${item.productId._id}`}
                    className="w-24 h-24 rounded-xl bg-slate-100 overflow-hidden shrink-0"
                  >
                    {item.productId.images?.[0] ? (
                      <img src={item.productId.images[0]} alt={item.productId.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300 text-xs">No image</div>
                    )}
                  </Link>

                  <div className="flex-1 flex flex-col">
                    <div className="flex justify-between gap-3">
                      <div>
                        {item.productId.brand && (
                          <span className="text-xs font-semibold text-primary uppercase tracking-wide">
                            {item.productId.brand}
                          </span>
                        )}
                        <Link to={`/products/${item.productId._id}`}>
                          <h3 className="font-semibold text-slate-900 hover:text-primary transition">
                            {item.productId.name}
                          </h3>
                        </Link>
                        <p className="text-xs text-green-600 mt-1">
                          {item.productId.stock > 0 ? '● In Stock' : '● Out of Stock'}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        {item.productId.promotion ? (
                          <>
                            <span className="font-bold text-primary block">
                              {formatPrice(item.productId.promotion.finalPrice * item.quantity)}
                            </span>
                            <span className="text-xs text-slate-400 line-through">
                              {formatPrice(item.productId.price * item.quantity)}
                            </span>
                          </>
                        ) : (
                          <span className="font-bold text-slate-900">
                            {formatPrice(item.productId.price * item.quantity)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-auto pt-3">
                      <div className="flex items-center border border-slate-200 rounded-full">
                        <button
                          onClick={() => handleQuantityChange(item.productId._id, item.quantity - 1)}
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-full transition"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                        <button
                          onClick={() => handleQuantityChange(item.productId._id, item.quantity + 1)}
                          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-full transition"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        onClick={() => handleRemove(item.productId._id)}
                        className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 transition"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 h-fit">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Order Summary</h2>
              <div className="flex justify-between text-sm text-slate-600 mb-2">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="border-t border-slate-200 my-4" />
              <div className="flex justify-between text-lg font-bold text-slate-900 mb-6">
                <span>Total</span>
                <span className="text-primary">{formatPrice(subtotal)}</span>
              </div>
              <button
                onClick={() => navigate('/checkout')}
                className="w-full py-3 rounded-full bg-primary hover:bg-primary-dark text-white font-semibold transition flex items-center justify-center gap-2"
              >
                Proceed to Checkout
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}