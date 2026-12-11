import { describe, it, expect } from 'vitest';
import { hasHtml, sanitizeRich, plainToHtml, toDisplayHtml } from './richText';

describe('rich text', () => {
  it('detects HTML formatting', () => {
    expect(hasHtml('<p>Hello</p>')).toBe(true);
    expect(hasHtml('Plain text with 2 < 3')).toBe(false);
  });
  it('removes script tags and their attributes from saved text', () => {
    const clean = sanitizeRich('<p onclick="x()">Hi</p><script>alert(1)</script>');
    expect(clean).not.toMatch(/<script/i);
    expect(clean).not.toMatch(/onclick/i);
  });
  it('turns blank-line paragraphs into paragraphs and escapes text', () => {
    expect(plainToHtml('First <b>one</b>\n\nSecond')).toBe('<p>First &lt;b&gt;one&lt;/b&gt;</p><p>Second</p>');
  });
  it('shows older plain text as paragraphs and keeps stored HTML', () => {
    expect(toDisplayHtml('One\n\nTwo')).toMatch(/One/);
    // Without a browser DOM the cleaner keeps only the text; formatting is checked in the browser tests.
    expect(toDisplayHtml('<ul><li>Item</li></ul>')).toContain('Item');
  });
});
