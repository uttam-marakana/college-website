import { useCallback, useEffect, useState } from 'react';
import { listAdmin, updateEnquiryStatus } from '../../services/admin';
import { formatDate } from '../../components/content/ContentCard';

const STATUSES = ['new', 'in-progress', 'closed'];

export default function AdminEnquiries() {
  const [items, setItems] = useState(null);
  const [message, setMessage] = useState('');

  const load = useCallback(
    () => listAdmin('enquiries', 'createdAt').then(setItems).catch(() => setItems([])),
    [],
  );

  useEffect(() => { load(); }, [load]);

  async function changeStatus(id, status) {
    try {
      await updateEnquiryStatus(id, status);
      setMessage('Status updated.');
      load();
    } catch {
      setMessage('Could not update the status.');
    }
  }

  return (
    <>
      <div className="admin-head"><h1>Enquiries</h1></div>
      {message && <p role="status" className="form-status">{message}</p>}
      {items === null && <p>Loading…</p>}
      {items?.length === 0 && <p>No enquiries yet.</p>}
      {items?.length > 0 && (
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th scope="col">Received</th>
                <th scope="col">Name</th>
                <th scope="col">Contact</th>
                <th scope="col">Message</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map((e) => (
                <tr key={e.id}>
                  <td data-label="Received">{formatDate(e.createdAt) ?? '–'}</td>
                  <td data-label="Name">{e.name}</td>
                  <td data-label="Contact">
                    <a href={`mailto:${e.email}`}>{e.email}</a>
                    {e.phone && <div>{e.phone}</div>}
                  </td>
                  <td data-label="Message" className="message-cell">{e.message}</td>
                  <td data-label="Status">
                    <label className="sr-only" htmlFor={`st-${e.id}`}>Status for {e.name}</label>
                    <select
                      id={`st-${e.id}`}
                      className="status-select"
                      value={e.status}
                      onChange={(ev) => changeStatus(e.id, ev.target.value)}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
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
