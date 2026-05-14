const SESSION_KEY = 'warRoomSession';

export function loadAuthSession() {
  const rawSession = window.sessionStorage.getItem(SESSION_KEY);
  return rawSession ? JSON.parse(rawSession) : null;
}

export function saveAuthSession(session) {
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearAuthSession() {
  window.sessionStorage.removeItem(SESSION_KEY);
}