// Session length, counted from sign-in. When it ends, the visitor is signed out and sent to the sign-in page.
// Admins and editors: 8 hours. Students: 12 hours.
export const SESSION_HOURS = { admin: 8, student: 12 };

// Minutes of warning shown before the session ends.
export const WARNING_MINUTES = 5;

export function sessionLimitMs(isAdmin) {
  return (isAdmin ? SESSION_HOURS.admin : SESSION_HOURS.student) * 60 * 60 * 1000;
}

export function sessionExpiresAt(startedAt, isAdmin) {
  return startedAt + sessionLimitMs(isAdmin);
}

// 'active', 'warning' (within the warning period) or 'expired'.
export function sessionState(now, expiresAt) {
  const left = expiresAt - now;
  if (left <= 0) return 'expired';
  if (left <= WARNING_MINUTES * 60 * 1000) return 'warning';
  return 'active';
}
