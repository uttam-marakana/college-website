import { describe, it, expect } from 'vitest';
import { storedFilesOf } from './fileRefs';

describe('stored files of a record', () => {
  it('lists public image and document links', () => {
    expect(storedFilesOf({ imageUrl: 'https://x/a.jpg', fileUrl: 'https://x/b.pdf' })).toEqual([
      { kind: 'public', value: 'https://x/a.jpg' },
      { kind: 'public', value: 'https://x/b.pdf' },
    ]);
  });
  it('lists the private study file by path', () => {
    expect(storedFilesOf({ filePath: 'resources/1-a.pdf' })).toEqual([{ kind: 'private', value: 'resources/1-a.pdf' }]);
  });
  it('returns nothing for a record without files', () => {
    expect(storedFilesOf({ title: 'Notice' })).toEqual([]);
  });
});
