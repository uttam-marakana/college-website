// Public uptime check. Returns only whether the site is answering. Point an uptime monitor at this address.
export default function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Use GET.' });
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ ok: true, time: new Date().toISOString() });
}
