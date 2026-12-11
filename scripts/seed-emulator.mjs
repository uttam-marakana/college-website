// Creates test users and sample content in the Firebase emulators.
// Start the emulators first (npm run emulators), then run: npm run seed:emulator
// Test accounts (emulator only):
//   admin@test.local    / Admin123!    role: admin
//   student@test.local  / Student123!  role: student
//   visitor@test.local  / Visitor123!  no role
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';

process.env.FIRESTORE_EMULATOR_HOST ??= '127.0.0.1:8080';
process.env.FIREBASE_AUTH_EMULATOR_HOST ??= '127.0.0.1:9099';

const PROJECT = 'demo-sarvodaya';
if (!getApps().length) initializeApp({ projectId: PROJECT });

const auth = getAuth();
const db = getFirestore();
const now = Timestamp.now();

const users = [
  { email: 'admin@test.local', password: 'Admin123!', role: 'admin' },
  { email: 'student@test.local', password: 'Student123!', role: 'student' },
  { email: 'visitor@test.local', password: 'Visitor123!', role: null },
];

for (const u of users) {
  let user;
  try {
    user = await auth.getUserByEmail(u.email);
    await auth.updateUser(user.uid, { password: u.password });
  } catch {
    user = await auth.createUser({ email: u.email, password: u.password, emailVerified: true });
  }
  await auth.setCustomUserClaims(user.uid, u.role ? { role: u.role } : {});
}
console.log('users ready:', users.map((u) => `${u.email} (${u.role ?? 'no role'})`).join(', '));

const docs = [
  ['notices', 'seed-notice-exam', { title: 'Examination timetable released', summary: 'The semester examination timetable is available.', body: 'Check the notice board for room numbers.', status: 'published', publishedAt: now }],
  ['notices', 'seed-notice-draft', { title: 'Draft: library hours', summary: 'Not yet approved.', body: 'Draft only.', status: 'draft', publishedAt: now }],
  ['documents', 'seed-iqac-report', { title: 'IQAC annual report (sample)', summary: 'Sample document for testing.', category: 'iqac', fileUrl: 'https://example.org/sample.pdf', status: 'published', publishedAt: now }],
  ['resources', 'seed-bca-sem1-challenge', { title: 'Challenge: reverse a string in C', summary: 'Practise loops and arrays.', body: 'Write a C program that reads a string and prints it reversed without using a library function.', kind: 'coding-task', courseId: 'bca', semesterId: 'sem-1', status: 'published', publishedAt: now }],
  ['resources', 'seed-bca-sem1-notes', { title: 'C programming notes (PDF)', summary: 'Study notes for Semester 1.', kind: 'study-pdf', courseId: 'bca', semesterId: 'sem-1', status: 'published', publishedAt: now }],
  ['resources', 'seed-bca-sem1-oldpaper', { title: 'Old paper: Semester 1 (draft)', summary: 'Not yet approved.', kind: 'old-paper', courseId: 'bca', semesterId: 'sem-1', status: 'draft', publishedAt: now }],
];

for (const [col, id, data] of docs) {
  await db.collection(col).doc(id).set({ ...data, updatedAt: now, createdAt: now });
}

console.log(`sample content ready: ${docs.length} documents`);
console.log('Open the emulator UI at http://localhost:4000 to inspect data.');
