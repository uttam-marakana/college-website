import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { collections } from '../../admin/schemas';
import { listAdmin, removeItem, removeMany, setStatusMany } from '../../services/admin';
import { formatDate } from '../../components/content/ContentCard';
import { storedFilesOf } from '../../services/fileRefs';
import { deleteStoredFiles } from '../../services/files';
import { affectsPublicSite, scheduleRebuild } from '../../services/rebuild';

export default function AdminList() {
  const { collection: name } = useParams();
  const cfg = collections[name];
  const [items, setItems] = useState(null);
  const [selected, setSelected] = useState(() => new Set());
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const headerBox = useRef(null);

  const load = useCallback(() => listAdmin(name, 'updatedAt').then(setItems).catch(() => setItems([])), [name]);

  useEffect(() => {
    // Keyed sections (page text) list their fixed set of pages instead of saved records.
    setSelected(new Set());
    if (!cfg) return;
    if (cfg.keyed) setItems(cfg.keys.map((k) => ({ id: k.id, title: k.label, status: null, updatedAt: null })));
    else load();
  }, [cfg, load]);

  const selectable = Boolean(cfg && !cfg.keyed);
  const allIds = useMemo(() => (items ?? []).map((i) => i.id), [items]);
  const allSelected = selectable && allIds.length > 0 && allIds.every((id) => selected.has(id));
  const someSelected = selected.size > 0 && !allSelected;
  const chosen = (items ?? []).filter((i) => selected.has(i.id));

  // The header checkbox shows a dash when only some rows are selected.
  useEffect(() => {
    if (headerBox.current) headerBox.current.indeterminate = someSelected;
  }, [someSelected]);

  if (!cfg) return <Navigate to="/admin" replace />;
  if (cfg.singleton) return <Navigate to={`/admin/${name}/main`} replace />;

  function toggleOne(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(allIds));
  }

  async function setStatus(list, status) {
    if (!list.length) return;
    setBusy(true);
    try {
      await setStatusMany(name, list, status);
      if (affectsPublicSite(name)) scheduleRebuild();
      setMessage(`${list.length} ${list.length === 1 ? 'item' : 'items'} ${status === 'published' ? 'published' : 'moved to draft'}.`);
      setSelected(new Set());
      load();
    } catch {
      setMessage('Could not update the items. Check your permissions.');
    } finally {
      setBusy(false);
    }
  }

  async function deleteIds(ids, label) {
    if (!ids.length) return;
    const question = ids.length === 1
      ? `Delete "${label}"? This cannot be undone.`
      : `Delete ${ids.length} items? This cannot be undone.`;
    if (!window.confirm(question)) return;
    setBusy(true);
    try {
      const records = (items ?? []).filter((i) => ids.includes(i.id));
      if (ids.length === 1) await removeItem(name, ids[0]);
      else await removeMany(name, ids);
      // Remove the files that belonged to these records. A failure is reported but does not undo the delete.
      const failedFiles = await deleteStoredFiles(records.flatMap(storedFilesOf));
      if (affectsPublicSite(name)) scheduleRebuild();
      setMessage(`${ids.length === 1 ? 'Item' : `${ids.length} items`} deleted.${failedFiles ? ` ${failedFiles} file(s) could not be removed from storage; remove them in Supabase.` : ''}`);
      setSelected(new Set());
      load();
    } catch {
      setMessage('Could not delete. Check your permissions.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>{cfg.label}</h1>
          {cfg.keyed && <p className="muted-note">Each page's text. Leave a field empty to use the built-in text.</p>}
        </div>
        {!cfg.keyed && items?.length > 0 && <Link className="btn btn-primary" to={`/admin/${name}/new`}>New item</Link>}
      </div>

      {selectable && selected.size > 0 && (
        <div className="bulk-bar" role="region" aria-label="Bulk actions">
          <strong>{selected.size} selected</strong>
          <button className="btn btn-ghost" disabled={busy} onClick={() => setStatus(chosen, 'published')}>Publish</button>
          <button className="btn btn-ghost" disabled={busy} onClick={() => setStatus(chosen, 'draft')}>Move to draft</button>
          <button className="btn btn-danger" disabled={busy} onClick={() => deleteIds(chosen.map((i) => i.id), '')}>Delete</button>
          <button className="link-btn" onClick={() => setSelected(new Set())}>Clear selection</button>
        </div>
      )}

      {message && <p role="status" className="form-status">{message}</p>}
      {items === null && <p>Loading…</p>}
      {items?.length === 0 && (
        <section className="admin-empty-state" aria-labelledby="admin-empty-title">
          <div className="admin-empty-art" aria-hidden="true"><span>＋</span><i /><i /><i /></div>
          <div className="admin-empty-copy">
            <span className="admin-empty-kicker">A fresh start</span>
            <h2 id="admin-empty-title">Nothing here yet</h2>
            <p>This collection is empty. Add its first item to get started.</p>
            {!cfg.keyed && <Link className="btn btn-primary" to={`/admin/${name}/new`}>Create first item <span aria-hidden="true">→</span></Link>}
          </div>
        </section>
      )}
      {items?.length > 0 && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                {selectable && (
                  <th scope="col" className="select-cell">
                    <input
                      ref={headerBox}
                      type="checkbox"
                      aria-label="Select all items"
                      checked={allSelected}
                      onChange={toggleAll}
                    />
                  </th>
                )}
                <th scope="col">Title</th>
                <th scope="col">Status</th>
                <th scope="col">Last updated</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className={selected.has(item.id) ? 'is-selected' : ''}>
                  {selectable && (
                    <td data-label="" className="select-cell">
                      <input
                        type="checkbox"
                        aria-label={`Select ${item.title}`}
                        checked={selected.has(item.id)}
                        onChange={() => toggleOne(item.id)}
                      />
                    </td>
                  )}
                  <td data-label="Title">{item.title}</td>
                  <td data-label="Status">{item.status ? <span className={`pill ${item.status}`}>{item.status}</span> : '–'}</td>
                  <td data-label="Last updated">{formatDate(item.updatedAt) ?? '–'}</td>
                  <td data-label="" className="row-actions">
                    <Link to={`/admin/${name}/${item.id}`}>{cfg.keyed ? 'Edit text' : 'Edit'}</Link>
                    {!cfg.keyed && (
                      <>
                        <button className="link-btn" disabled={busy} onClick={() => setStatus([item], item.status === 'published' ? 'draft' : 'published')}>
                          {item.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <button className="link-btn danger" disabled={busy} onClick={() => deleteIds([item.id], item.title)}>Delete</button>
                      </>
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
