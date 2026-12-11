// Permission tests for firestore.rules. Run with: npm run test:rules
// They need the Firestore emulator (Java 11 or newer, and the Firebase CLI). They do not run in npm test.
import { readFileSync } from 'node:fs';
import { beforeAll, afterAll, beforeEach, describe, it } from 'vitest';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, updateDoc, addDoc, collection, query, where, serverTimestamp } from 'firebase/firestore';

let env;

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-sarvodaya',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});
afterAll(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

// A signed-in user. Email is verified unless a test says otherwise.
function as(uid, claims = {}) {
  return env.authenticatedContext(uid, { email: `${uid}@college.test`, email_verified: true, ...claims }).firestore();
}
function visitor() {
  return env.unauthenticatedContext().firestore();
}

// Seeds data without rules, so each test starts from a known state.
async function seed(fn) {
  await env.withSecurityRulesDisabled(async (ctx) => fn(ctx.firestore()));
}

const now = () => new Date();

async function seedBasics() {
  await seed(async (db) => {
    await setDoc(doc(db, 'notices/pub'), { title: 'Holiday', status: 'published', priority: 5 });
    await setDoc(doc(db, 'notices/draft'), { title: 'Draft', status: 'draft', priority: 9 });
    await setDoc(doc(db, 'resources/published-notes'), { title: 'Notes', status: 'published', filePath: 'resources/a.pdf' });
    await setDoc(doc(db, 'resources/draft-notes'), { title: 'Draft notes', status: 'draft', filePath: 'resources/b.pdf' });
    await setDoc(doc(db, 'students/approved1'), { title: 'Asha', email: 'approved1@college.test', phone: '9000000001', enrolmentNumber: 'E1', courseId: 'bca', year: '2026', access: 'approved' });
    await setDoc(doc(db, 'students/pending1'), { title: 'Ravi', email: 'pending1@college.test', phone: '9000000002', enrolmentNumber: 'E2', courseId: 'bca', year: '2026', access: 'pending' });
    await setDoc(doc(db, 'audit/entry1'), { action: 'update', collection: 'notices', docId: 'pub', title: 'x', by: 'admin@college.test', at: now() });
  });
}

const studentProfile = (uid, extra = {}) => ({
  title: 'New Student', email: `${uid}@college.test`, phone: '9000000003', enrolmentNumber: 'E3',
  courseId: 'bca', year: '2026', access: 'pending', createdAt: serverTimestamp(), updatedAt: serverTimestamp(), ...extra,
});

const validEnquiry = () => ({ name: 'Visitor', email: 'v@x.test', phone: '9000000004', message: 'Please tell me about admissions.', status: 'new', createdAt: serverTimestamp() });

describe('visitors (not signed in)', () => {
  beforeEach(seedBasics);
  it('can read published notices', async () => { await assertSucceeds(getDoc(doc(visitor(), 'notices/pub'))); });
  it('cannot read draft notices', async () => { await assertFails(getDoc(doc(visitor(), 'notices/draft'))); });
  it('cannot read study material', async () => { await assertFails(getDoc(doc(visitor(), 'resources/published-notes'))); });
  it('cannot read students or the audit trail', async () => {
    await assertFails(getDoc(doc(visitor(), 'students/approved1')));
    await assertFails(getDoc(doc(visitor(), 'audit/entry1')));
  });
  it('cannot write to content', async () => { await assertFails(setDoc(doc(visitor(), 'notices/new'), { title: 'x', status: 'published' })); });
  it('can send a valid enquiry', async () => { await assertSucceeds(addDoc(collection(visitor(), 'enquiries'), validEnquiry())); });
  it('cannot send an enquiry with extra fields', async () => {
    await assertFails(addDoc(collection(visitor(), 'enquiries'), { ...validEnquiry(), isAdmin: true }));
  });
  it('cannot send an enquiry with a very long phone number', async () => {
    await assertFails(addDoc(collection(visitor(), 'enquiries'), { ...validEnquiry(), phone: '1'.repeat(40) }));
  });
  it('cannot read enquiries', async () => { await assertFails(getDocs(collection(visitor(), 'enquiries'))); });
});

describe('students awaiting approval', () => {
  beforeEach(seedBasics);
  it('can register with a pending profile', async () => {
    await assertSucceeds(setDoc(doc(as('newbie'), 'students/newbie'), studentProfile('newbie')));
  });
  it('cannot register already approved', async () => {
    await assertFails(setDoc(doc(as('newbie'), 'students/newbie'), studentProfile('newbie', { access: 'approved' })));
  });
  it('cannot register with someone else email', async () => {
    await assertFails(setDoc(doc(as('newbie'), 'students/newbie'), studentProfile('newbie', { email: 'other@college.test' })));
  });
  it('can read their own profile', async () => { await assertSucceeds(getDoc(doc(as('pending1'), 'students/pending1'))); });
  it('can edit their own details', async () => {
    await assertSucceeds(updateDoc(doc(as('pending1'), 'students/pending1'), { title: 'Ravi Shah', phone: '9000000022', updatedAt: serverTimestamp() }));
  });
  it('cannot approve themselves', async () => {
    await assertFails(updateDoc(doc(as('pending1'), 'students/pending1'), { access: 'approved', updatedAt: serverTimestamp() }));
  });
  it('cannot change their email', async () => {
    await assertFails(updateDoc(doc(as('pending1'), 'students/pending1'), { email: 'changed@college.test', updatedAt: serverTimestamp() }));
  });
  it('cannot read another student profile', async () => { await assertFails(getDoc(doc(as('pending1'), 'students/approved1'))); });
  it('cannot open study material', async () => { await assertFails(getDoc(doc(as('pending1'), 'resources/published-notes'))); });
});

describe('approved students', () => {
  beforeEach(seedBasics);
  it('can open published study material', async () => { await assertSucceeds(getDoc(doc(as('approved1'), 'resources/published-notes'))); });
  it('cannot open drafts', async () => { await assertFails(getDoc(doc(as('approved1'), 'resources/draft-notes'))); });
  it('cannot open study material without a verified email', async () => {
    const unverified = env.authenticatedContext('approved1', { email: 'approved1@college.test', email_verified: false }).firestore();
    await assertFails(getDoc(doc(unverified, 'resources/published-notes')));
  });
  it('cannot change their own access', async () => {
    await assertFails(updateDoc(doc(as('approved1'), 'students/approved1'), { access: 'suspended', updatedAt: serverTimestamp() }));
  });
});

describe('editors', () => {
  beforeEach(seedBasics);
  const editor = () => as('editor1', { role: 'editor' });
  it('can publish a notice', async () => { await assertSucceeds(setDoc(doc(editor(), 'notices/new'), { title: 'Exam', status: 'published' })); });
  it('can read drafts', async () => { await assertSucceeds(getDoc(doc(editor(), 'notices/draft'))); });
  it('can manage study material', async () => { await assertSucceeds(setDoc(doc(editor(), 'resources/new'), { title: 'Notes', status: 'draft' })); });
  it('can record an audit entry for themselves', async () => {
    await assertSucceeds(addDoc(collection(editor(), 'audit'), { action: 'create', collection: 'notices', docId: 'new', title: 'Exam', by: 'editor1@college.test', at: serverTimestamp() }));
  });
  it('cannot record an audit entry in someone else name', async () => {
    await assertFails(addDoc(collection(editor(), 'audit'), { action: 'create', collection: 'notices', docId: 'new', title: 'Exam', by: 'admin@college.test', at: serverTimestamp() }));
  });
  it('cannot read the audit trail', async () => { await assertFails(getDocs(collection(editor(), 'audit'))); });
  it('cannot read students', async () => { await assertFails(getDoc(doc(editor(), 'students/approved1'))); });
  it('cannot read enquiries', async () => { await assertFails(getDocs(collection(editor(), 'enquiries'))); });
  it('cannot change students', async () => { await assertFails(updateDoc(doc(editor(), 'students/pending1'), { access: 'approved' })); });
});

describe('admins', () => {
  beforeEach(seedBasics);
  const admin = () => as('admin1', { role: 'admin' });
  it('can read drafts and students', async () => {
    await assertSucceeds(getDoc(doc(admin(), 'notices/draft')));
    await assertSucceeds(getDoc(doc(admin(), 'students/pending1')));
  });
  it('can approve a student', async () => { await assertSucceeds(updateDoc(doc(admin(), 'students/pending1'), { access: 'approved', updatedAt: serverTimestamp() })); });
  it('can read enquiries and the audit trail', async () => {
    await assertSucceeds(getDocs(collection(admin(), 'enquiries')));
    await assertSucceeds(getDocs(collection(admin(), 'audit')));
  });
});

describe('nobody can change the audit trail', () => {
  beforeEach(seedBasics);
  it('admins cannot edit an entry', async () => {
    await assertFails(updateDoc(doc(as('admin1', { role: 'admin' }), 'audit/entry1'), { title: 'changed' }));
  });
  it('admins cannot delete an entry', async () => {
    const { deleteDoc } = await import('firebase/firestore');
    await assertFails(deleteDoc(doc(as('admin1', { role: 'admin' }), 'audit/entry1')));
  });
});

describe('query safety', () => {
  beforeEach(seedBasics);
  it('a visitor can list published notices', async () => {
    await assertSucceeds(getDocs(query(collection(visitor(), 'notices'), where('status', '==', 'published'))));
  });
  it('a visitor cannot list every notice, drafts included', async () => {
    await assertFails(getDocs(collection(visitor(), 'notices')));
  });
});
