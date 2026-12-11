import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

// Shapes one audit entry. Lengths are capped to match the database rules.
export function auditEntry({ action, collection: area, docId, title, by }) {
  return {
    action: String(action).slice(0, 40),
    collection: String(area).slice(0, 60),
    docId: String(docId ?? '').slice(0, 200),
    title: String(title ?? '').slice(0, 300),
    by,
  };
}

// Records who changed what. A failure to log never blocks the change itself.
export async function logChange(entry) {
  const email = auth?.currentUser?.email;
  if (!db || !email) return;
  try {
    await addDoc(collection(db, 'audit'), { ...auditEntry({ ...entry, by: email }), at: serverTimestamp() });
  } catch {
    // Deliberately ignored: the change has already been saved.
  }
}
