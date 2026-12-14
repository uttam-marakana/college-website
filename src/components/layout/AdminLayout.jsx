import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import SEO from '../common/SEO';
import { collections } from '../../admin/schemas';
import { signOutUser } from '../../firebase/auth';
import useAuth from '../../hooks/useAuth';

// Desktop: a fixed sidebar. Tablet and phone: a top bar whose menu button opens the sidebar as a drawer.
export default function AdminLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState({ content: true, operations: true, settings: false });
  const menuButton = useRef(null);
  const sidebar = useRef(null);

  // Close the drawer after navigating.
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    const section = pathname.split('/')[2];
    const settings = ['siteSettings', 'siteText', 'admissions', 'contacts'];
    const operations = ['enquiries', 'students', 'roles', 'audit'];
    const group = settings.includes(section) ? 'settings' : operations.includes(section) ? 'operations' : 'content';
    setExpanded((current) => ({ ...current, [group]: true }));
  }, [pathname]);

  // While the drawer is open: Escape closes it, the page behind can't scroll, and focus moves into the menu.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    sidebar.current?.querySelector('a')?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open]);

  async function handleSignOut() {
    await signOutUser();
    navigate('/admin/login', { replace: true });
  }

  const close = () => setOpen(false);

  return (
    <div className="admin-shell">
      <SEO title="Admin" path="/admin" noindex />

      <header className="admin-topbar">
        <button
          ref={menuButton}
          className="admin-menu-btn"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="admin-sidebar"
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden="true">☰</span>
        </button>
        <span className="admin-brand"><img src="/sarvodaya-mark.svg" alt="" width="30" height="30" /><strong>Sarvodaya <small>Admin</small></strong></span>
      </header>

      <div className={`admin-backdrop ${open ? 'open' : ''}`} onClick={close} aria-hidden="true" />

      <aside id="admin-sidebar" ref={sidebar} className={`admin-sidebar ${open ? 'open' : ''}`} aria-label="Admin navigation">
        <div className="admin-sidebar-head">
          <span className="admin-brand"><img src="/sarvodaya-mark.svg" alt="" width="30" height="30" /><strong>Sarvodaya <small>Admin</small></strong></span>
          <button className="admin-close" onClick={close} aria-label="Close menu">×</button>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          <NavLink end to="/admin">Dashboard</NavLink>
          {[
            { id: 'content', label: 'Content', items: Object.entries(collections).filter(([key]) => !['siteSettings', 'siteText', 'admissions', 'contacts', 'students'].includes(key)) },
            { id: 'operations', label: 'Operations', items: isAdmin ? [['enquiries', { label: 'Enquiries' }], ['students', { label: 'Students' }], ['roles', { label: 'Roles' }], ['audit', { label: 'Audit trail' }]] : [] },
            { id: 'settings', label: 'Site configuration', items: ['siteSettings', 'siteText', 'admissions', 'contacts'].map((key) => [key, collections[key]]) },
          ].filter((group) => group.items.length > 0).map((group) => (
            <section className="admin-nav-group" key={group.id}>
              <button
                type="button"
                className="admin-nav-toggle"
                aria-expanded={expanded[group.id]}
                aria-controls={`admin-nav-${group.id}`}
                onClick={() =>
                  setExpanded((v) => ({ ...v, [group.id]: !v[group.id] }))
                }
              >
                <span>{group.label}</span><span className="admin-chevron" aria-hidden="true">{expanded[group.id] ? '⌄' : '›'}</span>
              </button>
              <motion.div
                id={`admin-nav-${group.id}`}
                className="admin-nav-sub"
                role="region"
                aria-label={`${group.label} navigation`}
                aria-hidden={!expanded[group.id]}
                inert={!expanded[group.id]}
                initial={false}
                animate={
                  expanded[group.id]
                    ? { height: 'auto', opacity: 1 }
                    : { height: 0, opacity: 0 }
                }
                transition={{ duration: 0.18 }}
              >
                {group.items.map(([key, c]) => {
                  const to = key === 'enquiries' || key === 'roles' || key === 'audit' ? `/admin/${key}` : c.singleton ? `/admin/${key}/main` : `/admin/${key}`;
                  return <NavLink key={key} to={to}>{c.label}</NavLink>;
                })}
              </motion.div>
            </section>
          ))}
        </nav>

        <div className="admin-foot">
          {user && <span className="admin-account" title={user.email}>Signed in as {user.email}</span>}
          <NavLink to="/">View public site</NavLink>
          <button className="btn btn-ghost" onClick={handleSignOut}>Sign out</button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
