import apiClient from './client';

export const getWishlist = async () => {
  const res = await apiClient.get('/wishlist');
  return res.data;
};

export const addToWishlist = async (productId) => {
  const res = await apiClient.post(`/wishlist/${productId}`);
  return res.data;
};

export const removeFromWishlist = async (productId) => {
  const res = await apiClient.delete(`/wishlist/${productId}`);
  return res.data;
};