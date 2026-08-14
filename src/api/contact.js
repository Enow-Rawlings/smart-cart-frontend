import apiClient from './client';

export const createMessage = async (subject, message, productId) => {
  const res = await apiClient.post('/contact', { subject, message, productId });
  return res.data;
};

export const getMyMessages = async () => {
  const res = await apiClient.get('/contact/me');
  return res.data;
};

export const getAllMessages = async () => {
  const res = await apiClient.get('/contact');
  return res.data;
};

export const respondToMessage = async (id, adminResponse) => {
  const res = await apiClient.put(`/contact/${id}/respond`, { adminResponse });
  return res.data;
};

export const closeMessage = async (id) => {
  const res = await apiClient.put(`/contact/${id}/close`);
  return res.data;
};