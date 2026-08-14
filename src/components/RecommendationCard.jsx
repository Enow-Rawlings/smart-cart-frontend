import { Link } from 'react-router-dom';
// import { ShoppingCart, Star } from 'lucide-react';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCurrency } from '../context/CurrencyContext';

export default function RecommendationCard({ product, onAddToCart }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product._id);
  const { formatPrice } = useCurrency();

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-md transition relative">
      {typeof product.confidence === 'number' && (
        <span className="absolute top-2 left-2 z-10 text-xs font-semibold px-2 py-1 rounded-full" style={{ backgroundColor: 'color-mix(in srgb, var(--color-primary) 15%, white)', color: 'var(--color-primary)' }}>
          {Math.round(product.confidence * 100)}% Match
        </span>
      )}

      {/* <Link to={`/products/${product._id}`} className="block aspect-square bg-slate-100">
        {product.images?.[0] ? (
          <img src={product.images[0]} alt={product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300 text-sm">
            No image
          </div>
        )}
      </Link> */}

      <Link to={`/products/${product._id}`} className="block aspect-square bg-slate-100 relative">
  <button
    onClick={(e) => { e.preventDefault(); toggleWishlist(product); }}
    className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white/90 backdrop-blur flex items-center justify-center hover:bg-white transition"
    aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
  >
    <Heart size={13} className={wishlisted ? 'fill-red-500 text-red-500' : 'text-slate-400'} />
  </button>
  </Link>

      <div className="p-3">
        <Link to={`/products/${product._id}`}>
          <h4 className="font-medium text-sm text-slate-900 hover:text-blue-600 transition truncate">
            {product.name}
          </h4>
        </Link>
        {product.ratingCount > 0 && (
          <p className="text-xs text-amber-500 mt-0.5 flex items-center gap-1">
            <Star size={12} fill="currentColor" /> {product.avgRating.toFixed(1)}
          </p>
        )}
        <div className="flex items-center justify-between mt-1">
          <span className="font-bold text-sm text-slate-900">{formatPrice(product.price)}</span>
          <button
            onClick={() => onAddToCart(product._id)}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center"
            aria-label="Add to cart"
          >
            <ShoppingCart size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}