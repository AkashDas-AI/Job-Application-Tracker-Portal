import apiClient from '../../../services/apiClient';

export async function getDashboardStats() {
  const { data } = await apiClient.get('/dashboard/stats');
  return data;
}
