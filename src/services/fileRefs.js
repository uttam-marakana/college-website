// The stored files a record points to. Used to remove them when the record is deleted.
const PUBLIC_FIELDS = ['imageUrl', 'fileUrl', 'image'];

export function storedFilesOf(record = {}) {
  const refs = [];
  for (const field of PUBLIC_FIELDS) {
    if (typeof record[field] === 'string' && record[field].startsWith('http')) refs.push({ kind: 'public', value: record[field] });
  }
  if (typeof record.filePath === 'string' && record.filePath) refs.push({ kind: 'private', value: record.filePath });
  return refs;
}
