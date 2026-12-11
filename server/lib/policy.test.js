import { describe, it, expect } from 'vitest';
import { validateUpload, safeFileName, storagePath, canDownload, MAX_BYTES, validateRoleChange } from './policy';

describe('upload validation', () => {
  it('accepts an image for the public area', () => {
    expect(validateUpload({ visibility: 'public', contentType: 'image/png', size: 1000 })).toBeNull();
  });
  it('rejects a non-PDF for study material', () => {
    expect(validateUpload({ visibility: 'private', contentType: 'image/png', size: 1000 })).toMatch(/PDF/);
  });
  it('rejects a file over 10 MB', () => {
    expect(validateUpload({ visibility: 'public', contentType: 'application/pdf', size: MAX_BYTES + 1 })).toMatch(/10 MB/);
  });
  it('rejects an empty file', () => {
    expect(validateUpload({ visibility: 'public', contentType: 'application/pdf', size: 0 })).toMatch(/10 MB/);
  });
  it('rejects an unknown visibility', () => {
    expect(validateUpload({ visibility: 'shared', contentType: 'application/pdf', size: 10 })).toMatch(/visibility/);
  });
});

describe('file names and paths', () => {
  it('removes characters that are unsafe in a path', () => {
    expect(safeFileName('../../etc/Notes (final).pdf')).toBe('etc_Notes_final_.pdf');
  });
  it('gives a placeholder for an empty name', () => {
    expect(safeFileName('!!!')).toBe('file');
  });
  it('puts private files under resources and public files under uploads', () => {
    expect(storagePath('private', 'a.pdf', 1)).toBe('resources/1-a.pdf');
    expect(storagePath('public', 'a.png', 1)).toBe('uploads/1-a.png');
  });
});

describe('download access', () => {
  it('denies visitors who are not students', () => {
    expect(canDownload({ isAdmin: false, isStudent: false, status: 'published' })).toBe(false);
  });
  it('allows an approved student to open a published file', () => {
    expect(canDownload({ isAdmin: false, isStudent: true, status: 'published' })).toBe(true);
  });
  it('hides drafts from students', () => {
    expect(canDownload({ isAdmin: false, isStudent: true, status: 'draft' })).toBe(false);
  });
  it('lets admins open drafts', () => {
    expect(canDownload({ isAdmin: true, isStudent: true, status: 'draft' })).toBe(true);
  });
});

describe('role changes', () => {
  const base = { actorUid: 'a1', targetUid: 'u2', email: 'staff@college.edu', role: 'editor' };
  it('allows granting an editor role', () => expect(validateRoleChange(base)).toBeNull());
  it('rejects an unknown role', () => expect(validateRoleChange({ ...base, role: 'superuser' })).toMatch(/Choose/));
  it('rejects an invalid email', () => expect(validateRoleChange({ ...base, email: 'not-an-email' })).toMatch(/email/));
  it('stops an admin removing their own access', () => {
    expect(validateRoleChange({ actorUid: 'a1', targetUid: 'a1', email: 'me@college.edu', role: 'none' })).toMatch(/own admin/);
  });
});
