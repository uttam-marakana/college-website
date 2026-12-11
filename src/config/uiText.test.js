import { describe, it, expect } from 'vitest';
import { TEXT_DEFAULTS, TEXT_VALUES } from './uiText';
import { collections, buildSchema } from '../admin/schemas';
import { toFormValues, toPayload } from '../admin/transform';

describe('site text', () => {
  it('gives every text a label and a value', () => {
    for (const [key, t] of Object.entries(TEXT_DEFAULTS)) {
      expect(t.label, key).toBeTruthy();
      expect(typeof t.value, key).toBe('string');
    }
  });
  it('keeps keys unique and dotted', () => {
    const keys = Object.keys(TEXT_DEFAULTS);
    expect(new Set(keys).size).toBe(keys.length);
    keys.forEach((k) => expect(k).toMatch(/^[a-zA-Z]+(\.[a-zA-Z0-9]+)+$/));
  });
  it('round-trips the admin form without changing any wording', () => {
    const fields = collections.siteText.fields;
    expect(toPayload(fields, toFormValues(fields, TEXT_VALUES))).toEqual(TEXT_VALUES);
  });
  it('validates the form', async () => {
    const fields = collections.siteText.fields;
    await expect(buildSchema(fields, { withStatus: false }).validate(toFormValues(fields, TEXT_VALUES))).resolves.toBeTruthy();
  });
});
