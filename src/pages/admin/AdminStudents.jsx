import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { listAdmin } from '../../services/admin';
import { removeStudents, updateStudentAccess, updateStudentAccessMany } from '../../services/students';
import { programs as builtInPrograms } from '../../data/academics';
import { formatDate } from '../../components/content/ContentCard';

const ACCESS = [
  { value: 'pending', label: 'Pending approval' },
  { value: 'approved', label: 'Approved' },
  { value: 'suspended', label: 'Suspended' },
];

// Students who registered on the site. Select one or several to approve, suspend or remove them.
export default function AdminStudents() {
  const [students, setStudents] = useState(null);
  const [courses, setCourses] = useState(builtInPrograms);
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(() => new Set());
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const headerBox = useRef(null);

  const load = useCallback(() => listAdmin('students', 'createdAt').then(setStudents).catch(() => setStudents([])), []);

  useEffect(() => {
    load();
    listAdmin('programs').then((docs) => { if (docs.length) setCourses(docs); }).catch(() => {});
  }, [load]);

  const visible = useMemo(() => (students ?? []).filter((s) => filter === 'all' || s.access === filter), [students, filter]);
  const visibleIds = visible.map((s) => s.id);
  const allSelected = visibleIds.length > 0 && visibleIds.every((id) => selected.has(id));
  const someSelected = selected.size > 0 && !allSelected;
  const pendingCount = students?.filter((s) => s.access === 'pending').length ?? 0;

  useEffect(() => {
    if (headerBox.current) headerBox.current.indeterminate = someSelected;
  }, [someSelected]);

  function toggleOne(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    setSelected(allSelected ? new Set() : new Set(visibleIds));
  }

  async function changeAccess(ids, access) {
    if (!ids.length) return;
    setBusy(true);
    try {
      if (ids.length === 1) await updateStudentAccess(ids[0], access);
      else await updateStudentAccessMany(ids, access);
      setMessage(`${ids.length === 1 ? 'Access updated' : `${ids.length} students updated`}.`);
      setSelected(new Set());
      load();
    } catch {
      setMessage('Could not update access. Check your permissions.');
    } finally {
      setBusy(false);
    }
  }

  async function removeSelected() {
    const ids = [...selected];
    if (!ids.length) return;
    if (!window.confirm(`Remove ${ids.length} student profile${ids.length === 1 ? '' : 's'}? They will lose access, and this cannot be undone.`)) return;
    setBusy(true);
    try {
      await removeStudents(ids);
      setMessage(`${ids.length} student profile${ids.length === 1 ? '' : 's'} removed.`);
      setSelected(new Set());
      load();
    } catch {
      setMessage('Could not remove the profiles. Check your permissions.');
    } finally {
      setBusy(false);
    }
  }

  const courseTitle = (id) => courses.find((c) => c.id === id)?.title ?? id ?? '–';

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Students</h1>
          <p className="muted-note">{pendingCount} waiting for approval. Approve a student to give access to study material.</p>
        </div>
        <label className="sr-only" htmlFor="access-filter">Show students</label>
        <select id="access-filter" className="status-select" value={filter} onChange={(e) => { setFilter(e.target.value); setSelected(new Set()); }}>
          <option value="all">All students</option>
          {ACCESS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
        </select>
      </div>

      {selected.size > 0 && (
        <div className="bulk-bar" role="region" aria-label="Bulk actions">
          <strong>{selected.size} selected</strong>
          <button className="btn btn-ghost" disabled={busy} onClick={() => changeAccess([...selected], 'approved')}>Approve</button>
          <button className="btn btn-ghost" disabled={busy} onClick={() => changeAccess([...selected], 'suspended')}>Suspend</button>
          <button className="btn btn-danger" disabled={busy} onClick={removeSelected}>Remove profiles</button>
          <button className="link-btn" onClick={() => setSelected(new Set())}>Clear selection</button>
        </div>
      )}

      {message && <p role="status" className="form-status">{message}</p>}
      {students === null && <p>Loading…</p>}
      {students?.length === 0 && <p>No students have registered yet.</p>}
      {students?.length > 0 && visible.length === 0 && <p>No students match this filter.</p>}
      {visible.length > 0 && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col" className="select-cell">
                  <input ref={headerBox} type="checkbox" aria-label="Select all visible students" checked={allSelected} onChange={toggleAll} />
                </th>
                <th scope="col">Name</th>
                <th scope="col">Email</th>
                <th scope="col">Enrolment</th>
                <th scope="col">Course</th>
                <th scope="col">Year</th>
                <th scope="col">Joined</th>
                <th scope="col">Access</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((s) => (
                <tr key={s.id} className={selected.has(s.id) ? 'is-selected' : ''}>
                  <td data-label="" className="select-cell">
                    <input type="checkbox" aria-label={`Select ${s.title}`} checked={selected.has(s.id)} onChange={() => toggleOne(s.id)} />
                  </td>
                  <td data-label="Name">{s.title}</td>
                  <td data-label="Email"><a href={`mailto:${s.email}`}>{s.email}</a>{s.phone && <div className="muted-note">{s.phone}</div>}</td>
                  <td data-label="Enrolment">{s.enrolmentNumber || '–'}</td>
                  <td data-label="Course">{courseTitle(s.courseId)}</td>
                  <td data-label="Year">{s.year || '–'}</td>
                  <td data-label="Joined">{formatDate(s.createdAt) ?? '–'}</td>
                  <td data-label="Access">
                    <label className="sr-only" htmlFor={`access-${s.id}`}>Access for {s.title}</label>
                    <select id={`access-${s.id}`} className="status-select" value={s.access} disabled={busy} onChange={(e) => changeAccess([s.id], e.target.value)}>
                      {ACCESS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
                    </select>
                  </td>
                  <td data-label="" className="row-actions">
                    <Link to={`/admin/students/${s.id}`}>Details</Link>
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
