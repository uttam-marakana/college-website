import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, updateDoc,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase/config';
import { slugify } from '../utils/slugify';
import { chunk } from '../utils/chunk';

// All functions below require an authenticated admin. Firestore and Storage rules enforce this.

// Collections whose documents are addressed by a readable id (used in web addresses).
const SLUG_COLLECTIONS = ['programs', 'departments'];

export async function listAdmin(name, orderField = 'updatedAt') {
  if (!db) return [];
  const snap = await getDocs(query(collection(db, name), orderBy(orderField, 'desc')));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function getAdmin(name, id) {
  if (!db) return null;
  const snap = await getDoc(doc(db, name, id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

// Creates or updates an item. Sets publishedAt the first time an item is published,
// so public ordering stays stable across later edits.
export async function saveItem(name, id, values, { keyed = false } = {}) {
  const { id: _ignored, createdAt, updatedAt, ...data } = values;

  // Keyed documents (site settings, page text) have a fixed id and are saved by merging.
  if (keyed) {
    await setDoc(doc(db, name, id), { ...data, updatedAt: serverTimestamp() }, { merge: true });
    return id;
  }

  const payload = { ...data, updatedAt: serverTimestamp() };
  if (data.status === 'published' && !data.publishedAt) {
    payload.publishedAt = serverTimestamp();
  }

  if (id) {
    await updateDoc(doc(db, name, id), payload);
    return id;
  }

  payload.createdAt = serverTimestamp();

  // New courses and departments get a readable id from their title. A matching built-in course
  // is replaced by the admin entry, which is how a built-in course can be edited.
  if (SLUG_COLLECTIONS.includes(name)) {
    const slug = slugify(data.title);
    if (!slug) throw new Error('INVALID_ID');
    const ref_ = doc(db, name, slug);
    if ((await getDoc(ref_)).exists()) throw new Error('DUPLICATE_ID');
    await setDoc(ref_, payload);
    return slug;
  }

  const ref_ = await addDoc(collection(db, name), payload);
  return ref_.id;
}

export async function removeItem(name, id) {
  await deleteDoc(doc(db, name, id));
}

export async function updateEnquiryStatus(id, status) {
  await updateDoc(doc(db, 'enquiries', id), { status, updatedAt: serverTimestamp() });
}

// Uploads a file. Public files return a download URL. Private files (under private/) return their
// storage path, so the link is only created for students when they open the file.
export async function uploadFile(folder, file) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const fileRef = ref(storage, `${folder}/${Date.now()}-${safeName}`);
  await uploadBytes(fileRef, file, { contentType: file.type });
  return folder.startsWith('private/') ? fileRef.fullPath : getDownloadURL(fileRef);
}

// Bulk actions. Each batch holds at most 450 writes, below Firestore's limit of 500.
const BATCH_LIMIT = 450;

// Publishes or unpublishes several records. The first publish sets `publishedAt`, as for single records.
export async function setStatusMany(name, items, status) {
  for (const group of chunk(items, BATCH_LIMIT)) {
    const batch = writeBatch(db);
    for (const item of group) {
      const data = { status, updatedAt: serverTimestamp() };
      if (status === 'published' && !item.publishedAt) data.publishedAt = serverTimestamp();
      batch.update(doc(db, name, item.id), data);
    }
    await batch.commit();
  }
}

// Deletes several records.
export async function removeMany(name, ids) {
  for (const group of chunk(ids, BATCH_LIMIT)) {
    const batch = writeBatch(db);
    for (const id of group) batch.delete(doc(db, name, id));
    await batch.commit();
  }
}
