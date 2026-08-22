import api from './api';

export const sendMoney = async (data) => {
  const response = await api.post('/api/transactions/send', data);
  return response.data;
};

export const getTransactionHistory = async () => {
  const response = await api.get('/api/transactions/history');
  return response.data;
};

export const getTransactionLimits = async () => {
  const response = await api.get('/api/transactions/limits');
  return response.data;
};
