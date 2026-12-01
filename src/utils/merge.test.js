import { describe, it, expect } from 'vitest';
import { mergeById } from './merge';

describe('mergeById', () => {
  const base = [{ id: 'a', title: 'A' }, { id: 'b', title: 'B' }];

  it('keeps base items when there is nothing extra', () => {
    expect(mergeById(base, [])).toEqual(base);
  });

  it('appends new ids after the base items', () => {
    expect(mergeById(base, [{ id: 'c', title: 'C' }]).map((i) => i.id)).toEqual(['a', 'b', 'c']);
  });

  it('replaces a base item with the same id and keeps its position', () => {
    const merged = mergeById(base, [{ id: 'a', title: 'A (updated)' }]);
    expect(merged).toEqual([{ id: 'a', title: 'A (updated)' }, { id: 'b', title: 'B' }]);
  });
});
