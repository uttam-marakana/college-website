// Remembers when each signed-in account started its session, so the session length can be counted from sign-in.
// "Keep me signed in" uses localStorage (survives closing the browser); otherwise sessionStorage (ends with the tab).
const key = (uid) => `sarvodaya:session:${uid}`;

function safely(fn, fallback = null) {
  try { return fn(); } catch { return fallback; }
}

export function recordSignIn(uid, remember) {
  const now = String(Date.now());
  safely(() => {
    if (remember) {
      localStorage.setItem(key(uid), now);
      sessionStorage.removeItem(key(uid));
    } else {
      sessionStorage.setItem(key(uid), now);
      localStorage.removeItem(key(uid));
    }
  });
}

export function sessionStartFor(uid) {
  const value = safely(() => localStorage.getItem(key(uid)) ?? sessionStorage.getItem(key(uid)));
  return value ? Number(value) : null;
}

export function clearSession(uid) {
  safely(() => {
    localStorage.removeItem(key(uid));
    sessionStorage.removeItem(key(uid));
  });
}
