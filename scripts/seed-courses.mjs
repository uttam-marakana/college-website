// Copies the built-in courses and departments (src/data/academics.js) into Firestore as published items.
// Run once after the initial deploy. Existing courses are skipped unless --force is given.
// Usage: GOOGLE_APPLICATION_CREDENTIALS=~/keys/sarvodaya-admin.json node scripts/seed-courses.mjs [--dry-run] [--force]
import { initializeApp, cert, applicationDefault } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const dryRun = process.argv.includes('--dry-run');
const force = process.argv.includes('--force');
const { programs, departments } = await import('../src/data/academics.js');

initializeApp({
  credential: process.env.FIREBASE_SERVICE_ACCOUNT
    ? cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))
    : applicationDefault(),
});
const db = getFirestore();

let written = 0;
let skipped = 0;
for (const course of programs) {
  const { id, departmentName: _departmentName, ...data } = course;
  const ref = db.collection('programs').doc(id);
  const existing = await ref.get();
  if (existing.exists && !force) {
    console.log(`skip   ${id} (already in Firestore)`);
    skipped += 1;
    continue;
  }
  if (!dryRun) {
    await ref.set({
      ...data,
      status: 'published',
      publishedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
  console.log(`${dryRun ? 'would write' : 'write'} ${id}`);
  written += 1;
}
for (const dept of departments) {
  const ref = db.collection('departments').doc(dept.id);
  const existing = await ref.get();
  if (existing.exists && !force) {
    console.log(`skip   department ${dept.id} (already in Firestore)`);
    skipped += 1;
    continue;
  }
  if (!dryRun) {
    await ref.set({
      title: dept.title,
      summary: dept.summary,
      body: dept.body,
      status: 'published',
      publishedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
  }
  console.log(`${dryRun ? 'would write' : 'write'} department ${dept.id}`);
  written += 1;
}
console.log(`Done: ${written} ${dryRun ? 'to write' : 'written'}, ${skipped} skipped.`);
