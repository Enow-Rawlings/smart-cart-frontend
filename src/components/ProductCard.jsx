import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Eye, BarChart2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { useWishlist } from '../context/WishlistContext';
import { useCurrency } from '../context/CurrencyContext';
import { useCompare } from '../context/CompareContext';

/**
 * Vertical product card — clean portrait layout like Amazon/Shopify.
 * Image on top, info below. Consistent height. Hover lifts + shows actions.
 */
export default function ProductCard({ product, onAddToCart, onQuickView }) {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { isComparing, toggle: toggleCompare } = useCompare();
  const wishlisted = isWishlisted(product._id);
  const comparing  = isComparing(product._id);
  const { formatPrice } = useCurrency();
  const isOut  = product.stock === 0;
  const isLow  = product.stock > 0 && product.stock <= 5;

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
        e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.12)';
        e.currentTarget.style.transform = 'translateY(-3px)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'none';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* ── IMAGE ── */}
      <Link
        to={`/products/${product._id}`}
        style={{ display: 'block', position: 'relative', overflow: 'hidden', background: 'var(--surface-3)', aspectRatio: '4/3' }}
      >
        {/* Discount badge */}
        {product.promotion && (
          <span style={{
            position: 'absolute', top: 10, left: 10, zIndex: 2,
            background: 'var(--rose)', color: '#fff',
            fontSize: '0.6875rem', fontWeight: 700,
            padding: '3px 8px', borderRadius: 6,
          }}>
            -{product.promotion.discountType === 'percentage'
              ? `${product.promotion.discountValue}%`
              : formatPrice(product.promotion.discountValue)}
          </span>
        )}

        {/* Wishlist */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={e => { e.preventDefault(); toggleWishlist(product); }}
          style={{
            position: 'absolute', top: 10, right: 10, zIndex: 2,
            width: 32, height: 32, borderRadius: '50%',
            background: wishlisted ? 'var(--rose-light)' : 'rgba(255,255,255,0.92)',
            border: 'none', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            backdropFilter: 'blur(6px)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.12)',
            opacity: 0, transition: 'opacity 0.15s',
          }}
          className="group-hover:!opacity-100"
        >
          <Heart size={14}
            fill={wishlisted ? 'var(--rose)' : 'none'}
            stroke={wishlisted ? 'var(--rose)' : '#666'} />
        </motion.button>

        {/* Product image */}
        {product.images?.[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.4s ease' }}
            className="group-hover:scale-105"
          />
        ) : (
          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem' }}>
            🛍️
          </div>
        )}

        {/* Quick-view overlay */}
        {onQuickView && (
          <div
            onClick={e => { e.preventDefault(); onQuickView(product); }}
            style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              padding: '10px',
              transform: 'translateY(100%)',
              transition: 'transform 0.2s ease',
              zIndex: 2,
            }}
            className="group-hover:translate-y-0"
          >
            <Eye size={14} color="#fff" />
            <span style={{ color: '#fff', fontSize: '0.8125rem', fontWeight: 600 }}>Quick View</span>
          </div>
        )}
      </Link>

      {/* ── INFO ── */}
      <div style={{ padding: '14px 14px 16px', display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>

        {/* Category */}
        {product.category && (
          <span style={{ fontSize: '0.6875rem', fontWeight: 600, color: 'var(--text-4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {product.category}
          </span>
        )}

        {/* Name */}
        <Link to={`/products/${product._id}`} style={{ textDecoration: 'none' }}>
          <p style={{
            fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-1)',
            lineHeight: 1.4,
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{ display: 'flex', gap: 1 }}>
              {[1,2,3,4,5].map(s => (
                <Star key={s} size={11}
                  fill={s <= Math.round(product.avgRating) ? '#F59E0B' : 'none'}
                  stroke={s <= Math.round(product.avgRating) ? '#F59E0B' : '#ccc'} />
              ))}
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-4)' }}>({product.ratingCount})</span>
          </div>
        )}

        {/* Price row + Add to cart + Compare */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: 6 }}>
          <div>
            <span style={{ fontSize: '1rem', fontWeight: 700, color: product.promotion ? 'var(--rose)' : 'var(--text-1)' }}>
              {formatPrice(product.promotion ? product.promotion.finalPrice : product.price)}
            </span>
            {product.promotion && (
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-4)', textDecoration: 'line-through', marginLeft: 6 }}>
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
            {/* Compare toggle */}
            <button
              onClick={() => toggleCompare(product)}
              style={{
                width: 34, height: 34, borderRadius: '50%',
                background: comparing ? 'var(--accent)' : 'var(--surface-3)',
                color: comparing ? '#fff' : 'var(--text-4)',
                border: comparing ? 'none' : '1px solid var(--border)',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { if (!comparing) { e.currentTarget.style.background = 'var(--accent-light)'; e.currentTarget.style.color = 'var(--accent)'; } }}
              onMouseLeave={e => { if (!comparing) { e.currentTarget.style.background = 'var(--surface-3)'; e.currentTarget.style.color = 'var(--text-4)'; } }}
              title={comparing ? 'Remove from compare' : 'Add to compare'}
              aria-label="Compare"
            >
              <BarChart2 size={14} />
            </button>

            {/* Add to cart */}
            <button
              onClick={() => !isOut && onAddToCart?.(product._id)}
              disabled={isOut}
              style={{
                width: 34, height: 34, borderRadius: '50%',
                background: isOut ? 'var(--surface-3)' : 'var(--accent)',
                color: isOut ? 'var(--text-4)' : '#fff',
                border: 'none', cursor: isOut ? 'not-allowed' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'background 0.15s, transform 0.15s',
              }}
              onMouseEnter={e => { if (!isOut) e.currentTarget.style.background = 'var(--accent-hover)'; }}
              onMouseLeave={e => { if (!isOut) e.currentTarget.style.background = 'var(--accent)'; }}
              aria-label="Add to cart"
            >
              <ShoppingCart size={15} />
            </button>
          </div>
        </div>

        {/* Low stock warning */}
        {isLow && (
          <p style={{ fontSize: '0.6875rem', color: 'var(--amber)', fontWeight: 600, marginTop: 2 }}>
            Only {product.stock} left in stock
          </p>
        )}
      </div>
    </div>
  );
}
