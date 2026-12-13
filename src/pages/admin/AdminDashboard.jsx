import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collections } from '../../admin/schemas';
import { listAdmin } from '../../services/admin';
import { motion, useReducedMotion } from 'framer-motion';
import AdminScene from '../../components/admin/AdminScene';

const keys = [...Object.keys(collections).filter((k) => !collections[k].singleton && !collections[k].keyed), 'enquiries'];

export default function AdminDashboard() {
  const [counts, setCounts] = useState(null);
  const [screen, setScreen] = useState('all');
  const shouldReduceMotion = useReducedMotion();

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

  const total = counts ? Object.values(counts).reduce((sum, c) => sum + c.total, 0) : 0;
  const drafts = counts ? Object.values(counts).reduce((sum, c) => sum + c.drafts, 0) : 0;
  const published = Math.max(0, total - drafts);
  const visibleKeys = keys.filter((k) => screen === 'all' || (screen === 'drafts' ? counts?.[k]?.drafts > 0 : counts?.[k]?.total > 0));

  return (
    <>
      <div className="admin-head">
        <div>
          <span className="admin-kicker">SARVODAYA CMS · OVERVIEW</span>
          <h1>Good day, administrator</h1>
          <p>Monitor content, review pending work, and keep the public site up to date.</p>
        </div>
        <div className="admin-head-tools"><AdminScene /><Link className="btn btn-primary" to="/admin/slides">Manage homepage slides</Link></div>
      </div>
      <div className="admin-overview">
        <motion.article className="admin-summary-card admin-summary-featured" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35 }}>
          <span className="admin-summary-icon">▦</span><span>Total records</span><strong>{counts ? total : '–'}</strong>
          <small>Across managed collections</small>
        </motion.article>
        <motion.article className="admin-summary-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35, delay: .07 }}>
          <span className="admin-summary-icon warm">◷</span><span>Needs review</span><strong>{counts ? drafts : '–'}</strong>
          <small>Drafts and new enquiries</small>
        </motion.article>
        <motion.article className="admin-summary-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35, delay: .14 }}>
          <span className="admin-summary-icon green">✓</span><span>Published / active</span><strong>{counts ? published : '–'}</strong>
          <small>Visible or currently active</small>
        </motion.article>
      </div>
      <div className="admin-dashboard-grid">
        <section className="admin-panel admin-chart-panel">
          <div className="admin-panel-head"><div><h2>Content distribution</h2><p>Records by managed collection</p></div><span className="admin-live-dot">Live totals</span></div>
          <div className="admin-chart" role="img" aria-label="Bar chart showing record counts for each collection">
            {keys.filter((k) => k !== 'enquiries').map((k, i) => {
              const value = counts?.[k]?.total || 0;
              const max = Math.max(1, ...keys.map((key) => counts?.[key]?.total || 0));
              return <div className="admin-chart-row" key={k}><span>{collections[k]?.label || 'Enquiries'}</span><div className="admin-chart-track"><motion.i initial={{ scaleX: 0 }} animate={{ scaleX: counts ? value / max : 0 }} transition={{ duration: shouldReduceMotion ? 0 : .7, delay: shouldReduceMotion ? 0 : i * .035, ease: [0.22, 1, 0.36, 1] }} /></div><strong>{counts ? value : '–'}</strong></div>;
            })}
          </div>
        </section>
        <section className="admin-panel admin-review-panel">
          <div className="admin-panel-head"><div><h2>Content screener</h2><p>Jump to collections that need attention</p></div><span className="admin-review-count">{counts ? drafts : '–'}</span></div>
          <div className="admin-screen-tabs" role="group" aria-label="Filter collections"><button className={screen === 'all' ? 'selected' : ''} onClick={() => setScreen('all')}>All</button><button className={screen === 'drafts' ? 'selected' : ''} onClick={() => setScreen('drafts')}>Needs review</button></div>
          <div className="admin-screen-list">
            {visibleKeys.slice(0, 6).map((k) => <Link key={k} to={`/admin/${k}`} className="admin-screen-item"><span><strong>{k === 'enquiries' ? 'Enquiries' : collections[k].label}</strong><small>{counts?.[k]?.drafts || 0} {k === 'enquiries' ? 'new' : 'to review'}</small></span><b>{counts?.[k]?.total ?? '–'}</b><span className="admin-screen-arrow">→</span></Link>)}
            {counts && !visibleKeys.length && <p className="admin-empty-screen">Nothing needs review right now.</p>}
          </div>
        </section>
      </div>
      <section className="admin-collections-section">
        <div className="admin-panel-head"><div><h2>Manage collections</h2><p>Quick access to your site content</p></div></div>
        <div className="admin-cards">
        {keys.map((k, i) => {
          const c = counts?.[k];
          const isEnquiry = k === 'enquiries';
          return (
            <motion.div key={k} className="glass admin-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25, delay: Math.min(i * .025, .3) }}>
              <span>{isEnquiry ? 'Enquiries' : collections[k].label}</span>
              <strong>{c ? c.total : '–'}</strong>
              {c && (
                <small>
                  {c.drafts} {isEnquiry ? 'new' : k === 'students' ? 'pending' : 'draft'}
                </small>
              )}
              <Link to={`/admin/${k}`}>Manage →</Link>
            </motion.div>
          );
        })}
        </div>
      </section>
    </>
  );
}
