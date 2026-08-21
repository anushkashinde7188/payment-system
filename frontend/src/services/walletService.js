import api from './api';

export const addMoney = async (data) => {
  const response = await api.post('/api/wallet/add-money', data);
  return response.data;
};

export const payBill = async (data) => {
  const response = await api.post('/api/wallet/pay-bill', data);
  return response.data;
};
