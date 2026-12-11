import { useEffect, useState } from 'react';
import { apiRequest } from '../../services/api';

const ROLE_LABELS = { admin: 'Admin', editor: 'Editor' };

// Admins only. Grants or removes the Admin and Editor roles.
// Admins manage everything; editors manage site content and study material but not students, enquiries, roles or the audit trail.
export default function AdminRoles() {
  const [staff, setStaff] = useState(null);
  const [you, setYou] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('editor');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function load() {
    apiRequest('/api/roles', { method: 'GET' })
      .then((data) => { setStaff(data.staff); setYou(data.you); })
      .catch((err) => setError(err.message));
  }

  useEffect(load, []);

  async function change(targetEmail, targetRole) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await apiRequest('/api/roles', { method: 'POST', body: { email: targetEmail, role: targetRole } });
      setMessage(`Done. ${targetEmail} must sign out and sign in again for the change to apply.`);
      setEmail('');
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Roles</h1>
          <p className="muted-note">Admins can do everything. Editors manage content and study material. Each person needs a sign-in account first (Firebase Console → Authentication → Users, or the sign-up page for students).</p>
        </div>
      </div>

      <form className="admin-form role-form" onSubmit={(e) => { e.preventDefault(); change(email.trim(), role); }}>
        <div className="field">
          <label htmlFor="role-email">Email</label>
          <input id="role-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="role-choice">Role</label>
          <select id="role-choice" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="editor">Editor (content and study material)</option>
            <option value="admin">Admin (everything)</option>
            <option value="none">Remove role</option>
          </select>
        </div>
        <button className="btn btn-primary" type="submit" disabled={busy || !email.trim()}>{busy ? 'Saving…' : 'Save role'}</button>
      </form>

      {message && <p role="status" className="form-status">{message}</p>}
      {error && <p role="alert" className="form-status err">{error}</p>}

      <h2 className="admin-subhead">Current staff</h2>
      {staff === null && !error && <p>Loading…</p>}
      {staff?.length === 0 && <p>No admins or editors yet.</p>}
      {staff?.length > 0 && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead><tr><th scope="col">Email</th><th scope="col">Role</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {staff.map((s) => (
                <tr key={s.uid}>
                  <td data-label="Email">{s.email || '–'}{s.uid === you && <span className="muted-note"> (you)</span>}</td>
                  <td data-label="Role">{ROLE_LABELS[s.role] ?? s.role}</td>
                  <td data-label="" className="row-actions">
                    <button className="link-btn danger" disabled={busy || s.uid === you} onClick={() => change(s.email, 'none')}>
                      Remove role
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
