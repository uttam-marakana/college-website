import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { signOutUser } from "../../firebase/auth";
import { sessionExpiresAt, sessionState } from "../../config/session";
import {
  recordSignIn,
  sessionStartFor,
  clearSession,
} from "../../services/session";

// Ends the session a fixed time after sign-in (8 hours for admins and editors, 12 hours for students).
// Shows a warning during the last few minutes. When the time is up, the visitor is signed out and sent to sign-in.
export default function SessionGuard() {
  const { user, canEdit, loading } = useAuth();
  const navigate = useNavigate();
  const [minutesLeft, setMinutesLeft] = useState(null);

  useEffect(() => {
    if (loading || !user) {
      setMinutesLeft(null);
      return undefined;
    }

    // Accounts signed in before this rule existed have no recorded start time, so the session starts now.
    if (sessionStartFor(user.uid) === null) recordSignIn(user.uid, true);
    const expiresAt = sessionExpiresAt(sessionStartFor(user.uid), canEdit);

    const check = async () => {
      const state = sessionState(Date.now(), expiresAt);
      if (state === "expired") {
        clearInterval(timer);
        clearSession(user.uid);
        await signOutUser();
        navigate(
          canEdit ? "/admin/login?reason=timeout" : "/login?reason=timeout",
          { replace: true },
        );
        return;
      }
      setMinutesLeft(
        state === "warning"
          ? Math.ceil((expiresAt - Date.now()) / 60000)
          : null,
      );
    };

    const timer = setInterval(check, 15000);
    check();
    return () => clearInterval(timer);
  }, [loading, user, canEdit, navigate]);

  if (minutesLeft === null) return null;

  return (
    <div className="session-banner" role="alert">
      <span>
        Your session ends in about {minutesLeft} minute
        {minutesLeft === 1 ? "" : "s"}. Save your work; you will then need to
        sign in again.
      </span>
    </div>
  );
}
