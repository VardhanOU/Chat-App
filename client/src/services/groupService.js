import api from './api';

export const createGroup = async (name, description, members) => {
  const response = await api.post('/api/groups', { name, description, members });
  return response.data;
};

export const getGroups = async () => {
  const response = await api.get('/api/groups');
  return response.data;
};

export const getGroupById = async (groupId) => {
  const response = await api.get(`/api/groups/${groupId}`);
  return response.data;
};

export const getGroupMessages = async (groupId) => {
  const response = await api.get(`/api/messages/group/${groupId}`);
  return response.data;
};

export const updateGroup = async (groupId, data) => {
  const response = await api.put(`/api/groups/${groupId}`, data);
  return response.data;
};

export const addMember = async (groupId, userId) => {
  const response = await api.put(`/api/groups/${groupId}/members`, { userId });
  return response.data;
};

export const removeMember = async (groupId, userId) => {
  const response = await api.delete(`/api/groups/${groupId}/members/${userId}`);
  return response.data;
};

export const updateGroupAvatar = async (groupId, avatarUrl) => {
  const response = await api.put(`/api/groups/${groupId}/avatar`, { avatarUrl });
  return response.data;
};

export const getGroupMembers = async (groupId) => {
  const response = await api.get(`/api/groups/${groupId}/members`);
  return response.data;
};

export const deleteGroup = async (groupId) => {
  const response = await api.delete(`/api/groups/${groupId}`);
  return response.data;
};
