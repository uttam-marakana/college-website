import { createClient } from '@supabase/supabase-js';

// Browser client for file uploads. Only the public (anon) key is used here; the service role key stays on the server.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const storageReady = Boolean(url && anonKey);
export const supabase = storageReady ? createClient(url, anonKey, { auth: { persistSession: false } }) : null;
