import apiClient from './client';

export const getCategories = async () => {
  const res = await apiClient.get('/categories');
  return res.data;
};

export const createCategory = async (name) => {
  const res = await apiClient.post('/categories', { name });
  return res.data;
};

export const updateCategory = async (id, name) => {
  const res = await apiClient.put(`/categories/${id}`, { name });
  return res.data;
};

export const deleteCategory = async (id) => {
  const res = await apiClient.delete(`/categories/${id}`);
  return res.data;
};

export const uploadCategoryAsset = async (id, field, file) => {
  const formData = new FormData();
  formData.append('file', file);
  const res = await apiClient.post(`/categories/${id}/${field}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};