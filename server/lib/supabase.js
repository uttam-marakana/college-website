import { createClient } from '@supabase/supabase-js';

// Server-side Supabase client. Uses the service role key, which must never reach the browser.
export function storageClient() {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
}

export const PUBLIC_BUCKET = process.env.SUPABASE_PUBLIC_BUCKET || 'public-files';
export const PRIVATE_BUCKET = process.env.SUPABASE_PRIVATE_BUCKET || 'private-files';
