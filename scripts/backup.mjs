// Backs up the site's data to a local folder: every Firestore collection as JSON, and every file in Supabase Storage.
// Usage:
//   GOOGLE_APPLICATION_CREDENTIALS=/path/key.json SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/backup.mjs
// Options: --firestore-only, --files-only. Backups are written to backups/<timestamp>/ (never commit that folder).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { initializeApp, cert, applicationDefault } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { createClient } from '@supabase/supabase-js';

const COLLECTIONS = [
  'siteSettings', 'admissions', 'contacts', 'pageText', 'pageSections', 'programs', 'departments', 'faculty',
  'notices', 'news', 'events', 'slides', 'research', 'alumni', 'careers', 'gallery', 'documents', 'resources',
  'students', 'enquiries',
];
const BUCKETS = [process.env.SUPABASE_PUBLIC_BUCKET || 'public-files', process.env.SUPABASE_PRIVATE_BUCKET || 'private-files'];
const args = new Set(process.argv.slice(2));
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const root = join('backups', stamp);

// Firestore timestamps are written as ISO text so the backup is readable without Firebase.
const plain = (value) => JSON.parse(JSON.stringify(value, (_k, v) => (v instanceof Timestamp ? v.toDate().toISOString() : v)));

async function backupFirestore() {
  initializeApp({
    credential: process.env.FIREBASE_SERVICE_ACCOUNT
      ? cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))
      : applicationDefault(),
  });
  const db = getFirestore();
  mkdirSync(join(root, 'firestore'), { recursive: true });
  let total = 0;
  for (const name of COLLECTIONS) {
    const snap = await db.collection(name).get();
    const records = snap.docs.map((d) => ({ id: d.id, ...plain(d.data()) }));
    writeFileSync(join(root, 'firestore', `${name}.json`), JSON.stringify(records, null, 2));
    console.log(`firestore ${name}: ${records.length}`);
    total += records.length;
  }
  console.log(`firestore: ${total} records saved`);
}

async function listAll(client, bucket, prefix = '') {
  const found = [];
  const { data, error } = await client.storage.from(bucket).list(prefix, { limit: 1000 });
  if (error) throw new Error(`${bucket}/${prefix}: ${error.message}`);
  for (const item of data) {
    const path = prefix ? `${prefix}/${item.name}` : item.name;
    if (item.id) found.push(path);
    else found.push(...(await listAll(client, bucket, path)));
  }
  return found;
}

async function backupFiles() {
  const client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  for (const bucket of BUCKETS) {
    const paths = await listAll(client, bucket);
    for (const path of paths) {
      const { data, error } = await client.storage.from(bucket).download(path);
      if (error) { console.warn(`skipped ${bucket}/${path}: ${error.message}`); continue; }
      const target = join(root, 'files', bucket, path);
      mkdirSync(join(target, '..'), { recursive: true });
      writeFileSync(target, Buffer.from(await data.arrayBuffer()));
    }
    console.log(`files ${bucket}: ${paths.length}`);
  }
}

mkdirSync(root, { recursive: true });
if (!args.has('--files-only')) await backupFirestore();
if (!args.has('--firestore-only')) await backupFiles();
console.log(`Backup written to ${root}`);
