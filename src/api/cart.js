import apiClient from './client';

export const getCart = async () => {
  const res = await apiClient.get('/cart');
  return res.data;
};

export const addToCart = async (productId, quantity = 1) => {
  const res = await apiClient.post('/cart/items', { productId, quantity });
  return res.data;
};

export const updateCartItem = async (productId, quantity) => {
  const res = await apiClient.put(`/cart/items/${productId}`, { quantity });
  return res.data;
};

export const removeCartItem = async (productId) => {
  const res = await apiClient.delete(`/cart/items/${productId}`);
  return res.data;
};