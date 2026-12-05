import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { signOutUser } from '../../firebase/auth';
import { IDLE_MINUTES, WARNING_SECONDS } from '../../config/session';

const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'touchstart', 'scroll', 'wheel'];

// Signs a signed-in visitor out after a period of inactivity, with a warning first.
// Any activity restarts the timer. Admins sign in again at the admin login; students at /login.
export default function SessionGuard() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [secondsLeft, setSecondsLeft] = useState(0);
  const restart = useRef(() => {});

  useEffect(() => {
    if (loading || !user) {
      setSecondsLeft(0);
      return undefined;
    }

    const limitMs = (isAdmin ? IDLE_MINUTES.admin : IDLE_MINUTES.student) * 60 * 1000;
    const warnAfterMs = Math.max(0, limitMs - WARNING_SECONDS * 1000);
    let warnTimer;
    let endTimer;
    let countdown;

    const clearAll = () => {
      clearTimeout(warnTimer);
      clearTimeout(endTimer);
      clearInterval(countdown);
    };

    const start = () => {
      clearAll();
      setSecondsLeft(0);
      warnTimer = setTimeout(() => {
        let left = WARNING_SECONDS;
        setSecondsLeft(left);
        countdown = setInterval(() => {
          left -= 1;
          setSecondsLeft(left);
        }, 1000);
      }, warnAfterMs);
      endTimer = setTimeout(async () => {
        clearAll();
        await signOutUser();
        navigate(isAdmin ? '/admin/login?reason=timeout' : '/login?reason=timeout', { replace: true });
      }, limitMs);
    };

    const onActivity = () => { if (!document.hidden) start(); };
    restart.current = start;
    start();
    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }));
    return () => {
      clearAll();
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity));
    };
  }, [loading, user, isAdmin, navigate]);

  if (!secondsLeft) return null;

  return (
    <div className="session-banner" role="alert">
      <span>You will be signed out in {secondsLeft} seconds because of inactivity.</span>
      <button className="btn btn-primary" onClick={() => restart.current()}>Stay signed in</button>
    </div>
  );
}
