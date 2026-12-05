import { describe, it, expect } from 'vitest';
import { chunk } from './chunk';

describe('chunk', () => {
  it('splits a list into groups no larger than the size', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
  });
  it('returns no groups for an empty list', () => {
    expect(chunk([], 450)).toEqual([]);
  });
});
