import apiClient from './client';

export const checkout = async ({ shippingAddress, orderNotes } = {}) => {
  const res = await apiClient.post('/orders/checkout', { shippingAddress, orderNotes });
  return res.data;
};

export const getMyOrders = async () => {
  const res = await apiClient.get('/orders');
  return res.data;
};
