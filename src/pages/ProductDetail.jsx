import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Minus, Plus, ShoppingCart, Heart, Star } from 'lucide-react';
import Navbar from '../components/Navbar';
import Toast from '../components/Toast';
import RecommendationCard from '../components/RecommendationCard';
import { SkeletonBlock } from '../components/Skeleton';
import { getProductById, getSimilarProducts } from '../api/products';
import { addToCart } from '../api/cart';
import { useWishlist } from '../context/WishlistContext';
import { useCurrency } from '../context/CurrencyContext';
export default function ProductDetail() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { formatPrice } = useCurrency();
  useEffect(() => {
    setLoading(true);
    setActiveImage(0);
    setQuantity(1);

    getProductById(id).then((data) => setProduct(data.product)).finally(() => setLoading(false));
    getSimilarProducts(id).then((data) => setSimilar(data.products)).catch(() => setSimilar([]));
  }, [id]);

  const handleAddToCart = async (productId, qty = 1) => {
    try {
      await addToCart(productId, qty);
      setToast('Added to cart');
      setTimeout(() => setToast(''), 2000);
    } catch (err) {
      setToast(err.response?.data?.message || 'Could not add to cart');
      setTimeout(() => setToast(''), 2000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <SkeletonBlock className="h-4 w-48 mb-6" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <SkeletonBlock className="aspect-[3/4] w-full rounded-2xl" />
            <div className="space-y-3">
              <SkeletonBlock className="h-4 w-20" />
              <SkeletonBlock className="h-8 w-3/4" />
              <SkeletonBlock className="h-5 w-32" />
              <SkeletonBlock className="h-24 w-full mt-4 rounded-xl" />
              <SkeletonBlock className="h-12 w-full mt-6 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <p className="text-center text-slate-400 py-20">Product not found.</p>
      </div>
    );
  }

  const isOutOfStock = product.stock === 0;
  const wishlisted = isWishlisted(product._id);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <Toast message={toast} />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="text-sm text-slate-500 mb-6 capitalize">
          <Link to={`/shop?category=${product.category}`} className="hover:text-primary">{product.category}</Link>
          <span className="mx-2">›</span>
          <span className="text-slate-700">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Image gallery */}
          <div>
            <div className="aspect-[3/4] bg-slate-100 rounded-2xl overflow-hidden mb-3 relative">
              <button
                onClick={() => toggleWishlist(product)}
                className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-white/90 backdrop-blur flex items-center justify-center hover:bg-white transition"
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              >
                <Heart size={18} className={wishlisted ? 'fill-red-500 text-red-500' : 'text-slate-400'} />
              </button>
              {product.images?.[activeImage] ? (
                <img src={product.images[activeImage]} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-300">No image</div>
              )}
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-2">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition ${i === activeImage ? 'border-primary' : 'border-transparent'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            {product.brand && (
              <span className="text-sm font-semibold text-primary uppercase tracking-wide">{product.brand}</span>
            )}
            <h1 className="text-3xl font-bold text-slate-900 mt-1">{product.name}</h1>

            <div className="flex items-center gap-3 mt-2">
              {product.ratingCount > 0 && (
                <>
                  <span className="flex items-center gap-1 text-amber-500 text-sm font-semibold">
                    <Star size={14} fill="currentColor" /> {product.avgRating.toFixed(1)}
                    <span className="text-slate-400 font-normal">({product.ratingCount} reviews)</span>
                  </span>
                  <span className="text-slate-300">|</span>
                </>
              )}
              <span className={`text-sm font-medium ${isOutOfStock ? 'text-red-500' : 'text-green-600'}`}>
                {isOutOfStock ? 'Out of Stock' : 'In Stock'}
              </span>
            </div>

            {product.promotion ? (
  <div className="flex items-center gap-3 mt-4">
    <span className="text-3xl font-bold text-red-600">{formatPrice(product.promotion.finalPrice)}</span>
    <span className="text-xl text-slate-400 line-through">{formatPrice(product.price)}</span>
    <span className="bg-red-100 text-red-700 text-xs font-bold px-2.5 py-1 rounded-full">
      {product.promotion.promotionTitle}
    </span>
  </div>
) : (
  <p className="text-3xl font-bold text-slate-900 mt-4">{formatPrice(product.price)}</p>
)}

            {product.description && (
              <p className="text-slate-600 bg-white border border-slate-200 rounded-xl p-4 mt-4 leading-relaxed">
                {product.description}
              </p>
            )}

            <div className="flex items-center gap-4 mt-6">
              <div className="flex items-center border border-slate-200 rounded-full">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="w-10 h-11 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-full transition">
                  <Minus size={15} />
                </button>
                <span className="w-10 text-center font-medium">{quantity}</span>
                <button onClick={() => setQuantity((q) => q + 1)} className="w-10 h-11 flex items-center justify-center text-slate-600 hover:bg-slate-100 rounded-full transition">
                  <Plus size={15} />
                </button>
              </div>

              <button
                onClick={() => handleAddToCart(product._id, quantity)}
                disabled={isOutOfStock}
                className="flex-1 py-3 rounded-full bg-primary hover:bg-primary-dark disabled:bg-slate-300 text-white font-semibold transition flex items-center justify-center gap-2"
              >
                <ShoppingCart size={17} />
                {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>
          </div>
        </div>

        {similar.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-slate-900">You Might Also Like</h2>
            <p className="text-sm text-slate-500 mb-6">Recommended based on shared category, tags, and brand.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
              {similar.map((p) => (
                <RecommendationCard key={p._id} product={p} onAddToCart={handleAddToCart} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}