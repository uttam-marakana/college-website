import { auth } from '../firebase/config';

// Calls a server function with the signed-in user's token. Throws with the server's message on failure.
export async function callApi(path, body) {
  const user = auth?.currentUser;
  if (!user) throw new Error('Please sign in again.');
  const token = await user.getIdToken();
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(body ?? {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'The request failed. Please try again.');
  return data;
}
