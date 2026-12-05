import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collections } from '../../admin/schemas';
import { listAdmin } from '../../services/admin';

const keys = [...Object.keys(collections).filter((k) => !collections[k].singleton && !collections[k].keyed), 'enquiries'];

export default function AdminDashboard() {
  const [counts, setCounts] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all(keys.map(async (k) => {
      const items = await listAdmin(k, k === 'enquiries' ? 'createdAt' : 'updatedAt');
      return [k, {
        total: items.length,
        drafts: items.filter((i) => i.status === 'draft' || (k === 'enquiries' && i.status === 'new') || (k === 'students' && i.access === 'pending')).length,
      }];
    }))
      .then((entries) => active && setCounts(Object.fromEntries(entries)))
      .catch(() => active && setCounts({}));
    return () => { active = false; };
  }, []);

  return (
    <>
      <div className="admin-head">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of site content. Drafts are hidden from the public site until published.</p>
        </div>
      </div>
      <div className="admin-cards">
        {keys.map((k) => {
          const c = counts?.[k];
          const isEnquiry = k === 'enquiries';
          return (
            <div key={k} className="glass admin-card">
              <span>{isEnquiry ? 'Enquiries' : collections[k].label}</span>
              <strong>{c ? c.total : '–'}</strong>
              {c && (
                <small>
                  {c.drafts} {isEnquiry ? 'new' : k === 'students' ? 'pending' : 'draft'}
                </small>
              )}
              <Link to={`/admin/${k}`}>Manage →</Link>
            </div>
          );
        })}
      </div>
    </>
  );
}
