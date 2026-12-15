import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';
import { normalizeProfile, saveProfile, setSaveHook } from './save.js';

const CDN = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// status: off (not configured) | loading | out (signed out) | in | error
export const Cloud = {
  enabled: !!(SUPABASE_URL && SUPABASE_ANON_KEY),
  status: SUPABASE_URL && SUPABASE_ANON_KEY ? 'loading' : 'off',
  user: null, error: '', synced: '', sb: null, timer: 0, pending: null, G: null,

  async init(G) {
    this.G = G;
    if (!this.enabled) return;
    try {
      const { createClient } = await import(CDN);
      this.sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, detectSessionInUrl: true, flowType: 'pkce' } });
      setSaveHook((p) => this.queue(p));
      addEventListener('pagehide', () => this.flush());
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') this.flush(); });
      this.sb.auth.onAuthStateChange((ev, session) => { if (ev === 'SIGNED_OUT') { this.user = null; this.status = 'out'; } });
      const { data, error } = await this.sb.auth.getSession();
      if (error) throw error;
      if (data.session) await this.onSignedIn(data.session.user); else this.status = 'out';
    } catch (e) { this.status = 'error'; this.error = String(e.message || e).slice(0, 40); }
  },

  async onSignedIn(user) {
    this.user = user; this.status = 'in';
    const { data, error } = await this.sb.from('profiles').select('data').eq('user_id', user.id).maybeSingle();
    if (error) { this.status = 'error'; this.error = error.message.slice(0, 40); return; }
    const G = this.G;
    if (data && data.data && data.data.name) {
      G.profile = normalizeProfile(data.data); G.hasSavedProfile = true;
      this.muted = true; saveProfile(G.profile); this.muted = false; // mirror to localStorage without pushing back
      this.synced = 'LOADED';
    } else if (G.profile && G.hasSavedProfile) {
      await this.push(G.profile); this.synced = 'UPLOADED';
    }
    if (G.scene && G.scene.refresh) G.scene.refresh();
  },

  signIn() {
    if (!this.sb) return;
    this.sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
  },

  async signOut() {
    await this.flush();
    if (this.sb) await this.sb.auth.signOut();
    this.user = null; this.status = 'out'; this.synced = '';
  },

  queue(p) {
    if (this.status !== 'in' || this.muted) return;
    this.pending = p; this.synced = 'SAVING...';
    clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 2000);
  },

  async flush() {
    clearTimeout(this.timer);
    const p = this.pending; this.pending = null;
    if (p && this.status === 'in') await this.push(p);
  },

  async push(p) {
    try {
      const { error } = await this.sb.from('profiles').upsert({ user_id: this.user.id, data: p, updated_at: new Date().toISOString() });
      if (error) throw error;
      this.synced = 'CLOUD SAVED';
    } catch (e) { this.synced = 'SAVE FAILED'; this.error = String(e.message || e).slice(0, 40); }
  },
};
