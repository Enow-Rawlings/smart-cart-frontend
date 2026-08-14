import apiClient from './client';

export const registerUser = async (name, email, password) => {
  const res = await apiClient.post('/auth/register', { name, email, password });
  return res.data;
};

export const loginUser = async (email, password) => {
  const res = await apiClient.post('/auth/login', { email, password });
  return res.data;
};

export const getMe = async () => {
  const res = await apiClient.get('/auth/me');
  return res.data;
};

export const updatePreferences = async (categories, brands) => {
  const res = await apiClient.put('/auth/me/preferences', { categories, brands });
  return res.data;
};

export const forgotPassword = async (email) => {
  const res = await apiClient.post('/auth/forgot-password', { email });
  return res.data;
};

export const resetPassword = async (token, newPassword) => {
  const res = await apiClient.post('/auth/reset-password', { token, newPassword });
  return res.data;
};