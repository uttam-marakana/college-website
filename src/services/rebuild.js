import { callApi } from './api';

// Collections whose content appears on public pages. Changes to these trigger a rebuild.
// Student records, enquiries and study material are private and do not.
const PUBLIC_COLLECTIONS = new Set([
  'programs', 'departments', 'faculty', 'notices', 'news', 'events', 'slides', 'research', 'alumni', 'careers',
  'gallery', 'documents', 'siteSettings', 'admissions', 'contacts', 'pageText', 'pageSections',
]);

export const affectsPublicSite = (collection) => PUBLIC_COLLECTIONS.has(collection);

const DELAY_MS = 30 * 1000;
let timer = null;

// Groups changes made within 30 seconds into one rebuild. Failures are logged, never shown to the admin.
export function scheduleRebuild() {
  clearTimeout(timer);
  timer = setTimeout(() => {
    callApi('/api/rebuild', {}).catch((err) => console.warn('Rebuild not started:', err.message));
  }, DELAY_MS);
}
