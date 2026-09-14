import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { useWishlist } from '../context/WishlistContext';
import { useCurrency } from '../context/CurrencyContext';

/**
 * Compact vertical card used in Homepage recommendation grids.
 * Slightly smaller than ProductCard, same portrait layout.
 */
export default function RecommendationCard({ product, onAddToCart }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product._id);
  const { formatPrice } = useCurrency();
  const isOut = product.stock === 0;

  return (
    <div
      className="group flex flex-col overflow-hidden rounded-2xl"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        transition: 'box-shadow 0.2s ease, transform 0.2s ease',
        cursor: 'pointer',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0 6px 24px rgba(0,0,0,0.10)';
        e.currentTarget.style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* Image */}
      <Link
        to={`/products/${product._id}`}
        style={{ display: 'block', position: 'relative', overflow: 'hidden', background: 'var(--surface-3)', aspectRatio: '1/1' }}
      >
        {/* Confidence or discount badge */}
        {typeof product.confidence === 'number' ? (
          <span style={{
            position: 'absolute', top: 8, left: 8, zIndex: 2,
            background: 'var(--accent)', color: '#fff',
            fontSize: '0.625rem', fontWeight: 700,
            padding: '2px 7px', borderRadius: 5,
          }}>
            {Math.round(product.confidence * 100)}% match
          </span>
        ) : product.promotion ? (
          <span style={{
            position: 'absolute', top: 8, left: 8, zIndex: 2,
            background: 'var(--rose)', color: '#fff',
            fontSize: '0.625rem', fontWeight: 700,
            padding: '2px 7px', borderRadius: 5,
          }}>
            -{product.promotion.discountType === 'percentage'
              ? `${product.promotion.discountValue}%`
              : formatPrice(product.promotion.discountValue)}
          </span>
        ) : null}

        {/* Wishlist */}
        <motion.button
          whileTap={{ scale: 0.8 }}
          onClick={e => { e.preventDefault(); toggleWishlist(product); }}
          style={{
            position: 'absolute', top: 8, right: 8, zIndex: 2,
            width: 28, height: 28, borderRadius: '50%',
            background: wishlisted ? 'var(--rose-light)' : 'rgba(255,255,255,0.9)',
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
            opacity: 0, transition: 'opacity 0.15s',
          }}
          className="group-hover:!opacity-100"
        >
          <Heart size={12}
            fill={wishlisted ? 'var(--rose)' : 'none'}
            stroke={wishlisted ? 'var(--rose)' : '#666'} />
        </motion.button>

        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.4s ease' }}
            className="group-hover:scale-105"
          />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
            🛍️
          </div>
        )}
      </Link>

      {/* Info */}
      <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: 5, flex: 1 }}>
        {/* Name */}
        <Link to={`/products/${product._id}`} style={{ textDecoration: 'none' }}>
          <p style={{
            fontSize: '0.8125rem', fontWeight: 500, color: 'var(--text-1)', lineHeight: 1.4,
            display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-1)'}
          >
            {product.name}
          </p>
        </Link>

        {/* Stars */}
        {product.ratingCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <Star size={10} fill="#F59E0B" stroke="#F59E0B" />
            <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: '#D97706' }}>
              {product.avgRating.toFixed(1)}
            </span>
          </div>
        )}

        {/* Price + cart */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 4 }}>
          <div>
            <span style={{ fontSize: '0.9375rem', fontWeight: 700, color: product.promotion ? 'var(--rose)' : 'var(--text-1)' }}>
              {formatPrice(product.promotion ? product.promotion.finalPrice : product.price)}
            </span>
            {product.promotion && (
              <span style={{ fontSize: '0.75rem', color: 'var(--text-4)', textDecoration: 'line-through', marginLeft: 5 }}>
                {formatPrice(product.price)}
              </span>
            )}
          </div>
          <button
            onClick={() => !isOut && onAddToCart?.(product._id)}
            disabled={isOut}
            style={{
              width: 30, height: 30, borderRadius: '50%',
              background: isOut ? 'var(--surface-3)' : 'var(--accent-light)',
              color: isOut ? 'var(--text-4)' : 'var(--accent)',
              border: 'none', cursor: isOut ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.15s',
              flexShrink: 0,
            }}
            onMouseEnter={e => { if (!isOut) { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.color = '#fff'; } }}
            onMouseLeave={e => { if (!isOut) { e.currentTarget.style.background = 'var(--accent-light)'; e.currentTarget.style.color = 'var(--accent)'; } }}
            aria-label="Add to cart"
          >
            <ShoppingCart size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
