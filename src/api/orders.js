import apiClient from './client';

export const checkout = async () => {
  const res = await apiClient.post('/orders/checkout');
  return res.data;
};

export const getMyOrders = async () => {
  const res = await apiClient.get('/orders');
  return res.data;
};