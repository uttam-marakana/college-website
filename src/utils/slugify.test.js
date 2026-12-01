import { describe, it, expect } from 'vitest';
import { slugify } from './slugify';

describe('slugify', () => {
  it('matches the existing course ids', () => {
    expect(slugify('MSc (IT & CA)')).toBe('msc-it-ca');
    expect(slugify('BSc (IT)')).toBe('bsc-it');
    expect(slugify('Botany')).toBe('botany');
  });

  it('removes accents and extra punctuation', () => {
    expect(slugify('  Rājkot   Science!! ')).toBe('rajkot-science');
  });

  it('returns an empty string for empty input', () => {
    expect(slugify('')).toBe('');
    expect(slugify('!!!')).toBe('');
  });
});
