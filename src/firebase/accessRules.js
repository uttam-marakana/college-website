// Decides what a signed-in account may do. Used by the app; the database rules and server functions apply the same rules.
//   admin     : role claim "admin". Full access, including students, enquiries, roles and the audit trail.
//   editor    : role claim "editor". Manages site content and study material only.
//   student   : profile access "approved" AND email verified
//   pending   : profile exists with access "pending"
export function accessFor({ role, profile, emailVerified }) {
  const isAdmin = role === 'admin';
  const isEditor = role === 'editor';
  const isStudentRole = role === 'student';
  const approved = profile?.access === 'approved';
  const isStudent = isAdmin || isEditor || (emailVerified && (isStudentRole || approved));
  const isPending = !isAdmin && !isEditor && !isStudentRole && profile?.access === 'pending';
  const isUnverified = !isAdmin && !isEditor && !emailVerified && (isStudentRole || Boolean(profile));
  return {
    isAdmin,
    isEditor,
    canEdit: isAdmin || isEditor,
    isStudent: Boolean(isStudent),
    isPending,
    isUnverified,
  };
}
