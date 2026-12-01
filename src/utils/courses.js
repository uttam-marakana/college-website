import { DEGREES } from '../data/academics';

// Groups courses by degree in a fixed order: Bachelor's, then Master's, then anything else.
// Empty groups are left out.
export function groupByDegree(courses) {
  const groups = [...DEGREES, 'Other programs'].map((degree) => ({
    degree,
    items: courses.filter((c) => (DEGREES.includes(c.degree) ? c.degree === degree : degree === 'Other programs')),
  }));
  return groups.filter((g) => g.items.length > 0);
}

export const findSemester = (course, semesterId) => course?.semesters?.find((s) => s.id === semesterId) ?? null;
