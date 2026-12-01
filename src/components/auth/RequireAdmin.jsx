import { Navigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { signOutUser } from '../../firebase/auth';

// UI guard only. Real access control is enforced by Firestore and Storage rules.
export default function RequireAdmin({ children }) {
  const { loading, user, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) return <p className="admin-status">Checking access…</p>;
  if (!user) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  if (!isAdmin) {
    return (
      <div className="admin-status">
        <p>This account is signed in but does not have admin access.</p>
        <button className="btn btn-ghost" onClick={signOutUser}>Sign out</button>
      </div>
    );
  }
  return children;
}
