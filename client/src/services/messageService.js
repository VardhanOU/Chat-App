import api from './api';

export const getMessages = async (userId) => {
  const response = await api.get(`/api/messages/${userId}`);
  return response.data;
};

export const markMessagesAsRead = async (userId) => {
  const response = await api.put(`/api/messages/${userId}/read`);
  return response.data;
};

export const uploadFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post('/api/files/upload', formData);

  return response.data;
};
