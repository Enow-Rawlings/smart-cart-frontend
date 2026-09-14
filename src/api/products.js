import apiClient from './client';

export const getProducts = async (params = {}) => {
  const res = await apiClient.get('/products', { params });
  return res.data;
};

export const getProductById = async (id) => {
  const res = await apiClient.get(`/products/${id}`);
  return res.data;
};

export const getCategories = async () => {
  const res = await apiClient.get('/products/categories');
  return res.data;
};

export const getBrands = async () => {
  const res = await apiClient.get('/products/brands');
  return res.data;
};

export const getSimilarProducts = async (productId) => {
  const res = await apiClient.get(`/recommendations/similar/${productId}`);
  return res.data;
};

export const getPublicStats = async () => {
  const res = await apiClient.get('/products/stats');
  return res.data;
};

export const requestStockNotify = async (productId) => {
  const res = await apiClient.post(`/products/${productId}/notify`);
  return res.data;
};

export const cancelStockNotify = async (productId) => {
  const res = await apiClient.delete(`/products/${productId}/notify`);
  return res.data;
};