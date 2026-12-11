import { auth } from '../firebase/config';

// Calls a server function with the signed-in user's token. Errors carry the server's message for the user.
export async function apiRequest(path, { method = 'POST', body } = {}) {
  const user = auth?.currentUser;
  if (!user) throw new Error('Please sign in again.');
  const token = await user.getIdToken();
  const res = await fetch(path, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), Authorization: `Bearer ${token}` },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'The request failed. Please try again.');
  return data;
}

// POST shorthand used by the rebuild and file helpers.
export function callApi(path, body) {
  return apiRequest(path, { method: 'POST', body });
}
