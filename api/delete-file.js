// Admins only. Removes a file that belongs to a deleted record. Only the site's upload folders can be removed.
import { requireCaller } from '../server/lib/caller.js';
import { pathFromPublicUrl, isManagedPath } from '../server/lib/policy.js';
import { storageClient, PUBLIC_BUCKET, PRIVATE_BUCKET } from '../server/lib/supabase.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const caller = await requireCaller(req);
  if (!caller?.canManage) return res.status(403).json({ error: 'Only admins and editors can remove files.' });

  const { kind, value } = req.body ?? {};
  const bucket = kind === 'private' ? PRIVATE_BUCKET : kind === 'public' ? PUBLIC_BUCKET : null;
  if (!bucket) return res.status(400).json({ error: 'Unknown file type.' });

  const path = kind === 'public' ? pathFromPublicUrl(value, PUBLIC_BUCKET) : value;
  if (!isManagedPath(path)) return res.status(400).json({ error: 'This file cannot be removed here.' });

  const { error } = await storageClient().storage.from(bucket).remove([path]);
  if (error) return res.status(500).json({ error: 'Could not remove the file.' });
  return res.status(200).json({ removed: true });
}
