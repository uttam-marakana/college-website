import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listAdmin } from '../../services/admin';
import { updateStudentAccess } from '../../services/students';
import { programs as builtInPrograms } from '../../data/academics';
import { formatDate } from '../../components/content/ContentCard';

const ACCESS = [
  { value: 'pending', label: 'Pending approval' },
  { value: 'approved', label: 'Approved' },
  { value: 'suspended', label: 'Suspended' },
];

// Students who registered on the site. New sign-ups are pending until approved here.
export default function AdminStudents() {
  const [students, setStudents] = useState(null);
  const [courses, setCourses] = useState(builtInPrograms);
  const [filter, setFilter] = useState('all');
  const [message, setMessage] = useState('');

  const load = useCallback(() => listAdmin('students', 'createdAt').then(setStudents).catch(() => setStudents([])), []);

  useEffect(() => {
    load();
    listAdmin('programs').then((docs) => { if (docs.length) setCourses(docs); }).catch(() => {});
  }, [load]);

  async function changeAccess(id, access) {
    try {
      await updateStudentAccess(id, access);
      setMessage('Access updated.');
      load();
    } catch {
      setMessage('Could not update access. Check your permissions.');
    }
  }

  const courseTitle = (id) => courses.find((c) => c.id === id)?.title ?? id ?? '–';
  const pendingCount = students?.filter((s) => s.access === 'pending').length ?? 0;
  const visible = (students ?? []).filter((s) => filter === 'all' || s.access === filter);

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Students</h1>
          <p className="muted-note">{pendingCount} waiting for approval. Approve a student to give access to study material.</p>
        </div>
        <label className="sr-only" htmlFor="access-filter">Show students</label>
        <select id="access-filter" className="status-select" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All students</option>
          {ACCESS.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
        </select>
      </div>
      {message && <p role="status" className="form-status">{message}</p>}
      {students === null && <p>Loading…</p>}
      {students?.length === 0 && <p>No students have registered yet.</p>}
      {students?.length > 0 && visible.length === 0 && <p>No students match this filter.</p>}
      {visible.length > 0 && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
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
                <tr key={s.id}>
                  <td data-label="Name">{s.title}</td>
                  <td data-label="Email"><a href={`mailto:${s.email}`}>{s.email}</a>{s.phone && <div className="muted-note">{s.phone}</div>}</td>
                  <td data-label="Enrolment">{s.enrolmentNumber || '–'}</td>
                  <td data-label="Course">{courseTitle(s.courseId)}</td>
                  <td data-label="Year">{s.year || '–'}</td>
                  <td data-label="Joined">{formatDate(s.createdAt) ?? '–'}</td>
                  <td data-label="Access">
                    <label className="sr-only" htmlFor={`access-${s.id}`}>Access for {s.title}</label>
                    <select id={`access-${s.id}`} className="status-select" value={s.access} onChange={(e) => changeAccess(s.id, e.target.value)}>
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
