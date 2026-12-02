import apiClient, { clearCsrfTokenMemory } from '../../../services/apiClient.js';

export async function fetchCurrentUser() {
  const { data } = await apiClient.get('/auth/me');
  return data.user;
}

export async function loginUser(credentials) {
  const { data } = await apiClient.post('/auth/login', credentials);
  return data.user;
}

export async function registerUser(payload) {
  const { data } = await apiClient.post('/auth/register', payload);
  return data.user;
}

export async function logoutUser() {
  const { data } = await apiClient.post('/auth/logout');
  clearCsrfTokenMemory();
  return data;
}
