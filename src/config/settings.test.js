import { describe, it, expect } from 'vitest';
import { defaultSettings, mergeSettings } from './settings';
import { collections, buildSchema } from '../admin/schemas';
import { toFormValues, toPayload } from '../admin/transform';

describe('site settings', () => {
  it('uses the built-in details when nothing is saved', () => {
    expect(mergeSettings(null)).toEqual(defaultSettings());
  });

  it('replaces a default with a saved value', () => {
    expect(mergeSettings({ phone: '0281 000000' }).phone).toBe('0281 000000');
  });

  it('keeps the default when a saved field is blank', () => {
    expect(mergeSettings({ address: '   ' }).address).toBe(defaultSettings().address);
  });

  it('replaces lists as a whole', () => {
    expect(mergeSettings({ facilities: ['Library'] }).facilities).toEqual(['Library']);
  });

  it('survives an admin save and reload without changing any value', () => {
    const fields = collections.siteSettings.fields;
    const defaults = defaultSettings();
    const reloaded = toPayload(fields, toFormValues(fields, defaults));
    expect(mergeSettings(reloaded)).toEqual(defaults);
  });

  it('validates the settings form', async () => {
    const fields = collections.siteSettings.fields;
    const form = toFormValues(fields, defaultSettings());
    await expect(buildSchema(fields, { withStatus: false }).validate(form)).resolves.toBeTruthy();
    await expect(buildSchema(fields, { withStatus: false }).validate({ ...form, name: '' })).rejects.toThrow(/College name/);
    await expect(buildSchema(fields, { withStatus: false }).validate({ ...form, mapEmbed: 'maps.example.com' })).rejects.toThrow(/https/);
  });
});
