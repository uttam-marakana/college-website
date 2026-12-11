import { describe, it, expect } from 'vitest';
import { affectsPublicSite } from './rebuild';

describe('which changes trigger a rebuild', () => {
  it('rebuilds for public content', () => {
    expect(affectsPublicSite('news')).toBe(true);
    expect(affectsPublicSite('programs')).toBe(true);
    expect(affectsPublicSite('siteSettings')).toBe(true);
  });
  it('does not rebuild for private records', () => {
    expect(affectsPublicSite('students')).toBe(false);
    expect(affectsPublicSite('enquiries')).toBe(false);
    expect(affectsPublicSite('resources')).toBe(false);
  });
});
