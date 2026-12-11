// Admins only. Lists staff roles, and grants or removes the admin and editor roles.
// Roles are stored as custom claims. The person must sign out and back in before the change applies.
import { getAuth } from 'firebase-admin/auth';
import { requireCaller, firestore } from '../server/lib/caller.js';
import { validateRoleChange } from '../server/lib/policy.js';

async function staffList() {
  const staff = [];
  let token;
  do {
    const page = await getAuth().listUsers(1000, token);
    for (const u of page.users) {
      const role = u.customClaims?.role;
      if (role === 'admin' || role === 'editor') staff.push({ uid: u.uid, email: u.email ?? '', role });
    }
    token = page.pageToken;
  } while (token);
  return staff.sort((a, b) => a.email.localeCompare(b.email));
}

export default async function handler(req, res) {
  const caller = await requireCaller(req);
  if (!caller?.isAdmin) return res.status(403).json({ error: 'Only admins can manage roles.' });

  if (req.method === 'GET') {
    return res.status(200).json({ staff: await staffList(), you: caller.uid });
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Use GET or POST.' });

  const { email, role } = req.body ?? {};
  const cleanEmail = String(email ?? '').trim().toLowerCase();
  let target;
  try {
    target = await getAuth().getUserByEmail(cleanEmail);
  } catch {
    return res.status(404).json({ error: 'No account exists with that email. Ask the person to register or sign in once first.' });
  }

  const problem = validateRoleChange({ actorUid: caller.uid, targetUid: target.uid, email: cleanEmail, role });
  if (problem) return res.status(400).json({ error: problem });

  const claims = { ...(target.customClaims ?? {}) };
  if (role === 'none') delete claims.role;
  else claims.role = role;
  await getAuth().setCustomUserClaims(target.uid, claims);

  // Role changes are recorded on the server, so they can't be hidden by editing the browser.
  await firestore().collection('audit').add({
    action: role === 'none' ? 'role-removed' : 'role-granted',
    collection: 'roles',
    docId: target.uid,
    title: `${cleanEmail}${role === 'none' ? '' : ` as ${role}`}`,
    by: caller.email,
    at: new Date(),
  });

  return res.status(200).json({ ok: true });
}
