import { isSupabaseConfigured, supabase } from './supabase.js';
import { validateProject } from './project-schema.js';
function client() {
  if (!isSupabaseConfigured || !supabase) throw new Error('Cloud storage is not configured.');
  return supabase;
}
export class CloudProjectStore {
  constructor() { this.activeProjectId = null; this.onStatus = () => {}; }
  setStatusHandler(handler) { this.onStatus = typeof handler === 'function' ? handler : () => {}; }
  async saveProject(song, projectId = this.activeProjectId) {
    const db = client();
    const { data: auth, error: authError } = await db.auth.getUser();
    if (authError) throw authError;
    if (!auth.user) throw new Error('Sign in before saving to cloud.');
    const check = validateProject(song);
    if (!check.valid) throw new Error(check.errors.join(' '));
    const payload = { user_id: auth.user.id, title: song.title.trim() || 'Untitled Song', project_data: song };
    if (projectId) payload.id = projectId;
    const { data, error } = await db.from('projects').upsert(payload, { onConflict: 'id' }).select('id,title,updated_at').single();
    if (error) throw error;
    this.activeProjectId = data.id;
    this.onStatus('saved');
    return data;
  }
  async listProjects() {
    const { data, error } = await client().from('projects').select('id,title,updated_at').order('updated_at', { ascending: false });
    if (error) throw error;
    return data || [];
  }
  async loadProject(id) {
    const { data, error } = await client().from('projects').select('id,title,project_data').eq('id', id).single();
    if (error) throw error;
    const check = validateProject(data.project_data);
    if (!check.valid) throw new Error('Saved project data is invalid or unsupported.');
    this.activeProjectId = data.id;
    return data.project_data;
  }
  async deleteProject(id) {
    const { error } = await client().from('projects').delete().eq('id', id);
    if (error) throw error;
    if (this.activeProjectId === id) this.activeProjectId = null;
  }
}
