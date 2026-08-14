import apiClient from './client';

export const getAdminAnalytics = async () => {
  const res = await apiClient.get('/admin/analytics');
  return res.data;
};

export const getAllOrders = async () => {
  const res = await apiClient.get('/admin/orders');
  return res.data;
};

export const getAllUsers = async () => {
  const res = await apiClient.get('/admin/users');
  return res.data;
};

export const updateOrderStatus = async (orderId, status) => {
  const res = await apiClient.put(`/admin/orders/${orderId}/status`, { status });
  return res.data;
};

export const updateUserRole = async (userId, role) => {
  const res = await apiClient.put(`/admin/users/${userId}/role`, { role });
  return res.data;
};