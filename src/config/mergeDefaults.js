// Saved values replace the built-in defaults. An empty saved field keeps the default,
// so a blank field can't remove visible text.
export function mergeDefaults(stored, defaults) {
  const merged = { ...defaults };
  if (!stored) return merged;
  for (const key of Object.keys(defaults)) {
    const value = stored[key];
    const empty = value == null || (typeof value === 'string' && value.trim() === '') || (Array.isArray(value) && value.length === 0);
    if (!empty) merged[key] = value;
  }
  return merged;
}
