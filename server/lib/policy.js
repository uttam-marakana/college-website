// Upload and download rules shared by the server functions and the tests.

export const MAX_BYTES = 10 * 1024 * 1024;

export const ALLOWED_TYPES = {
  public: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
  private: ['application/pdf'],
};

// Returns an error message, or null when the upload is allowed.
export function validateUpload({ visibility, contentType, size }) {
  if (visibility !== 'public' && visibility !== 'private') return 'Unknown file visibility.';
  if (!ALLOWED_TYPES[visibility].includes(contentType)) {
    return visibility === 'private' ? 'Study material must be a PDF.' : 'Use a JPG, PNG, WebP or PDF file.';
  }
  if (!Number.isFinite(size) || size <= 0 || size > MAX_BYTES) return 'Files must be 10 MB or smaller.';
  return null;
}

// A file name that is safe in a storage path: letters, numbers, dots, dashes and underscores only.
export function safeFileName(name = 'file') {
  const cleaned = String(name).normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^[._]+/, '');
  return (cleaned || 'file').slice(-80);
}

// A storage path for a new upload. Private files and public files live in separate folders.
export function storagePath(visibility, fileName, now = Date.now()) {
  const folder = visibility === 'private' ? 'resources' : 'uploads';
  return `${folder}/${now}-${safeFileName(fileName)}`;
}

// Students and admins may open a study file; only admins may open an unpublished one.
export function canDownload({ isAdmin, isStudent, status }) {
  if (!isStudent) return false;
  return isAdmin || status === 'published';
}

// Extracts the storage path from a public file address, or null if the address is not from this bucket.
export function pathFromPublicUrl(url, bucket) {
  const marker = `/object/public/${bucket}/`;
  const index = String(url ?? '').indexOf(marker);
  if (index === -1) return null;
  try {
    return decodeURIComponent(String(url).slice(index + marker.length).split('?')[0]);
  } catch {
    return null;
  }
}

// Only files the site uploaded may be removed: they live under uploads/ or resources/.
export function isManagedPath(path) {
  return typeof path === 'string' && (path.startsWith('uploads/') || path.startsWith('resources/')) && !path.includes('..');
}

// Roles an admin may grant. "none" removes the role.
export const GRANTABLE_ROLES = ['admin', 'editor', 'none'];

// Returns an error message, or null when the role change is allowed.
export function validateRoleChange({ actorUid, targetUid, email, role }) {
  if (!GRANTABLE_ROLES.includes(role)) return 'Choose Admin, Editor or remove the role.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email ?? '').trim())) return 'Enter a valid email address.';
  if (actorUid === targetUid && role !== 'admin') return 'You cannot remove your own admin access.';
  return null;
}
