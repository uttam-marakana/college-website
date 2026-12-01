import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from './config';

export function signIn(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function signOutUser() {
  return auth ? signOut(auth) : Promise.resolve();
}

// Calls back with (user, isAdmin, isStudent). Roles are Firebase custom claims set by scripts/set-role.mjs.
// Admins also count as students for study material.
export function subscribeAuth(callback) {
  if (!auth) {
    callback(null, false, false);
    return () => {};
  }
  return onAuthStateChanged(auth, async (user) => {
    if (!user) return callback(null, false, false);
    const { claims } = await user.getIdTokenResult();
    const isAdmin = claims.role === 'admin';
    const isStudent = isAdmin || claims.role === 'student';
    callback(user, isAdmin, isStudent);
  });
}
