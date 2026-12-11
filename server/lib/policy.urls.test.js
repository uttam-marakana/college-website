import { describe, it, expect } from 'vitest';
import { pathFromPublicUrl, isManagedPath } from './policy';

describe('public file addresses', () => {
  it('finds the storage path inside a public address', () => {
    const url = 'https://abc.supabase.co/storage/v1/object/public/public-files/uploads/123-photo.jpg';
    expect(pathFromPublicUrl(url, 'public-files')).toBe('uploads/123-photo.jpg');
  });
  it('ignores addresses from other buckets', () => {
    expect(pathFromPublicUrl('https://x/storage/v1/object/public/other/uploads/a.jpg', 'public-files')).toBeNull();
  });
  it('ignores empty addresses', () => {
    expect(pathFromPublicUrl('', 'public-files')).toBeNull();
  });
});

describe('removable paths', () => {
  it('allows the upload folders', () => {
    expect(isManagedPath('uploads/1-a.jpg')).toBe(true);
    expect(isManagedPath('resources/1-a.pdf')).toBe(true);
  });
  it('refuses other paths and traversal', () => {
    expect(isManagedPath('secrets/a.pdf')).toBe(false);
    expect(isManagedPath('uploads/../secrets/a.pdf')).toBe(false);
    expect(isManagedPath(undefined)).toBe(false);
  });
});
