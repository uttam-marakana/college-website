import {
  collection, doc, getDoc, getDocs, query, where, orderBy, limit,
} from 'firebase/firestore';
import { getDownloadURL, ref } from 'firebase/storage';
import { db, storage } from '../firebase/config';

// Published items for a collection, newest first. Resolves to [] when Firebase is not configured.
// Every published document must carry a `publishedAt` timestamp, or Firestore excludes it from ordered queries.
export async function fetchPublished(collectionName, max = 50) {
  if (!db) return [];
  const q = query(
    collection(db, collectionName),
    where('status', '==', 'published'),
    orderBy('publishedAt', 'desc'),
    limit(max),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// One published item by id, or null if missing, unpublished, or Firebase is not configured.
export async function fetchById(collectionName, id) {
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, collectionName, id));
    if (!snap.exists() || snap.data().status !== 'published') return null;
    return { id: snap.id, ...snap.data() };
  } catch {
    return null;
  }
}

// Study material for one semester. Only signed-in students and admins can read it (enforced by the rules).
// Private files are stored by path; a download link is created only for an authorised user.
export async function fetchResources(courseId, semesterId) {
  if (!db) return [];
  const q = query(
    collection(db, 'resources'),
    where('status', '==', 'published'),
    where('courseId', '==', courseId),
    where('semesterId', '==', semesterId),
  );
  const snap = await getDocs(q);
  const items = await Promise.all(snap.docs.map(async (d) => {
    const data = d.data();
    let fileUrl = null;
    if (data.filePath && storage) {
      try {
        fileUrl = await getDownloadURL(ref(storage, data.filePath));
      } catch {
        fileUrl = null;
      }
    }
    return { id: d.id, ...data, fileUrl };
  }));
  return items.sort((a, b) => String(a.title).localeCompare(String(b.title)));
}

// Published homepage slides in display order (1 first). Needs the composite index on slides (status, order).
export async function fetchSlides(max = 10) {
  if (!db) return [];
  const q = query(
    collection(db, 'slides'),
    where('status', '==', 'published'),
    orderBy('order', 'asc'),
    limit(max),
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

// Saved site settings (one document). Resolves to null when none are saved or Firebase is not configured.
export async function fetchSettings() {
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'main'));
    return snap.exists() ? snap.data() : null;
  } catch {
    return null;
  }
}

// Saved page text for one page key (see src/config/pageText.js). Null when nothing is saved.
export async function fetchPageText(key) {
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, 'pageText', key));
    return snap.exists() ? snap.data() : null;
  } catch {
    return null;
  }
}

// Any saved document by collection and id. Null when nothing is saved or Firebase is not configured.
export async function fetchDocument(collectionName, id) {
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, collectionName, id));
    return snap.exists() ? snap.data() : null;
  } catch {
    return null;
  }
}
