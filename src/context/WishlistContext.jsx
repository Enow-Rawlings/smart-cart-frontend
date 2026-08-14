import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getWishlist, addToWishlist, removeFromWishlist } from '../api/wishlist';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]); // array of product objects

  const loadWishlist = useCallback(() => {
    if (!user) {
      setWishlist([]);
      return;
    }
    getWishlist().then((data) => setWishlist(data.wishlist)).catch(() => {});
  }, [user]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const isWishlisted = (productId) => wishlist.some((p) => p._id === productId);

  const toggleWishlist = async (product) => {
    if (isWishlisted(product._id)) {
      setWishlist((prev) => prev.filter((p) => p._id !== product._id)); // optimistic
      await removeFromWishlist(product._id);
    } else {
      setWishlist((prev) => [...prev, product]); // optimistic
      await addToWishlist(product._id);
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlist, isWishlisted, toggleWishlist, refreshWishlist: loadWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  return useContext(WishlistContext);
}