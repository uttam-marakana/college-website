import {
  browserLocalPersistence, browserSessionPersistence, onAuthStateChanged, setPersistence,
  signInWithEmailAndPassword, signOut,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './config';

// "Keep me signed in" stays signed in after the browser closes. Otherwise the session ends with the tab.
export async function signIn(email, password, { remember = true } = {}) {
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  return signInWithEmailAndPassword(auth, email, password);
}

export function signOutUser() {
  return auth ? signOut(auth) : Promise.resolve();
}

// Calls back with (user, isAdmin, isStudent, isPending).
// Admins use a role claim. Students are approved through their profile in the students collection.
export function subscribeAuth(callback) {
  if (!auth) {
    callback(null, false, false, false);
    return () => {};
  }
  return onAuthStateChanged(auth, async (user) => {
    if (!user) return callback(null, false, false, false);
    const { claims } = await user.getIdTokenResult();
    const isAdmin = claims.role === 'admin';
    let isStudent = isAdmin || claims.role === 'student';
    let isPending = false;
    if (!isStudent && db) {
      const snap = await getDoc(doc(db, 'students', user.uid)).catch(() => null);
      if (snap?.exists()) {
        const access = snap.data().access;
        isStudent = access === 'approved';
        isPending = access === 'pending';
      }
    }
    callback(user, isAdmin, isStudent, isPending);
  });
}
