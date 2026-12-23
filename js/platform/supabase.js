import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const isSupabaseConfigured = Boolean(url && anonKey);

if (url && !/^https:\/\/[^\s]+\.supabase\.co$/.test(url)) {
  throw new Error('VITE_SUPABASE_URL must be a valid Supabase project URL.');
}

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, { auth: { autoRefreshToken: true, persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } })
  : null;
