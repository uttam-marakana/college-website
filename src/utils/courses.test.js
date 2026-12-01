import { describe, it, expect } from 'vitest';
import { groupByDegree, findSemester } from './courses';
import { programs } from '../data/academics';

describe('groupByDegree', () => {
  it('groups built-in courses into Bachelor\'s and Master\'s in that order', () => {
    const groups = groupByDegree(programs);
    expect(groups.map((g) => g.degree)).toEqual(["Bachelor's", "Master's"]);
    expect(groups[1].items.map((c) => c.id)).toEqual(['msc-it-ca']);
  });

  it('puts unknown or missing degrees in Other programs', () => {
    const groups = groupByDegree([{ id: 'x', degree: 'Diploma' }, { id: 'y' }]);
    expect(groups).toEqual([{ degree: 'Other programs', items: [{ id: 'x', degree: 'Diploma' }, { id: 'y' }] }]);
  });
});

describe('findSemester', () => {
  const course = { semesters: [{ id: 'sem-1' }, { id: 'sem-2' }] };
  it('finds a semester by id', () => expect(findSemester(course, 'sem-2')).toEqual({ id: 'sem-2' }));
  it('returns null for an unknown id', () => expect(findSemester(course, 'sem-9')).toBeNull());
  it('returns null when there is no course', () => expect(findSemester(null, 'sem-1')).toBeNull());
});
