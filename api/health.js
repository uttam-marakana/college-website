// Admins only. Reports which live settings are present and whether the storage buckets exist.
// Never returns secret values, only yes/no answers.
import { requireCaller } from '../server/lib/caller.js';
import { storageClient, PUBLIC_BUCKET, PRIVATE_BUCKET } from '../server/lib/supabase.js';

const REQUIRED = ['FIREBASE_SERVICE_ACCOUNT', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'];

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET.' });
  const caller = await requireCaller(req);
  if (!caller?.isAdmin) return res.status(403).json({ error: 'Admins only.' });

  const settings = Object.fromEntries(REQUIRED.map((name) => [name, Boolean(process.env[name])]));
  const report = { settings, buckets: {}, ok: REQUIRED.every((n) => settings[n]) };

  if (settings.SUPABASE_URL && settings.SUPABASE_SERVICE_ROLE_KEY) {
    const { data, error } = await storageClient().storage.listBuckets();
    if (error) {
      report.ok = false;
      report.buckets.error = 'Could not reach Supabase. Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.';
    } else {
      const names = data.map((b) => b.name);
      report.buckets = {
        public: { name: PUBLIC_BUCKET, exists: names.includes(PUBLIC_BUCKET), publicAccess: data.find((b) => b.name === PUBLIC_BUCKET)?.public === true },
        private: { name: PRIVATE_BUCKET, exists: names.includes(PRIVATE_BUCKET), publicAccess: data.find((b) => b.name === PRIVATE_BUCKET)?.public === true },
      };
      if (!report.buckets.public.exists || !report.buckets.private.exists || !report.buckets.public.publicAccess || report.buckets.private.publicAccess) {
        report.ok = false;
      }
    }
  }
  return res.status(200).json(report);
}
