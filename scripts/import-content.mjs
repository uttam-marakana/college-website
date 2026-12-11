#!/usr/bin/env node
// Imports the college's spreadsheets from content-pack/ into the site's database.
//   npm run import-content -- --dry-run     check the files, change nothing
//   npm run import-content                  import the rows as drafts
//   npm run import-content -- --publish     also publish rows whose status column says "published"
// Credentials: set GOOGLE_APPLICATION_CREDENTIALS to the service account file (not needed for --dry-run).
// If any file has a problem, nothing is imported. Fix the reported lines and run again.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { initializeApp, cert, getApps } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { COLLECTIONS, prepareRecords } from '../server/lib/contentImport.js';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const publish = args.includes('--publish');
const dir = args.find((a) => !a.startsWith('--')) ?? 'content-pack';

function credentials() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT) return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) return JSON.parse(readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8'));
  return null;
}

// Check every file first.
const plan = [];
let problems = 0;
for (const name of Object.keys(COLLECTIONS)) {
  const file = join(dir, `${name}.csv`);
  if (!existsSync(file)) { console.log(`- ${name}: no file (skipped)`); continue; }
  const { records, errors } = prepareRecords(name, readFileSync(file, 'utf8'), { publish });
  if (errors.length) {
    problems += errors.length;
    for (const e of errors) console.log(`! ${file} line ${e.line}: ${e.message}`);
  } else {
    console.log(`+ ${name}: ${records.length} record${records.length === 1 ? '' : 's'} ready`);
  }
  plan.push({ name, records });
}

if (problems) {
  console.log(`\n${problems} problem${problems === 1 ? '' : 's'} found. Nothing was imported. Fix them and run again.`);
  process.exit(1);
}
if (dryRun) {
  console.log('\nDry run: nothing was imported.');
  process.exit(0);
}

const key = credentials();
if (!key) {
  console.log('\nNo credentials. Set GOOGLE_APPLICATION_CREDENTIALS to the service account file, then run again.');
  process.exit(1);
}
if (!getApps().length) initializeApp({ credential: cert(key) });
const db = getFirestore();
const now = Timestamp.now();

for (const { name, records } of plan) {
  for (let i = 0; i < records.length; i += 450) {
    const batch = db.batch();
    for (const r of records.slice(i, i + 450)) {
      batch.set(db.collection(name).doc(r.id), { ...r.data, createdAt: now, updatedAt: now }, { merge: true });
    }
    await batch.commit();
  }
  if (records.length) {
    await db.collection('audit').add({
      action: 'import', collection: name, docId: '-', title: `${records.length} rows from ${name}.csv`,
      by: 'content-import', at: now,
    });
  }
  console.log(`imported ${records.length} into ${name}`);
}
console.log('\nDone. Review the drafts in the admin, then publish them.');
