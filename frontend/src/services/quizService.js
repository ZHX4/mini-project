import apiClient from './apiClient';

export async function startSession(username) {
  const response = await apiClient.post('/api/session/start', { username });
  return response.data;
}

export async function fetchAttemptQuestions(attemptId, sessionToken) {
  const response = await apiClient.get('/api/questions/random', {
    params: { attemptId, sessionToken },
  });
  return response.data;
}

export async function submitQuiz(attemptId, sessionToken, answers) {
  const response = await apiClient.post('/api/quiz/submit', {
    attempt_id: attemptId,
    session_token: sessionToken,
    answers,
  });
  return response.data;
}

export async function fetchResult(attemptId) {
  const response = await apiClient.get(`/api/quiz/results/${attemptId}`);
  return response.data;
}
