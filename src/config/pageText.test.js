import { describe, it, expect } from 'vitest';
import { PAGE_DEFAULTS } from './pageText';
import { mergeDefaults } from './mergeDefaults';
import { collections, buildSchema } from '../admin/schemas';
import { toFormValues } from '../admin/transform';

const EXPECTED_PAGES = ['admissions', 'courses', 'departments', 'faculty', 'notices', 'news', 'events', 'research', 'alumni',
  'careers', 'gallery', 'library', 'placements', 'iqac', 'students', 'disclosure', 'accreditation', 'policies',
  'rti', 'anti-ragging', 'grievance', 'icc'];

describe('page text defaults', () => {
  it('covers every listing and service page', () => {
    expect(Object.keys(PAGE_DEFAULTS).sort()).toEqual([...EXPECTED_PAGES].sort());
  });

  it('gives every page an eyebrow, title and introduction', () => {
    for (const [key, copy] of Object.entries(PAGE_DEFAULTS)) {
      expect(copy.eyebrow, key).toBeTruthy();
      expect(copy.title, key).toBeTruthy();
      expect(copy.subtitle, key).toBeTruthy();
    }
  });

  it('keeps the wording that was on the site before', () => {
    expect(PAGE_DEFAULTS.courses.title).toBe('Courses');
    expect(PAGE_DEFAULTS.students.title).toBe('Student Corner');
    expect(PAGE_DEFAULTS.icc.title).toBe('Internal Complaints Committee');
  });
});

describe('merging saved page text', () => {
  it('uses the built-in text when nothing is saved', () => {
    expect(mergeDefaults(null, PAGE_DEFAULTS.news)).toEqual(PAGE_DEFAULTS.news);
  });

  it('replaces a built-in value with a saved value', () => {
    expect(mergeDefaults({ title: 'Latest news' }, PAGE_DEFAULTS.news).title).toBe('Latest news');
  });

  it('keeps the built-in value when a saved field is blank', () => {
    expect(mergeDefaults({ subtitle: '   ' }, PAGE_DEFAULTS.news).subtitle).toBe(PAGE_DEFAULTS.news.subtitle);
  });
});

describe('page text form', () => {
  const fields = collections.pageText.fields;

  it('requires a page title', async () => {
    const form = toFormValues(fields, PAGE_DEFAULTS.news);
    await expect(buildSchema(fields, { withStatus: false }).validate({ ...form, title: '' })).rejects.toThrow(/Page title/);
  });

  it('accepts the built-in text as a form', async () => {
    const form = toFormValues(fields, PAGE_DEFAULTS.news);
    await expect(buildSchema(fields, { withStatus: false }).validate(form)).resolves.toBeTruthy();
  });
});
