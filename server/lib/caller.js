import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

// Firebase Admin is set up once per server instance, from the service account in an environment variable.
function firebaseApp() {
  if (!getApps().length) {
    initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  }
  return getApps()[0];
}

// Checks the Firebase sign-in token sent by the browser. Returns who is calling, or null if the token is missing or invalid.
export async function requireCaller(req) {
  const match = /^Bearer (.+)$/.exec(req.headers.authorization ?? '');
  if (!match) return null;
  try {
    firebaseApp();
    const decoded = await getAuth().verifyIdToken(match[1]);
    const isAdmin = decoded.role === 'admin';
    let isStudent = isAdmin || (decoded.role === 'student' && decoded.email_verified === true);
    if (!isStudent && decoded.email_verified === true) {
      const profile = await getFirestore().doc(`students/${decoded.uid}`).get();
      isStudent = profile.exists && profile.data().access === 'approved';
    }
    const isEditor = decoded.role === 'editor';
    return { uid: decoded.uid, email: decoded.email ?? '', isAdmin, isEditor, canManage: isAdmin || isEditor, isStudent };
  } catch {
    return null;
  }
}

export function firestore() {
  firebaseApp();
  return getFirestore();
}
