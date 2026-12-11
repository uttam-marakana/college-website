// Decides what a signed-in account may do. Used by the app; the database rules and server functions apply the same rules.
//   admin     : role claim "admin"
//   student   : profile access "approved" AND email verified
//   pending   : profile exists with access "pending"
export function accessFor({ role, profile, emailVerified }) {
  const isAdmin = role === 'admin';
  const isStudentRole = role === 'student';
  const approved = profile?.access === 'approved';
  const isStudent = isAdmin || (emailVerified && (isStudentRole || approved));
  const isPending = !isAdmin && !isStudentRole && profile?.access === 'pending';
  const isUnverified = !isAdmin && !emailVerified && (isStudentRole || Boolean(profile));
  return { isAdmin, isStudent: Boolean(isStudent), isPending, isUnverified };
}
