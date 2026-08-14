import apiClient from './client';

export const getActivePromotions = async () => {
  const res = await apiClient.get('/promotions/active');
  return res.data;
};

export const getAllPromotions = async () => {
  const res = await apiClient.get('/promotions');
  return res.data;
};

export const createPromotion = async (data) => {
  const res = await apiClient.post('/promotions', data);
  return res.data;
};

export const updatePromotion = async (id, data) => {
  const res = await apiClient.put(`/promotions/${id}`, data);
  return res.data;
};

export const deletePromotion = async (id) => {
  const res = await apiClient.delete(`/promotions/${id}`);
  return res.data;
};

export const uploadPromotionBanner = async (id, file) => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await apiClient.post(`/promotions/${id}/banner`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};