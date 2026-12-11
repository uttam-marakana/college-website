import {
  browserLocalPersistence, browserSessionPersistence, onAuthStateChanged, sendEmailVerification,
  sendPasswordResetEmail, setPersistence, signInWithEmailAndPassword, signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './config';
import { accessFor } from './accessRules';
import { recordSignIn, clearSession } from '../services/session';

// "Keep me signed in" stays signed in after the browser closes. Otherwise the session ends with the tab.
export async function signIn(email, password, { remember = true } = {}) {
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  const credential = await signInWithEmailAndPassword(auth, email, password);
  recordSignIn(credential.user.uid, remember);
  return credential;
}

export function signOutUser() {
  if (!auth) return Promise.resolve();
  const uid = auth.currentUser?.uid;
  if (uid) clearSession(uid);
  return signOut(auth);
}

// Sends a reset link. The message shown is the same whether or not the account exists, so the page can't be used to check emails.
export async function requestPasswordReset(email) {
  if (!auth) throw new Error('Sign-in is not configured.');
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch {
    // Deliberately ignored: see the comment above.
  }
}

export function resendVerification(user) {
  return sendEmailVerification(user);
}

const SIGNED_OUT = { isAdmin: false, isEditor: false, canEdit: false, isStudent: false, isPending: false, isUnverified: false };

// Calls back with (user, state), where state says what the account may do.
export function subscribeAuth(callback) {
  if (!auth) {
    callback(null, SIGNED_OUT);
    return () => {};
  }
  return onAuthStateChanged(auth, async (user) => {
    if (!user) return callback(null, SIGNED_OUT);
    const { claims } = await user.getIdTokenResult();
    const profile = db ? await getDoc(doc(db, 'students', user.uid)).then((s) => (s.exists() ? s.data() : null)).catch(() => null) : null;
    callback(user, accessFor({ role: claims.role, profile, emailVerified: user.emailVerified }));
  });
}
