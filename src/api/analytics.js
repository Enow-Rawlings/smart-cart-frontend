import apiClient from './client';

export const getMyAnalytics = async () => {
  const res = await apiClient.get('/analytics/me');
  return res.data;
};