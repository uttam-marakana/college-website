import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { fetchPublished } from "../../services/content";
import {
  selectPopupNotices,
  popupFingerprint,
  readSeenPopup,
  writeSeenPopup,
} from "../../utils/noticePopup";

// Shows the highest-priority notices once per browser, and again when the notices or their priorities change.
export default function NoticePopup() {
  const { pathname } = useLocation();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const closeButton = useRef(null);
  const onAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (onAdmin) return undefined;
    let active = true;
    fetchPublished("notices", 100)
      .then((list) => {
        const shown = selectPopupNotices(list);
        if (!active || shown.length === 0) return;
        if (readSeenPopup() !== popupFingerprint(shown)) {
          setItems(shown);
          setOpen(true);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [onAdmin]);

  useEffect(() => {
    if (!open) return undefined;
    closeButton.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    writeSeenPopup(popupFingerprint(items));
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="notice-popup-backdrop" onClick={close}>
      <div
        className="notice-popup glass"
        role="dialog"
        aria-modal="true"
        aria-labelledby="notice-popup-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="notice-popup-title">Important notices</h2>
        <ul className="notice-popup-list">
          {items.map((n) => (
            <li key={n.id}>
              <strong>{n.title}</strong>
              {n.summary && <p>{n.summary}</p>}
              <Link to={`/notices/${n.id}`} onClick={close}>
                Read more
              </Link>
            </li>
          ))}
        </ul>
        <div className="notice-popup-actions">
          <Link className="btn btn-ghost" to="/notices" onClick={close}>
            All notices
          </Link>
          <button ref={closeButton} className="btn btn-primary" onClick={close}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
