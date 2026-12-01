// Splits free text into paragraphs on blank lines, dropping empty entries.
export function splitParagraphs(text = '') {
  return text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
}
