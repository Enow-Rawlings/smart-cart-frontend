import { Link } from 'react-router-dom';
// import { ShoppingCart, Star } from 'lucide-react';
import { ShoppingCart, Star, Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCurrency } from '../context/CurrencyContext';


export default function ProductCard({ product, onAddToCart }) {
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isOutOfStock = product.stock === 0;
  const { isWishlisted, toggleWishlist } = useWishlist();
 const wishlisted = isWishlisted(product._id);
 const { formatPrice } = useCurrency();
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col hover:shadow-md transition group">
      <Link to={`/products/${product._id}`} className="block aspect-[3/4] bg-slate-100 relative overflow-hidden">
        {product.promotion && (
          <span className="absolute top-2.5 left-2.5 z-10 bg-red-600 text-white text-[10px] font-bold px-2 py-1 rounded-full">
            -{product.promotion.discountType === 'percentage' ? `${product.promotion.discountValue}%` : `$${product.promotion.discountValue}`}
          </span>
        )}
        <button
  onClick={(e) => {
    e.preventDefault(); // don't navigate when clicking the heart
    toggleWishlist(product);
  }}
  className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 backdrop-blur flex items-center justify-center hover:bg-white transition"
  aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
>
  <Heart size={15} className={wishlisted ? 'fill-red-500 text-red-500' : 'text-slate-400'} />
</button>
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300 text-sm">
            No image
          </div>
        )}
      </Link>

      <div className="p-3.5 flex flex-col flex-1">
        {product.ratingCount > 0 && (
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-tight text-amber-500 mb-1">
            <Star size={11} fill="currentColor" />
            {product.avgRating.toFixed(1)} ({product.ratingCount})
          </div>
        )}

        <Link to={`/products/${product._id}`}>
          <h3 className="text-sm font-medium leading-tight text-slate-900 hover:text-primary transition line-clamp-2">
            {product.name}
          </h3>
        </Link>

        <div className="mt-2 flex items-baseline gap-2">
          {product.promotion ? (
  <>
    <span className="text-base font-bold text-primary">{formatPrice(product.promotion.finalPrice)}</span>
    <span className="text-xs text-slate-400 line-through">{formatPrice(product.price)}</span>
  </>
) : (
  <span className="text-base font-bold text-slate-900">{formatPrice(product.price)}</span>
)}
        </div>

        <p className={`text-[11px] font-medium mt-1 ${isOutOfStock ? 'text-red-500' : isLowStock ? 'text-amber-500' : 'text-green-600'}`}>
          {isOutOfStock ? '● Out of Stock' : isLowStock ? '● Low Stock' : '● In Stock'}
        </p>

        <button
          onClick={() => onAddToCart(product._id)}
          disabled={isOutOfStock}
          className="mt-auto pt-3 w-full py-2.5 rounded-lg bg-primary hover:bg-primary-dark disabled:bg-slate-300 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5"
        >
          <ShoppingCart size={14} />
          {isOutOfStock ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}