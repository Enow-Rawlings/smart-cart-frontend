/**
 * Client-side notification store backed by localStorage.
 * Each notification: { id, type, title, message, read, createdAt }
 *
 * The backend fires emails for real events; this module stores
 * in-app alerts generated on the frontend (order placed, item added, etc.)
 * so the bell badge always reflects real activity.
 */

const KEY = 'smartcart_notifications';
const MAX = 30;

export function getNotifications() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch {
    return [];
  }
}

export function addNotification({ type = 'info', title, message }) {
  const all = getNotifications();
  const n = {
    id: Date.now().toString(),
    type,   // 'success' | 'info' | 'warning'
    title,
    message,
    read: false,
    createdAt: new Date().toISOString(),
  };
  const updated = [n, ...all].slice(0, MAX);
  localStorage.setItem(KEY, JSON.stringify(updated));
  // Dispatch a custom event so Navbar re-renders immediately
  window.dispatchEvent(new Event('sc-notifications-update'));
  return n;
}

export function markAllRead() {
  const all = getNotifications().map(n => ({ ...n, read: true }));
  localStorage.setItem(KEY, JSON.stringify(all));
  window.dispatchEvent(new Event('sc-notifications-update'));
}

export function markRead(id) {
  const all = getNotifications().map(n => n.id === id ? { ...n, read: true } : n);
  localStorage.setItem(KEY, JSON.stringify(all));
  window.dispatchEvent(new Event('sc-notifications-update'));
}

export function clearAll() {
  localStorage.setItem(KEY, '[]');
  window.dispatchEvent(new Event('sc-notifications-update'));
}

export function unreadCount() {
  return getNotifications().filter(n => !n.read).length;
}

// Helpers to fire common notification types from anywhere in the app
export const notify = {
  orderPlaced: (orderId) =>
    addNotification({
      type: 'success',
      title: 'Order confirmed!',
      message: `Order #${orderId.slice(-8).toUpperCase()} has been placed. A confirmation email is on its way.`,
    }),
  addedToCart: (productName) =>
    addNotification({
      type: 'info',
      title: 'Added to cart',
      message: `"${productName}" was added to your cart.`,
    }),
  stockAlert: (productName) =>
    addNotification({
      type: 'info',
      title: 'Stock alert set',
      message: `You'll be notified when "${productName}" is back in stock.`,
    }),
  reviewPosted: () =>
    addNotification({
      type: 'success',
      title: 'Review published',
      message: 'Thank you — your review is now live on the product page.',
    }),
  promotionActive: (title) =>
    addNotification({
      type: 'warning',
      title: 'Flash Sale!',
      message: `${title} is now live. Don't miss it!`,
    }),
};
