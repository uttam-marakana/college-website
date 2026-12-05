import { describe, it, expect } from 'vitest';
import { PAGE_SECTIONS, CONTACT_DEFAULTS, CONTACT_FIELD, ADMISSIONS_DEFAULTS } from './contentDefaults';
import { PAGE_DEFAULTS } from './pageText';
import { applySeoOverride } from './seo';
import { collections, buildSchema } from '../admin/schemas';
import { toFormValues, toPayload } from '../admin/transform';

describe('content defaults', () => {
  it('only defines sections for known pages', () => {
    for (const key of Object.keys(PAGE_SECTIONS)) expect(PAGE_DEFAULTS[key], key).toBeDefined();
  });

  it('points each contact page to a list that exists', () => {
    for (const field of Object.values(CONTACT_FIELD)) expect(CONTACT_DEFAULTS).toHaveProperty(field);
  });

  it('keeps the admissions steps that were on the site', () => {
    expect(ADMISSIONS_DEFAULTS.steps.map((s) => s.title)).toEqual(['Explore', 'Enquire', 'Apply', 'Confirm']);
  });

  it('round-trips the admissions form and validates it', async () => {
    const fields = collections.admissions.fields;
    const form = toFormValues(fields, ADMISSIONS_DEFAULTS);
    await expect(buildSchema(fields, { withStatus: false }).validate(form)).resolves.toBeTruthy();
    expect(toPayload(fields, form).steps).toEqual(ADMISSIONS_DEFAULTS.steps);
  });

  it('requires a name for each committee member', async () => {
    const fields = collections.contacts.fields;
    const form = { ...toFormValues(fields, CONTACT_DEFAULTS), rti: [{ name: '', role: 'Officer', phone: '', email: '' }] };
    await expect(buildSchema(fields, { withStatus: false }).validate(form)).rejects.toThrow(/Name is required/);
  });

  it('gives each section page a keyed form with sections', () => {
    expect(collections.pageSections.keyed).toBe(true);
    expect(collections.pageSections.defaultsFor('library').sections.length).toBe(3);
  });
});

describe('search title overrides', () => {
  const pages = [{ path: '/about', title: 'About us', description: 'Who we are.' }];

  it('replaces the built-in title and description for a saved page', () => {
    const seo = applySeoOverride({ title: 'About', description: 'Old' }, pages, '/about');
    expect(seo.title).toBe('About us');
    expect(seo.description).toBe('Who we are.');
  });

  it('keeps the built-in values for pages with no override', () => {
    expect(applySeoOverride({ title: 'News' }, pages, '/news')).toEqual({ title: 'News' });
  });

  it('ignores trailing slashes', () => {
    expect(applySeoOverride({ title: 'About' }, pages, '/about/').title).toBe('About us');
  });
});
