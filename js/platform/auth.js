import { isSupabaseConfigured, supabase } from './supabase.js';
function client() {
  if (!isSupabaseConfigured || !supabase) throw new Error('Cloud services are not configured. Add the Supabase URL and anon key to your environment.');
  return supabase;
}
export class AuthService {
  async getSession() {
    const { data, error } = await client().auth.getSession();
    if (error) throw error;
    return data.session;
  }
  onAuthStateChange(callback) {
    return client().auth.onAuthStateChange((_event, session) => callback(session));
  }
  async signUp(email, password) {
    const { data, error } = await client().auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin } });
    if (error) throw error;
    return data;
  }
  async signIn(email, password) {
    const { data, error } = await client().auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
    return data;
  }
  async signInWithGoogle() {
    const { data, error } = await client().auth.signInWithOAuth({ provider: 'google', options: { redirectTo: window.location.origin } });
    if (error) throw error;
    return data;
  }
  async resetPassword(email) {
    const { error } = await client().auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
    if (error) throw error;
  }
  async signOut() {
    const { error } = await client().auth.signOut();
    if (error) throw error;
  }
}
