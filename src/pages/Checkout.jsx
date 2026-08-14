import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';
import { getCart } from '../api/cart';
import { checkout } from '../api/orders';
import { useCurrency } from '../context/CurrencyContext';


export default function Checkout() {
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();

  useEffect(() => {
    getCart()
      .then((data) => setCart(data.cart))
      .finally(() => setLoading(false));
  }, []);

  const handlePlaceOrder = async () => {
    setPlacing(true);
    setError('');
    try {
      const data = await checkout();
      navigate('/orders', { state: { justPlacedOrderId: data.order._id } });
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order. Please try again.');
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <p className="text-center text-slate-400 py-20">Loading…</p>
      </div>
    );
  }

  const items = cart?.items || [];
 const getItemPrice = (item) => item.productId.promotion ? item.productId.promotion.finalPrice : item.productId.price;
const subtotal = items.reduce((sum, item) => sum + getItemPrice(item) * item.quantity, 0);
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="text-center py-20">
          <p className="text-slate-400 mb-4">Your cart is empty — nothing to check out.</p>
          <Link to="/shop" className="text-blue-600 font-semibold hover:underline">
            Continue shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="text-3xl font-bold text-slate-900 text-center">Review Your Order</h1>
        <p className="text-slate-500 text-center mt-2 mb-8">
          Confirm your items before placing the order.
        </p>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-600 text-sm text-center">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">
            Your Order ({items.length} {items.length === 1 ? 'item' : 'items'})
          </h2>

          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.productId._id} className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                  {item.productId.images?.[0] ? (
                    <img
                      src={item.productId.images[0]}
                      alt={item.productId.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300 text-xs">
                      —
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900">{item.productId.name}</p>
                  <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                </div>
                <span className="font-semibold text-primary">
  {formatPrice(getItemPrice(item) * item.quantity)}
</span>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 my-5" />

          <div className="flex justify-between text-sm text-slate-600 mb-2">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>

          <div className="border-t border-slate-200 my-4" />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <ShieldCheck size={16} className="text-blue-600" />
              Secure Checkout
            </div>
            <div className="text-right">
              <p className="text-xs text-slate-400">Total Amount</p>
              <p className="text-2xl font-bold text-primary">{formatPrice(subtotal)}</p>
            </div>
          </div>
        </div>

        <button
          onClick={handlePlaceOrder}
          disabled={placing}
          className="w-full mt-6 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold transition"
        >
          {placing ? 'Placing Order…' : 'Place Order'}
        </button>

        <Link
          to="/cart"
          className="block text-center w-full mt-3 py-3.5 rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 font-medium transition"
        >
          Return to Cart
        </Link>

        <p className="text-xs text-slate-400 text-center mt-6">
          This is a simplified checkout flow — no real payment processing is integrated.
        </p>
      </div>
    </div>
  );
}