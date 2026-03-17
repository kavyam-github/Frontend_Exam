/* ─────────────────────────────────────────────────────
   Auth / Session helpers
   ───────────────────────────────────────────────────── */

const STORAGE_KEY = 'cms_session';

export function saveSession(token, user) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ token, user }));
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function getUser() {
  return getSession()?.user || null;
}

export function getRole() {
  return getUser()?.role?.toLowerCase() || null;
}

export function isLoggedIn() {
  return !!getSession()?.token;
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}
