// Admins only. Starts a new site build so that published changes reach search engines.
// Uses a Vercel deploy hook, kept in the VERCEL_DEPLOY_HOOK_URL variable on the server.
import { requireCaller } from '../server/lib/caller.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });
  const caller = await requireCaller(req);
  if (!caller?.canManage) return res.status(403).json({ error: 'Only admins and editors can start a rebuild.' });

  const hook = process.env.VERCEL_DEPLOY_HOOK_URL;
  if (!hook) return res.status(200).json({ started: false, reason: 'No deploy hook is configured.' });

  const response = await fetch(hook, { method: 'POST' });
  if (!response.ok) return res.status(502).json({ error: 'The site build could not be started.' });
  return res.status(200).json({ started: true });
}
