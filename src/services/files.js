import { supabase, storageReady } from './supabase';
import { apiRequest } from './api';

// Calls a server function for file work, with the user's token.
function callApi(path, body) {
  return apiRequest(path, { method: 'POST', body });
}

// Folders whose names start with "private/" hold student-only files. Everything else is public.
export function visibilityFor(folder = '') {
  return folder.startsWith('private/') ? 'private' : 'public';
}

// Uploads a file from the admin. Public files return their web address. Private files return a storage path,
// and a link is made for a student only when they open the file.
export async function uploadFile(folder, file) {
  if (!storageReady) throw new Error('File storage is not configured.');
  const visibility = visibilityFor(folder);
  const { bucket, path, token, publicUrl } = await callApi('/api/upload-url', {
    visibility,
    fileName: file.name,
    contentType: file.type,
    size: file.size,
  });
  const { error } = await supabase.storage.from(bucket).uploadToSignedUrl(path, token, file, { contentType: file.type });
  if (error) throw new Error('The file could not be uploaded. Please try again.');
  return visibility === 'public' ? publicUrl : path;
}

// Opens a student-only file in a new tab. The tab opens first so browsers don't block it.
export async function openPrivateFile(path) {
  const tab = window.open('', '_blank');
  if (tab) tab.opener = null;
  try {
    const { url } = await callApi('/api/file-url', { path });
    if (tab) tab.location.href = url;
    else window.location.href = url;
  } catch (err) {
    if (tab) tab.close();
    throw err;
  }
}

// Removes stored files for a deleted record. Best effort: returns how many could not be removed.
export async function deleteStoredFiles(refs) {
  let failed = 0;
  for (const ref of refs) {
    try {
      await callApi('/api/delete-file', ref);
    } catch {
      failed += 1;
    }
  }
  return failed;
}
