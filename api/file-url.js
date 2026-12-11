// Students and admins only. Returns a link to a study file that expires after five minutes.
import { requireCaller, firestore } from '../server/lib/caller.js';
import { canDownload } from '../server/lib/policy.js';
import { storageClient, PRIVATE_BUCKET } from '../server/lib/supabase.js';

const LINK_SECONDS = 300;

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });

  const caller = await requireCaller(req);
  if (!caller?.isStudent) return res.status(403).json({ error: 'Sign in as an approved student to open this file.' });

  const { path } = req.body ?? {};
  if (typeof path !== 'string' || !path.startsWith('resources/')) return res.status(400).json({ error: 'Unknown file.' });

  // The file must belong to a study item that the caller is allowed to see.
  const matches = await firestore().collection('resources').where('filePath', '==', path).get();
  const allowed = matches.docs.some((d) => canDownload({ ...caller, status: d.data().status }));
  if (!allowed) return res.status(404).json({ error: 'This file is not available.' });

  const { data, error } = await storageClient().storage.from(PRIVATE_BUCKET).createSignedUrl(path, LINK_SECONDS);
  if (error) return res.status(500).json({ error: 'Could not open the file.' });
  return res.status(200).json({ url: data.signedUrl });
}
