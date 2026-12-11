import DOMPurify from 'dompurify';

// The only formatting allowed in long-text fields. Everything else is removed before the text is saved or shown.
const ALLOWED_TAGS = ['p', 'div', 'br', 'strong', 'b', 'em', 'i', 'u', 'ul', 'ol', 'li', 'a', 'h3', 'h4'];
const ALLOWED_ATTR = ['href', 'target', 'rel'];

export function hasHtml(value) {
  return /<\/?[a-z][\s\S]*>/i.test(String(value ?? ''));
}

function stripTags(value) {
  return String(value).replace(/<[^>]*>/g, '');
}

// Cleans HTML so that scripts and unsafe links can never reach a visitor.
// Where a DOM is not available (for example, while pages are pre-rendered), tags are removed instead.
export function sanitizeRich(html) {
  const input = String(html ?? '');
  return DOMPurify.isSupported ? DOMPurify.sanitize(input, { ALLOWED_TAGS, ALLOWED_ATTR }) : stripTags(input);
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Older plain-text content: paragraphs are separated by a blank line.
export function plainToHtml(text) {
  return String(text ?? '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

// Turns stored text (HTML or plain) into safe HTML for the editor or the site.
export function toDisplayHtml(value) {
  return sanitizeRich(hasHtml(value) ? value : plainToHtml(value));
}
