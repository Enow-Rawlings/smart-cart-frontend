import apiClient from './client';

export const getSettings = async () => {
  const res = await apiClient.get('/settings');
  return res.data;
};

export const updateSettings = async (data) => {
  const res = await apiClient.put('/settings', data);
  return res.data;
};

export const uploadLogo = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await apiClient.post('/settings/logo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};