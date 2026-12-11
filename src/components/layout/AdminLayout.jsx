import { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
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
  const menuButton = useRef(null);
  const sidebar = useRef(null);

  // Close the drawer after navigating.
  useEffect(() => { setOpen(false); }, [pathname]);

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
        <strong className="admin-brand">Sarvodaya CMS</strong>
      </header>

      <div className={`admin-backdrop ${open ? 'open' : ''}`} onClick={close} aria-hidden="true" />

      <aside id="admin-sidebar" ref={sidebar} className={`admin-sidebar ${open ? 'open' : ''}`} aria-label="Admin navigation">
        <div className="admin-sidebar-head">
          <strong className="admin-brand">Sarvodaya CMS</strong>
          <button className="admin-close" onClick={close} aria-label="Close menu">×</button>
        </div>

        <nav className="admin-nav" aria-label="Admin sections">
          <NavLink end to="/admin">Dashboard</NavLink>
          {Object.entries(collections)
            .filter(([key]) => isAdmin || !['students'].includes(key))
            .map(([key, c]) => (
              <NavLink key={key} to={c.singleton ? `/admin/${key}/main` : `/admin/${key}`}>{c.label}</NavLink>
            ))}
          {isAdmin && <NavLink to="/admin/enquiries">Enquiries</NavLink>}
          {isAdmin && <NavLink to="/admin/roles">Roles</NavLink>}
          {isAdmin && <NavLink to="/admin/audit">Audit trail</NavLink>}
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
