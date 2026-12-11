import { createUserWithEmailAndPassword, deleteUser, sendEmailVerification } from 'firebase/auth';
import { doc, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { chunk } from '../utils/chunk';
import { logChange } from './audit';
import { auth, db } from '../firebase/config';

// Creates the login and the student profile. New students start with access "pending";
// an admin approves them in the admin panel. If the profile can't be saved, the login is removed again.
export async function registerStudent(values) {
  const cred = await createUserWithEmailAndPassword(auth, values.email.trim(), values.password);
  try {
    await setDoc(doc(db, 'students', cred.user.uid), {
      title: values.fullName.trim(),
      email: cred.user.email,
      phone: values.phone.trim(),
      enrolmentNumber: values.enrolmentNumber.trim(),
      courseId: values.courseId,
      year: values.year.trim(),
      access: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    await deleteUser(cred.user).catch(() => {});
    throw err;
  }
  await sendEmailVerification(cred.user).catch(() => {});
  return cred.user;
}

// Admin: approve, suspend or re-approve a student. Access takes effect for study material immediately.
export async function updateStudentAccess(id, access) {
  await updateDoc(doc(db, 'students', id), { access, updatedAt: serverTimestamp() });
  await logChange({ action: 'access-changed', collection: 'students', docId: id, title: `${access}` });
}

// Readable message for sign-up errors from Firebase.
export function registerErrorMessage(err) {
  const code = err?.code ?? '';
  if (code === 'auth/email-already-in-use') return 'An account with this email already exists. Sign in instead.';
  if (code === 'auth/weak-password') return 'Choose a stronger password (at least 8 characters).';
  if (code === 'auth/invalid-email') return 'Enter a valid email address.';
  return 'Could not create your account. Please try again.';
}

// Admin: approve or suspend several students at once.
export async function updateStudentAccessMany(ids, access) {
  for (const group of chunk(ids, 450)) {
    const batch = writeBatch(db);
    for (const id of group) batch.update(doc(db, 'students', id), { access, updatedAt: serverTimestamp() });
    await batch.commit();
  }
  await logChange({ action: 'access-changed', collection: 'students', docId: '-', title: `${ids.length} students set to ${access}` });
}

// Admin: remove several student profiles. The login itself stays; without a profile the student has no access.
export async function removeStudents(ids) {
  for (const group of chunk(ids, 450)) {
    const batch = writeBatch(db);
    for (const id of group) batch.delete(doc(db, 'students', id));
    await batch.commit();
  }
  await logChange({ action: 'student-removed', collection: 'students', docId: '-', title: `${ids.length} profiles` });
}

// Student: update your own details. Access is not part of this update, so the rules keep it as it was.
export async function updateOwnProfile(uid, values) {
  await updateDoc(doc(db, 'students', uid), {
    title: values.title.trim(),
    phone: values.phone.trim(),
    enrolmentNumber: values.enrolmentNumber.trim(),
    courseId: values.courseId,
    year: values.year.trim(),
    updatedAt: serverTimestamp(),
  });
}
