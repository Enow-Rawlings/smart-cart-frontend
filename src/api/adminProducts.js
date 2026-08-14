import apiClient from './client';

export const createProduct = async (productData) => {
  const res = await apiClient.post('/products', productData);
  return res.data;
};

export const updateProduct = async (id, productData) => {
  const res = await apiClient.put(`/products/${id}`, productData);
  return res.data;
};

export const deleteProduct = async (id) => {
  const res = await apiClient.delete(`/products/${id}`);
  return res.data;
};

export const uploadProductImage = async (id, file) => {
  const formData = new FormData();
  formData.append('image', file);
  const res = await apiClient.post(`/products/${id}/image`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};
export const removeProductImage = async (id, imageUrl) => {
  const res = await apiClient.delete(`/products/${id}/image`, { data: { imageUrl } });
  return res.data;
};