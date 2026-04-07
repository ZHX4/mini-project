import apiClient from './apiClient';

export async function loginAdmin(username, password) {
  const response = await apiClient.post('/api/auth/login', { username, password });
  return response.data;
}

export async function logoutAdmin() {
  const response = await apiClient.post('/api/auth/logout');
  return response.data;
}
