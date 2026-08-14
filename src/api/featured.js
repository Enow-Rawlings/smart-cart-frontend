import apiClient from './client';

export const getFeatured = async () => {
  const res = await apiClient.get('/featured');
  return res.data;
};

export const updateFeatured = async (heroProductIds, trendingProductIds) => {
  const res = await apiClient.put('/featured', { heroProductIds, trendingProductIds });
  return res.data;
};