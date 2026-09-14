import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Minus, Plus, ShoppingCart, Heart, Star, ChevronRight,
  Package, Truck, Shield, Sparkles, Brain, CheckCircle2,
  Share2, Bell, BellOff, Trash2, ThumbsUp, X,
} from 'lucide-react';
import AppShell from '../layouts/AppShell';
import { Toast, useToast } from '../components/ui/Toast';
import { Skeleton } from '../components/ui/Skeleton';
import RecommendationCard from '../components/RecommendationCard';
import { getProductById, getSimilarProducts, requestStockNotify, cancelStockNotify } from '../api/products';
import { getProductReviews, getMyReview, createReview, deleteReview } from '../api/reviews';
import { addToCart } from '../api/cart';
import { useWishlist } from '../context/WishlistContext';
import { useCurrency } from '../context/CurrencyContext';
import { useAuth } from '../context/AuthContext';
import { notify } from '../api/notifications';

/* ─── star row ─── */
function Stars({ value, interactive = false, onChange, size = 14 }) {
  const [hover, setHover] = useState(0);
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1,2,3,4,5].map(s => (
        <button key={s}
          type="button"
          onClick={() => interactive && onChange?.(s)}
          onMouseEnter={() => interactive && setHover(s)}
          onMouseLeave={() => interactive && setHover(0)}
          style={{
            background: 'none', border: 'none', padding: 0,
            cursor: interactive ? 'pointer' : 'default',
          }}
        >
          <Star size={size}
            fill={(interactive ? (hover || value) : value) >= s ? '#F59E0B' : 'none'}
            stroke={(interactive ? (hover || value) : value) >= s ? '#F59E0B' : '#CBD5E1'}
          />
        </button>
      ))}
    </div>
  );
}

/* ─── review card ─── */
function ReviewCard({ review, isMine, onDelete }) {
  const initials = review.userId?.name
    ? review.userId.name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()
    : '?';

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      style={{ padding: '18px 20px', borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 10 }}>
        <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg,var(--accent),#7C3AED)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.8125rem', flexShrink: 0 }}>
          {initials}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)' }}>
              {review.userId?.name || 'Anonymous'}
            </span>
            {review.verifiedPurchase && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 99, background: '#D1FAE5', color: '#059669', fontSize: '0.6875rem', fontWeight: 700 }}>
                <CheckCircle2 size={10} /> Verified Purchase
              </span>
            )}
            {isMine && (
              <span style={{ padding: '2px 8px', borderRadius: 99, background: 'var(--accent-light)', color: 'var(--accent)', fontSize: '0.6875rem', fontWeight: 700 }}>
                Your Review
              </span>
            )}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
            <Stars value={review.rating} size={13} />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-4)' }}>
              {new Date(review.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </div>
        {isMine && (
          <button onClick={onDelete}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-4)', transition: 'color 0.15s', padding: 4 }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--rose)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-4)'}
            title="Delete your review">
            <Trash2 size={15} />
          </button>
        )}
      </div>
      {review.title && (
        <p style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--text-1)', marginBottom: 6 }}>{review.title}</p>
      )}
      {review.body && (
        <p style={{ fontSize: '0.9rem', color: 'var(--text-2)', lineHeight: 1.7 }}>{review.body}</p>
      )}
    </motion.div>
  );
}

/* ─── review form ─── */
function ReviewForm({ productId, existingReview, onSaved }) {
  const [rating, setRating]   = useState(existingReview?.rating || 0);
  const [title,  setTitle]    = useState(existingReview?.title  || '');
  const [body,   setBody]     = useState(existingReview?.body   || '');
  const [saving, setSaving]   = useState(false);
  const [error,  setError]    = useState('');
  const { show: showToast }   = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) return setError('Please select a star rating.');
    setSaving(true); setError('');
    try {
      await createReview(productId, { rating, title, body });
      notify.reviewPosted();
      showToast('Review published!');
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save review.');
    } finally { setSaving(false); }
  };

  return (
    <form onSubmit={handleSubmit}
      style={{ padding: '22px', borderRadius: 18, background: 'var(--surface)', border: '1.5px solid var(--accent-border)' }}>
      <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-1)', marginBottom: 16 }}>
        {existingReview ? 'Update your review' : 'Write a review'}
      </h3>

      {/* Star picker */}
      <div style={{ marginBottom: 16 }}>
        <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 8 }}>Your rating *</p>
        <Stars value={rating} interactive onChange={setRating} size={26} />
      </div>

      {/* Title */}
      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>
          Headline (optional)
        </label>
        <input value={title} onChange={e => setTitle(e.target.value)}
          placeholder="Summarise your experience"
          style={{ width: '100%', height: 42, padding: '0 12px', border: '1.5px solid var(--border)', borderRadius: 10, background: 'var(--surface-3)', fontSize: '0.9rem', color: 'var(--text-1)', outline: 'none' }}
          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'} />
      </div>

      {/* Body */}
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-2)', display: 'block', marginBottom: 6 }}>
          Your review (optional)
        </label>
        <textarea value={body} onChange={e => setBody(e.target.value)} rows={4}
          placeholder="What did you like or dislike? Would you recommend it?"
          style={{ width: '100%', padding: '10px 12px', border: '1.5px solid var(--border)', borderRadius: 10, background: 'var(--surface-3)', fontSize: '0.9rem', color: 'var(--text-1)', outline: 'none', resize: 'vertical', minHeight: 90, lineHeight: 1.6, fontFamily: 'inherit' }}
          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'} />
      </div>

      {error && (
        <p style={{ color: 'var(--rose)', fontSize: '0.8125rem', marginBottom: 12 }}>⚠ {error}</p>
      )}

      <button type="submit" disabled={saving}
        style={{ padding: '10px 28px', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 999, fontWeight: 700, fontSize: '0.9rem', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.7 : 1, transition: 'background 0.15s' }}
        onMouseEnter={e => { if (!saving) e.currentTarget.style.background = 'var(--accent-hover)'; }}
        onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}>
        {saving ? 'Saving…' : existingReview ? 'Update Review' : 'Submit Review'}
      </button>
    </form>
  );
}

/* ─── rating distribution bars ─── */
function RatingBars({ reviews }) {
  if (!reviews.length) return null;
  const counts = [5,4,3,2,1].map(r => ({
    r, count: reviews.filter(rv => rv.rating === r).length,
  }));
  const max = Math.max(...counts.map(c => c.count), 1);
  const avg = (reviews.reduce((s,r) => s + r.rating, 0) / reviews.length).toFixed(1);

  return (
    <div style={{ display: 'flex', gap: 28, alignItems: 'center', marginBottom: 24, flexWrap: 'wrap' }}>
      {/* Big average */}
      <div style={{ textAlign: 'center', flexShrink: 0 }}>
        <p style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '3.5rem', color: 'var(--text-1)', letterSpacing: '-0.04em', lineHeight: 1 }}>{avg}</p>
        <Stars value={Math.round(parseFloat(avg))} size={16} />
        <p style={{ fontSize: '0.75rem', color: 'var(--text-4)', marginTop: 4 }}>{reviews.length} review{reviews.length !== 1 ? 's' : ''}</p>
      </div>
      {/* Distribution */}
      <div style={{ flex: 1, minWidth: 200, display: 'flex', flexDirection: 'column', gap: 6 }}>
        {counts.map(({ r, count }) => (
          <div key={r} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-3)', width: 10, textAlign: 'right', flexShrink: 0 }}>{r}</span>
            <Star size={11} fill="#F59E0B" stroke="#F59E0B" style={{ flexShrink: 0 }} />
            <div style={{ flex: 1, height: 6, background: 'var(--surface-3)', borderRadius: 99, overflow: 'hidden' }}>
              <motion.div initial={{ width: 0 }} animate={{ width: `${(count / max) * 100}%` }}
                transition={{ duration: 0.7, ease: [0.16,1,0.3,1] }}
                style={{ height: '100%', borderRadius: 99, background: r >= 4 ? '#10B981' : r === 3 ? '#F59E0B' : 'var(--rose)' }} />
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-4)', width: 16, textAlign: 'right', flexShrink: 0 }}>{count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── add-to-cart burst ─── */
function CartBurst({ show }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 1.3, opacity: 0 }} transition={{ duration: 0.35 }}
          style={{ position: 'absolute', inset: 0, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 20, background: 'rgba(16,185,129,0.12)' }}>
          <CheckCircle2 size={40} style={{ color: 'var(--emerald)' }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ═══════════════════════════════════════════════════════
   PRODUCT DETAIL PAGE
═══════════════════════════════════════════════════════ */
export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { message: toast, show: showToast } = useToast();
  const { isWishlisted, toggleWishlist }    = useWishlist();
  const { formatPrice }                     = useCurrency();

  const [product,    setProduct]    = useState(null);
  const [similar,    setSimilar]    = useState([]);
  const [reviews,    setReviews]    = useState([]);
  const [myReview,   setMyReview]   = useState(null);
  const [activeImg,  setActiveImg]  = useState(0);
  const [qty,        setQty]        = useState(1);
  const [loading,    setLoading]    = useState(true);
  const [cartBurst,  setCartBurst]  = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [notifyLoading,  setNotifyLoading]  = useState(false);
  const [notified,       setNotified]       = useState(false);
  const [reviewsTab,     setReviewsTab]     = useState('list'); // 'list' | 'write'

  const loadReviews = async () => {
    try {
      const [rv, mr] = await Promise.all([
        getProductReviews(id),
        user ? getMyReview(id) : Promise.resolve({ review: null }),
      ]);
      setReviews(rv.reviews || []);
      setMyReview(mr.review || null);
    } catch {}
  };

  useEffect(() => {
    setLoading(true); setActiveImg(0); setQty(1);
    setReviews([]); setMyReview(null); setNotified(false);
    Promise.all([
      getProductById(id),
      getSimilarProducts(id).catch(() => ({ products: [] })),
    ]).then(([pd, sim]) => {
      setProduct(pd.product);
      setSimilar(sim.products || []);
    }).finally(() => setLoading(false));
    loadReviews();
  }, [id]);

  const handleAddToCart = async () => {
    try {
      await addToCart(id, qty);
      setCartBurst(true);
      setTimeout(() => setCartBurst(false), 1100);
      showToast('Added to cart');
    } catch (err) { showToast(err.response?.data?.message || 'Could not add', 'error'); }
  };

  const handleStockNotify = async () => {
    setNotifyLoading(true);
    try {
      if (notified) {
        await cancelStockNotify(id);
        setNotified(false);
        showToast('Notification removed');
      } else {
        await requestStockNotify(id);
        setNotified(true);
        notify.stockAlert(product?.name);
        showToast("We'll notify you when it's back in stock");
      }
    } catch (err) { showToast(err.response?.data?.message || 'Error', 'error'); }
    finally { setNotifyLoading(false); }
  };

  const handleDeleteReview = async () => {
    try {
      await deleteReview(id);
      setMyReview(null);
      showToast('Review deleted');
      await loadReviews();
    } catch { showToast('Could not delete review', 'error'); }
  };

  /* ─── Loading skeleton ─── */
  if (loading) return (
    <AppShell>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
        <Skeleton style={{ height: 14, width: 260, borderRadius: 6, marginBottom: 28 }} />
        <style>{`@media(max-width:767px){.pd-main-grid{grid-template-columns:1fr!important;gap:24px!important}}`}</style>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48 }} className="pd-main-grid">
          <Skeleton style={{ aspectRatio: '3/4', borderRadius: 20 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[20, 48, 36, 90, 44, 50].map((h, i) => (
              <Skeleton key={i} style={{ height: h, borderRadius: 10, width: i % 2 === 0 ? '60%' : '100%' }} />
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );

  if (!product) return (
    <AppShell>
      <div style={{ textAlign: 'center', padding: '80px 24px' }}>
        <Package size={40} style={{ color: 'var(--text-4)', margin: '0 auto 16px' }} />
        <p style={{ fontWeight: 700, color: 'var(--text-1)', marginBottom: 16 }}>Product not found.</p>
        <Link to="/shop" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>← Back to Shop</Link>
      </div>
    </AppShell>
  );

  const isOut      = product.stock === 0;
  const isLow      = product.stock > 0 && product.stock <= 5;
  const wishlisted = isWishlisted(product._id);
  const confidence = similar[0]?.confidence;
  const avgRating  = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : product.avgRating || 0;

  return (
    <AppShell>
      <Toast message={toast} />
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        <style>{`@media(max-width:767px){.pd-main-grid{grid-template-columns:1fr!important;gap:20px!important}}`}</style>
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 16px 64px' }}>

          {/* Breadcrumb */}
          <nav style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 28, flexWrap: 'wrap' }}>
            {[['Shop', '/shop'], [product.category, `/shop?category=${product.category}`]].map(([label, to], i) => (
              <span key={to} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {i > 0 && <ChevronRight size={13} style={{ color: 'var(--text-4)' }} />}
                <Link to={to} style={{ fontSize: '0.8125rem', color: 'var(--text-4)', textDecoration: 'none', textTransform: 'capitalize', transition: 'color 0.12s' }}
                  onMouseEnter={e => e.currentTarget.style.color = 'var(--accent)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'var(--text-4)'}>{label}</Link>
              </span>
            ))}
            <ChevronRight size={13} style={{ color: 'var(--text-4)' }} />
            <span style={{ fontSize: '0.8125rem', color: 'var(--text-1)', fontWeight: 500, maxWidth: 260, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{product.name}</span>
          </nav>

          {/* ── Two-column layout ── */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 48, marginBottom: 64 }} className="pd-main-grid">

            {/* Gallery */}
            <div>
              <div style={{ borderRadius: 20, overflow: 'hidden', position: 'relative', background: 'var(--surface-3)', aspectRatio: '4/3', boxShadow: 'var(--shadow-lg)', marginBottom: 12 }}>
                {product.promotion && (
                  <span style={{ position: 'absolute', top: 14, left: 14, zIndex: 2, background: 'var(--rose)', color: '#fff', fontSize: '0.75rem', fontWeight: 700, padding: '4px 10px', borderRadius: 8 }}>
                    {product.promotion.promotionTitle}
                  </span>
                )}
                <button onClick={() => toggleWishlist(product)}
                  style={{ position: 'absolute', top: 14, right: 14, zIndex: 2, width: 40, height: 40, borderRadius: '50%', background: wishlisted ? '#FEE2E2' : 'rgba(255,255,255,0.9)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(6px)', boxShadow: 'var(--shadow-md)' }}>
                  <Heart size={18} fill={wishlisted ? '#DC2626' : 'none'} stroke={wishlisted ? '#DC2626' : 'var(--text-3)'} />
                </button>
                {/* Share */}
                <button onClick={() => { navigator.clipboard?.writeText(window.location.href); showToast('Link copied!'); }}
                  style={{ position: 'absolute', bottom: 14, right: 14, zIndex: 2, width: 36, height: 36, borderRadius: '50%', background: 'rgba(255,255,255,0.9)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(6px)' }}>
                  <Share2 size={15} style={{ color: 'var(--text-2)' }} />
                </button>
                <AnimatePresence mode="wait">
                  {product.images?.[activeImg]
                    ? <motion.img key={activeImg} src={product.images[activeImg]} alt={product.name}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3.5rem' }}>🛍️</div>
                  }
                </AnimatePresence>
              </div>
              {product.images?.length > 1 && (
                <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }} className="no-scrollbar">
                  {product.images.map((img, i) => (
                    <button key={i} onClick={() => setActiveImg(i)}
                      style={{ width: 68, height: 68, borderRadius: 12, overflow: 'hidden', flexShrink: 0, border: `2px solid ${i === activeImg ? 'var(--accent)' : 'var(--border)'}`, background: 'none', cursor: 'pointer', padding: 0, transition: 'border-color 0.15s' }}>
                      <img src={img} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info panel */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {product.brand && (
                <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 8 }}>{product.brand}</span>
              )}
              <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 'clamp(1.5rem,3vw,2rem)', letterSpacing: '-0.03em', color: 'var(--text-1)', lineHeight: 1.15, marginBottom: 12 }}>
                {product.name}
              </h1>

              {/* Rating summary */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                <Stars value={Math.round(parseFloat(avgRating))} size={15} />
                <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-2)' }}>{parseFloat(avgRating).toFixed(1)}</span>
                <span style={{ fontSize: '0.875rem', color: 'var(--text-4)' }}>({reviews.length} review{reviews.length !== 1 ? 's' : ''})</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.875rem', fontWeight: 600, color: isOut ? '#DC2626' : isLow ? '#D97706' : '#059669' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
                  {isOut ? 'Out of Stock' : isLow ? `Only ${product.stock} left` : 'In Stock'}
                </span>
              </div>

              {/* Price */}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 16 }}>
                {product.promotion ? (
                  <>
                    <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '2.25rem', letterSpacing: '-0.03em', color: 'var(--rose)', lineHeight: 1 }}>
                      {formatPrice(product.promotion.finalPrice)}
                    </span>
                    <span style={{ fontSize: '1.25rem', color: 'var(--text-4)', textDecoration: 'line-through' }}>{formatPrice(product.price)}</span>
                    <span style={{ padding: '3px 10px', borderRadius: 99, background: '#FEE2E2', color: '#DC2626', fontSize: '0.8125rem', fontWeight: 700 }}>
                      Save {product.promotion.discountType === 'percentage'
                        ? `${product.promotion.discountValue}%`
                        : formatPrice(product.price - product.promotion.finalPrice)}
                    </span>
                  </>
                ) : (
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: '2.25rem', letterSpacing: '-0.03em', color: 'var(--text-1)', lineHeight: 1 }}>
                    {formatPrice(product.price)}
                  </span>
                )}
              </div>

              {/* AI confidence */}
              {confidence && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 12, background: 'var(--accent-light)', border: '1px solid var(--accent-border)', marginBottom: 16 }}>
                  <Brain size={15} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)' }}>AI Recommendation</span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)' }}>{Math.round(confidence * 100)}% match</span>
                    </div>
                    <div style={{ height: 4, background: 'var(--border)', borderRadius: 99, overflow: 'hidden' }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${confidence * 100}%` }}
                        transition={{ duration: 0.9, delay: 0.4 }}
                        style={{ height: '100%', borderRadius: 99, background: 'var(--accent)' }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Description */}
              {product.description && (
                <p style={{ fontSize: '0.9375rem', color: 'var(--text-2)', lineHeight: 1.75, marginBottom: 20, padding: '14px 16px', borderRadius: 12, background: 'var(--surface-3)', border: '1px solid var(--border)' }}>
                  {product.description}
                </p>
              )}

              {/* Tags */}
              {product.tags?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                  {product.tags.map(t => (
                    <span key={t} style={{ padding: '4px 12px', borderRadius: 99, background: 'var(--surface-3)', border: '1px solid var(--border)', fontSize: '0.8125rem', color: 'var(--text-3)' }}>{t}</span>
                  ))}
                </div>
              )}

              {/* Add to cart OR stock notify */}
              {isOut ? (
                <div style={{ marginBottom: 20 }}>
                  <p style={{ fontSize: '0.9rem', color: '#DC2626', fontWeight: 600, marginBottom: 12 }}>
                    This product is currently out of stock.
                  </p>
                  {user && (
                    <button onClick={handleStockNotify} disabled={notifyLoading}
                      style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px', borderRadius: 999, background: notified ? '#EDE9FE' : 'var(--surface-3)', border: `1.5px solid ${notified ? 'var(--accent)' : 'var(--border)'}`, color: notified ? 'var(--accent)' : 'var(--text-2)', fontWeight: 700, fontSize: '0.9375rem', cursor: notifyLoading ? 'not-allowed' : 'pointer', transition: 'all 0.15s' }}>
                      {notified ? <BellOff size={16} /> : <Bell size={16} />}
                      {notifyLoading ? 'Updating…' : notified ? 'Cancel notification' : 'Notify me when available'}
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                  {/* Qty stepper */}
                  <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border)', borderRadius: 12, overflow: 'hidden', background: 'var(--surface)' }}>
                    <button onClick={() => setQty(q => Math.max(1, q-1))} disabled={qty <= 1}
                      style={{ width: 38, height: 46, border: 'none', background: 'transparent', cursor: qty <= 1 ? 'not-allowed' : 'pointer', color: 'var(--text-2)', opacity: qty <= 1 ? 0.4 : 1, fontSize: '1.1rem' }}>−</button>
                    <span style={{ width: 42, textAlign: 'center', fontWeight: 700, fontSize: '1rem', color: 'var(--text-1)', borderLeft: '1.5px solid var(--border)', borderRight: '1.5px solid var(--border)', lineHeight: '46px' }}>{qty}</span>
                    <button onClick={() => setQty(q => q+1)}
                      style={{ width: 38, height: 46, border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-2)', fontSize: '1.1rem' }}>+</button>
                  </div>
                  <div style={{ flex: 1, position: 'relative' }}>
                    <button onClick={handleAddToCart}
                      style={{ width: '100%', height: 46, background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 999, fontWeight: 800, fontSize: '1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'background 0.15s', fontFamily: 'var(--font-display)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--accent-hover)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'var(--accent)'}>
                      <ShoppingCart size={18} /> Add to Cart
                    </button>
                    <CartBurst show={cartBurst} />
                  </div>
                </div>
              )}

              {/* Trust strip */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10 }} className="pd-trust-grid">
                <style>{`.pd-trust-grid{}`}</style>
                {[{ icon: Package, label: 'Easy Returns', sub: '30 days' }, { icon: Truck, label: 'Free Shipping', sub: 'All orders' }, { icon: Shield, label: 'Secure Pay', sub: 'SSL' }].map(({ icon: Icon, label, sub }) => (
                  <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '12px 8px', borderRadius: 12, background: 'var(--surface-3)', border: '1px solid var(--border)', textAlign: 'center' }}>
                    <Icon size={17} style={{ color: 'var(--accent)' }} />
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-1)', lineHeight: 1.2 }}>{label}</span>
                    <span style={{ fontSize: '0.6875rem', color: 'var(--text-4)' }}>{sub}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── REVIEWS SECTION ── */}
          <section style={{ marginBottom: 64 }}>
            {/* Section header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.375rem', letterSpacing: '-0.02em', color: 'var(--text-1)' }}>
                Customer Reviews
              </h2>
              {user && (
                <button onClick={() => setReviewsTab(t => t === 'write' ? 'list' : 'write')}
                  style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '9px 20px', borderRadius: 999, background: reviewsTab === 'write' ? 'var(--surface-3)' : 'var(--accent)', color: reviewsTab === 'write' ? 'var(--text-2)' : '#fff', border: reviewsTab === 'write' ? '1.5px solid var(--border)' : 'none', fontWeight: 700, fontSize: '0.875rem', cursor: 'pointer', transition: 'all 0.15s' }}>
                  {reviewsTab === 'write' ? <><X size={14} /> Cancel</> : <><Star size={14} /> {myReview ? 'Edit your review' : 'Write a review'}</>}
                </button>
              )}
            </div>

            {/* Rating distribution */}
            {reviews.length > 0 && <RatingBars reviews={reviews} />}

            {/* Review form */}
            <AnimatePresence>
              {reviewsTab === 'write' && user && (
                <motion.div key="form" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} style={{ marginBottom: 24 }}>
                  <ReviewForm productId={id} existingReview={myReview}
                    onSaved={async () => { setReviewsTab('list'); await loadReviews(); }} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Reviews list */}
            {reviews.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 24px', borderRadius: 16, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <Star size={32} style={{ color: 'var(--text-4)', margin: '0 auto 12px' }} />
                <p style={{ fontWeight: 600, color: 'var(--text-1)', marginBottom: 6 }}>No reviews yet</p>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-3)' }}>
                  {user ? 'Be the first to review this product.' : 'Sign in to leave a review.'}
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {reviews.map(rv => (
                  <ReviewCard key={rv._id} review={rv}
                    isMine={myReview?._id === rv._id}
                    onDelete={handleDeleteReview} />
                ))}
              </div>
            )}
          </section>

          {/* ── SIMILAR PRODUCTS ── */}
          {similar.length > 0 && (
            <section>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
                <Sparkles size={18} style={{ color: 'var(--accent)' }} />
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.25rem', letterSpacing: '-0.02em', color: 'var(--text-1)' }}>
                  You Might Also Like
                </h2>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px,1fr))', gap: 14 }}>
                {similar.slice(0,5).map(p => (
                  <RecommendationCard key={p._id} product={p}
                    onAddToCart={async pid => { try { await addToCart(pid,1); showToast('Added to cart'); } catch { showToast('Could not add','error'); } }} />
                ))}
              </div>
            </section>
          )}

        </div>
      </div>
    </AppShell>
  );
}
