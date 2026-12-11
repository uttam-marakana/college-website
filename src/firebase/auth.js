import {
  browserLocalPersistence, browserSessionPersistence, onAuthStateChanged, sendEmailVerification,
  sendPasswordResetEmail, setPersistence, signInWithEmailAndPassword, signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './config';
import { accessFor } from './accessRules';

// "Keep me signed in" stays signed in after the browser closes. Otherwise the session ends with the tab.
export async function signIn(email, password, { remember = true } = {}) {
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  return signInWithEmailAndPassword(auth, email, password);
}

export function signOutUser() {
  return auth ? signOut(auth) : Promise.resolve();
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

// Calls back with (user, isAdmin, isStudent, isPending, isUnverified).
export function subscribeAuth(callback) {
  if (!auth) {
    callback(null, false, false, false, false);
    return () => {};
  }
  return onAuthStateChanged(auth, async (user) => {
    if (!user) return callback(null, false, false, false, false);
    const { claims } = await user.getIdTokenResult();
    const profile = db ? await getDoc(doc(db, 'students', user.uid)).then((s) => (s.exists() ? s.data() : null)).catch(() => null) : null;
    const state = accessFor({ role: claims.role, profile, emailVerified: user.emailVerified });
    callback(user, state.isAdmin, state.isStudent, state.isPending, state.isUnverified);
  });
}
