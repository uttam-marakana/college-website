import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import SEO from '../common/SEO';
import { collections } from '../../admin/schemas';
import { signOutUser } from '../../firebase/auth';

export default function AdminLayout() {
  const navigate = useNavigate();

  async function handleSignOut() {
    await signOutUser();
    navigate('/admin/login', { replace: true });
  }

  return (
    <div className="admin-shell">
      <SEO title="Admin" path="/admin" noindex />
      <aside className="admin-sidebar">
        <strong className="admin-brand">Sarvodaya CMS</strong>
        <nav aria-label="Admin sections">
          <NavLink end to="/admin">Dashboard</NavLink>
          {Object.entries(collections).map(([key, c]) => (
            <NavLink key={key} to={c.singleton ? `/admin/${key}/main` : `/admin/${key}`}>{c.label}</NavLink>
          ))}
          <NavLink to="/admin/enquiries">Enquiries</NavLink>
        </nav>
        <div className="admin-foot">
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
