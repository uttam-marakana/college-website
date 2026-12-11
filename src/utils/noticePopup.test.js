import { describe, it, expect } from 'vitest';
import { selectPopupNotices, popupFingerprint } from './noticePopup';

const notices = [
  { id: 'a', title: 'Exam timetable', priority: 2, popup: 'popup', status: 'published' },
  { id: 'b', title: 'Holiday', priority: 9, popup: 'popup', status: 'published' },
  { id: 'c', title: 'Not for pop-up', priority: 10, popup: 'none', status: 'published' },
  { id: 'd', title: 'Fee notice', priority: 5, popup: 'popup', status: 'published' },
  { id: 'e', title: 'Old draft', priority: 8, popup: 'popup', status: 'draft' },
  { id: 'f', title: 'Sports', priority: 1, popup: 'popup', status: 'published' },
];

describe('pop-up notice selection', () => {
  it('shows only notices marked for the pop-up and published', () => {
    const ids = selectPopupNotices(notices, 10).map((n) => n.id);
    expect(ids).toEqual(['b', 'd', 'a', 'f']);
  });
  it('shows the highest priority first, up to three', () => {
    expect(selectPopupNotices(notices).map((n) => n.id)).toEqual(['b', 'd', 'a']);
  });
  it('returns nothing when there are no notices', () => {
    expect(selectPopupNotices([])).toEqual([]);
  });
});

describe('pop-up fingerprint', () => {
  const shown = selectPopupNotices(notices);
  it('is the same when nothing changed', () => {
    expect(popupFingerprint(shown)).toBe(popupFingerprint(selectPopupNotices(notices)));
  });
  it('changes when a notice priority changes', () => {
    const changed = notices.map((n) => (n.id === 'a' ? { ...n, priority: 20 } : n));
    expect(popupFingerprint(selectPopupNotices(changed))).not.toBe(popupFingerprint(shown));
  });
  it('changes when a notice is added to the pop-up', () => {
    const added = notices.map((n) => (n.id === 'f' ? { ...n, priority: 7 } : n));
    expect(popupFingerprint(selectPopupNotices(added))).not.toBe(popupFingerprint(shown));
  });
});
