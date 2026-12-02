import apiClient from '../../../services/apiClient.js';

export async function listApplications(params = {}) {
  const { data } = await apiClient.get('/applications', { params });
  return {
    applications: data.applications,
    pagination: data.pagination,
    count: data.count,
  };
}

export async function getApplicationById(id) {
  const { data } = await apiClient.get(`/applications/${id}`);
  return data.application;
}

export async function createApplication(payload) {
  const { data } = await apiClient.post('/applications', payload);
  return data.application;
}

export async function updateApplication(id, payload) {
  const { data } = await apiClient.patch(`/applications/${id}`, payload);
  return data.application;
}

export async function deleteApplication(id) {
  const { data } = await apiClient.delete(`/applications/${id}`);
  return data;
}
