import { describe, it, expect } from 'vitest';
import { splitParagraphs } from './text';

describe('splitParagraphs', () => {
  it('splits on blank lines and trims each paragraph', () => {
    expect(splitParagraphs(' One \n\n\nTwo\n\n ')).toEqual(['One', 'Two']);
  });

  it('returns an empty array for missing text', () => {
    expect(splitParagraphs(undefined)).toEqual([]);
    expect(splitParagraphs('')).toEqual([]);
  });
});
