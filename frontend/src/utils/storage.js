const ADMIN_TOKEN_KEY = 'quiz_admin_token';
const QUIZ_SESSION_KEY = 'quiz_session';

export function getAdminToken() {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token) {
  localStorage.setItem(ADMIN_TOKEN_KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem(ADMIN_TOKEN_KEY);
}

export function getQuizSession() {
  const raw = localStorage.getItem(QUIZ_SESSION_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setQuizSession(session) {
  localStorage.setItem(QUIZ_SESSION_KEY, JSON.stringify(session));
}

export function clearQuizSession() {
  localStorage.removeItem(QUIZ_SESSION_KEY);
}
