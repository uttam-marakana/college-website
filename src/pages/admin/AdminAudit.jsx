import { useEffect, useState } from 'react';
import { listAdmin } from '../../services/admin';

const ACTION_LABELS = {
  create: 'Created', update: 'Edited', delete: 'Deleted',
  publish: 'Published', unpublish: 'Moved to draft',
  'bulk-publish': 'Published (several)', 'bulk-draft': 'Moved to draft (several)', 'bulk-delete': 'Deleted (several)',
  'access-changed': 'Changed student access', 'student-removed': 'Removed student profiles',
  'role-granted': 'Granted a role', 'role-removed': 'Removed a role',
};

function when(ts) {
  const date = ts?.toDate?.();
  return date ? date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : '–';
}

// Who changed what, newest first. Only admins can read this log.
export default function AdminAudit() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    listAdmin('audit', 'at')
      .then((list) => setRows(list.slice(0, 300)))
      .catch(() => setError('Only admins can view the audit trail.'));
  }, []);

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Audit trail</h1>
          <p className="muted-note">Every change to content, students and roles, newest first. Entries cannot be edited or deleted.</p>
        </div>
      </div>
      {error && <p role="alert" className="form-status err">{error}</p>}
      {!error && rows === null && <p>Loading…</p>}
      {rows?.length === 0 && <p>No changes recorded yet.</p>}
      {rows?.length > 0 && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th scope="col">When</th><th scope="col">Who</th><th scope="col">Change</th><th scope="col">Area</th><th scope="col">Item</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td data-label="When">{when(r.at)}</td>
                  <td data-label="Who">{r.by}</td>
                  <td data-label="Change">{ACTION_LABELS[r.action] ?? r.action}</td>
                  <td data-label="Area">{r.collection}</td>
                  <td data-label="Item">{r.title || r.docId || '–'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
