import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { collections } from '../../admin/schemas';
import { listAdmin, removeItem } from '../../services/admin';
import { formatDate } from '../../components/content/ContentCard';

export default function AdminList() {
  const { collection: name } = useParams();
  const cfg = collections[name];
  const [items, setItems] = useState(null);
  const [message, setMessage] = useState('');

  const load = useCallback(() => listAdmin(name, 'updatedAt').then(setItems).catch(() => setItems([])), [name]);

  useEffect(() => {
    // Keyed sections (page text) list their fixed set of pages instead of saved records.
    if (!cfg) return;
    if (cfg.keyed) setItems(cfg.keys.map((k) => ({ id: k.id, title: k.label, status: null, updatedAt: null })));
    else load();
  }, [cfg, load]);

  if (!cfg) return <Navigate to="/admin" replace />;
  if (cfg.singleton) return <Navigate to={`/admin/${name}/main`} replace />;

  async function remove(id, title) {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await removeItem(name, id);
      setMessage('Item deleted.');
      load();
    } catch {
      setMessage('Could not delete the item. Check your permissions.');
    }
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{cfg.label}</h1>
          {cfg.keyed && <p className="muted-note">Each page's text. Leave a field empty to use the built-in text.</p>}
        </div>
        {!cfg.keyed && <Link className="btn btn-primary" to={`/admin/${name}/new`}>New item</Link>}
      </div>
      {message && <p role="status" className="form-status">{message}</p>}
      {items === null && <p>Loading…</p>}
      {items?.length === 0 && <p>No items yet. Create the first one.</p>}
      {items?.length > 0 && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Status</th>
                <th scope="col">Last updated</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td data-label="Title">{item.title}</td>
                  <td data-label="Status">{item.status ? <span className={`pill ${item.status}`}>{item.status}</span> : '–'}</td>
                  <td data-label="Last updated">{formatDate(item.updatedAt) ?? '–'}</td>
                  <td data-label="" className="row-actions">
                    <Link to={`/admin/${name}/${item.id}`}>{cfg.keyed ? 'Edit text' : 'Edit'}</Link>
                    {!cfg.keyed && (
                      <button className="link-btn danger" onClick={() => remove(item.id, item.title)}>Delete</button>
                    )}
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
