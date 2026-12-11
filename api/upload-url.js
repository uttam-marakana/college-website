// Admins only. Returns a short-lived upload link so the file goes straight to storage (not through this function).
import { requireCaller } from '../server/lib/caller.js';
import { validateUpload, storagePath } from '../server/lib/policy.js';
import { storageClient, PUBLIC_BUCKET, PRIVATE_BUCKET } from '../server/lib/supabase.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });

  const caller = await requireCaller(req);
  if (!caller?.canManage) return res.status(403).json({ error: 'Only admins and editors can upload files.' });

  const { visibility, fileName, contentType, size } = req.body ?? {};
  const problem = validateUpload({ visibility, contentType, size: Number(size) });
  if (problem) return res.status(400).json({ error: problem });

  const bucket = visibility === 'private' ? PRIVATE_BUCKET : PUBLIC_BUCKET;
  const path = storagePath(visibility, fileName);
  const client = storageClient();
  const { data, error } = await client.storage.from(bucket).createSignedUploadUrl(path);
  if (error) return res.status(500).json({ error: 'Could not prepare the upload.' });

  const publicUrl = visibility === 'public' ? client.storage.from(bucket).getPublicUrl(path).data.publicUrl : null;
  return res.status(200).json({ bucket, path: data.path, token: data.token, publicUrl });
}
