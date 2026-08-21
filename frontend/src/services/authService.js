import api from './api';

export const registerUser = async (userData) => {
  const response = await api.post('/api/auth/register', userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post('/api/auth/login', credentials);
  return response.data;
};

export const getUserProfile = async () => {
  const response = await api.get('/api/auth/profile');
  return response.data;
};

export const setupMpin = async (mpinData) => {
  const response = await api.post('/api/auth/setup-mpin', mpinData);
  return response.data;
};
