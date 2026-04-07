import apiClient from './apiClient';

export async function fetchDashboardStats() {
  const response = await apiClient.get('/api/admin/dashboard');
  return response.data;
}

export async function fetchQuestions() {
  const response = await apiClient.get('/api/admin/questions');
  return response.data;
}

export async function createQuestion(payload) {
  const response = await apiClient.post('/api/admin/questions', payload);
  return response.data;
}

export async function updateQuestion(questionId, payload) {
  const response = await apiClient.put(`/api/admin/questions/${questionId}`, payload);
  return response.data;
}

export async function deleteQuestion(questionId) {
  const response = await apiClient.delete(`/api/admin/questions/${questionId}`);
  return response.data;
}

export async function fetchAttempts(limit = 200) {
  const response = await apiClient.get('/api/admin/attempts', { params: { limit } });
  return response.data;
}

export async function fetchSettings() {
  const response = await apiClient.get('/api/admin/settings');
  return response.data;
}

export async function updateSettings(payload) {
  const response = await apiClient.put('/api/admin/settings', payload);
  return response.data;
}
