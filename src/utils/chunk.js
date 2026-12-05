// Splits a list into groups of at most `size`. Firestore batches hold at most 500 writes.
export function chunk(list, size) {
  const groups = [];
  for (let i = 0; i < list.length; i += size) groups.push(list.slice(i, i + size));
  return groups;
}
