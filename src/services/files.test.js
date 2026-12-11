import { describe, it, expect } from 'vitest';
import { visibilityFor } from './files';

describe('upload visibility', () => {
  it('treats private folders as student-only', () => expect(visibilityFor('private/resources')).toBe('private'));
  it('treats every other folder as public', () => {
    expect(visibilityFor('public/uploads')).toBe('public');
    expect(visibilityFor('')).toBe('public');
  });
});
