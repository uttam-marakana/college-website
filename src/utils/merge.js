// Merges two lists by `id`. Items in `extra` replace items with the same id in `base`,
// keep the base position, and new ids are appended. Lets admin-published courses override built-in ones.
export function mergeById(base, extra) {
  const map = new Map(base.map((item) => [item.id, item]));
  for (const item of extra) map.set(item.id, item);
  return [...map.values()];
}
