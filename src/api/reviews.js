import apiClient from './client';

export const getProductReviews = async (productId) => {
  const res = await apiClient.get(`/reviews/${productId}`);
  return res.data;
};

export const getMyReview = async (productId) => {
  const res = await apiClient.get(`/reviews/${productId}/me`);
  return res.data;
};

export const createReview = async (productId, { rating, title, body }) => {
  const res = await apiClient.post(`/reviews/${productId}`, { rating, title, body });
  return res.data;
};

export const deleteReview = async (productId) => {
  const res = await apiClient.delete(`/reviews/${productId}`);
  return res.data;
};
