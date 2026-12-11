// Picks the notices shown in the home-page pop-up: published, marked for the pop-up, highest priority first.
export function selectPopupNotices(list, max = 3) {
  return (list ?? [])
    .filter((n) => n.popup === 'popup' && n.status !== 'draft')
    .sort((a, b) => (Number(b.priority) || 0) - (Number(a.priority) || 0) || millis(b.publishedAt) - millis(a.publishedAt))
    .slice(0, max);
}

function millis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (ts instanceof Date) return ts.getTime();
  return typeof ts === 'number' ? ts : 0;
}

// A short code for the notices and their priorities. The pop-up returns when this changes.
// Editing a notice's text without changing its title or priority does not show the pop-up again.
export function popupFingerprint(list) {
  const text = (list ?? []).map((n) => `${n.id}|${Number(n.priority) || 0}|${n.title ?? ''}`).join('\n');
  let hash = 5381;
  for (let i = 0; i < text.length; i += 1) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  return String(hash >>> 0);
}

export const POPUP_KEY = 'sarvodaya:notice-popup-seen';

// Remembers the last pop-up the visitor closed. Browsers that block storage simply see the pop-up each visit.
export function readSeenPopup() {
  try { return window.localStorage.getItem(POPUP_KEY); } catch { return null; }
}

export function writeSeenPopup(code) {
  try { window.localStorage.setItem(POPUP_KEY, code); } catch { /* storage unavailable */ }
}
