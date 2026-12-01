import { describe, it, expect } from 'vitest';
import { programs, departments, DEGREES } from './academics';

describe('academic data', () => {
  it('has unique course and department ids', () => {
    const ids = programs.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const deptIds = departments.map((d) => d.id);
    expect(new Set(deptIds).size).toBe(deptIds.length);
  });

  it('gives every course a known degree and a real department', () => {
    for (const p of programs) {
      expect(DEGREES).toContain(p.degree);
      expect(departments.map((d) => d.id)).toContain(p.departmentId);
    }
  });

  it('links every department course to a course in the same department', () => {
    for (const dept of departments) {
      for (const pid of dept.programIds) {
        const program = programs.find((p) => p.id === pid);
        expect(program, `missing program ${pid}`).toBeDefined();
        expect(program.departmentId).toBe(dept.id);
        expect(program.departmentName).toBe(dept.title);
      }
    }
  });

  it('gives every semester a unique id, subjects and languages', () => {
    for (const course of programs) {
      const ids = (course.semesters ?? []).map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const sem of course.semesters ?? []) {
        expect(sem.id).toMatch(/^sem-\d+$/);
        expect(sem.subjects.length).toBeGreaterThan(0);
        expect(sem.languages.length).toBeGreaterThan(0);
        expect(sem.helpfulFor.length).toBeGreaterThan(0);
      }
    }
  });

  it('gives BCA five semesters with subjects', () => {
    const bca = programs.find((p) => p.id === 'bca');
    expect(bca.semesters.map((s) => s.id)).toEqual(['sem-1', 'sem-2', 'sem-3', 'sem-4', 'sem-5']);
  });
});
