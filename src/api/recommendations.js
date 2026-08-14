import apiClient from './client';

export const getPersonalized = async (limit = 10) => {
  const res = await apiClient.get('/recommendations/personalized', { params: { limit } });
  return res.data;
};

export const getTrending = async (limit = 10) => {
  const res = await apiClient.get('/recommendations/trending', { params: { limit } });
  return res.data;
};

export const getRecentlyViewed = async (limit = 10) => {
  const res = await apiClient.get('/recommendations/recently-viewed', { params: { limit } });
  return res.data;
};