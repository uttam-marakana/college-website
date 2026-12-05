import { useCallback, useEffect, useState } from 'react';
import { BUILD_ID } from '../buildInfo';
import { isNewerBuild } from '../utils/version';

const CHECK_EVERY_MS = 5 * 60 * 1000;

// Checks /version.json when the page opens, every five minutes, and when the tab comes back into view.
export default function useUpdateCheck() {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  const check = useCallback(() => {
    fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (data && isNewerBuild(BUILD_ID, data.version)) setUpdateAvailable(true); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    check();
    const timer = setInterval(check, CHECK_EVERY_MS);
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [check]);

  return updateAvailable;
}
