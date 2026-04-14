const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const getFullUrl = (url) => {
  if (!url) return '';
  // If it's already a full URL, return as-is
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  // If it's a relative path, prepend the API URL
  return `${API_URL}${url.startsWith('/') ? url : '/' + url}`;
};

export const getAvatarUrl = (url) => {
  if (!url) return '';
  return getFullUrl(url);
};

export const getFileUrl = (url) => {
  if (!url) return '';
  return getFullUrl(url);
};
