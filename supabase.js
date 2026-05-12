/* ============================================================
   APEX AI LAUNCH — SUPABASE CLIENT
   Lightweight REST client (no npm required — pure fetch)
   Works in any browser without a build step
   ============================================================ */

const SUPABASE_URL  = 'https://mdgwaismtvfgazodcjpe.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1kZ3dhaXNtdHZmZ2F6b2RjanBlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1ODQyMzEsImV4cCI6MjA5NDE2MDIzMX0.edVKHBK9gIhPDEDTmrVSS63h4x1pq4hbOLo4hSdHjbM';

/* ── SESSION STORAGE KEY ── */
const SESSION_KEY = 'al_sb_session';

/* ══════════════════════════════════════
   AUTH
══════════════════════════════════════ */
const Auth = {
  /* Get currently stored session */
  getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; }
  },

  /* Store session */
  _setSession(data) {
    if (data?.access_token) {
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        access_token:  data.access_token,
        refresh_token: data.refresh_token,
        expires_at:    Date.now() + (data.expires_in || 3600) * 1000,
        user:          data.user
      }));
    }
  },

  /* Clear session */
  _clearSession() { localStorage.removeItem(SESSION_KEY); },

  /* Check if session is valid (not expired) */
  isValid() {
    const s = this.getSession();
    return s && s.access_token && s.expires_at > Date.now() + 30000;
  },

  /* Get bearer token — refresh if needed */
  async getToken() {
    if (this.isValid()) return this.getSession().access_token;
    const refreshed = await this.refresh();
    return refreshed ? this.getSession()?.access_token : null;
  },

  /* Sign in */
  async signIn(email, password) {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: 'POST',
      headers: { 'apikey': SUPABASE_ANON, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (data.access_token) { this._setSession(data); return { user: data.user, error: null }; }
    return { user: null, error: data.msg || data.error_description || 'Invalid credentials' };
  },

  /* Refresh token */
  async refresh() {
    const s = this.getSession();
    if (!s?.refresh_token) return false;
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: 'POST',
        headers: { 'apikey': SUPABASE_ANON, 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: s.refresh_token })
      });
      const data = await res.json();
      if (data.access_token) { this._setSession(data); return true; }
      this._clearSession(); return false;
    } catch { this._clearSession(); return false; }
  },

  /* Sign out */
  async signOut() {
    const token = await this.getToken();
    if (token) {
      fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: { 'apikey': SUPABASE_ANON, 'Authorization': `Bearer ${token}` }
      }).catch(() => {});
    }
    this._clearSession();
  },

  /* Get current user */
  getUser() { return this.getSession()?.user || null; }
};

/* ══════════════════════════════════════
   DB — REST QUERY BUILDER
══════════════════════════════════════ */
function db(table) {
  return {
    _table: table,
    _filters: [],
    _order: null,
    _limit: null,
    _single: false,
    _select: '*',

    select(cols) { this._select = cols; return this; },
    eq(col, val)  { this._filters.push(`${col}=eq.${encodeURIComponent(val)}`); return this; },
    neq(col, val) { this._filters.push(`${col}=neq.${encodeURIComponent(val)}`); return this; },
    gt(col, val)  { this._filters.push(`${col}=gt.${encodeURIComponent(val)}`); return this; },
    gte(col, val) { this._filters.push(`${col}=gte.${encodeURIComponent(val)}`); return this; },
    order(col, { ascending = true } = {}) { this._order = `${col}.${ascending ? 'asc' : 'desc'}`; return this; },
    limit(n) { this._limit = n; return this; },
    single() { this._single = true; return this; },

    async _headers() {
      const token = await Auth.getToken();
      return {
        'apikey':        SUPABASE_ANON,
        'Authorization': token ? `Bearer ${token}` : `Bearer ${SUPABASE_ANON}`,
        'Content-Type':  'application/json',
        'Prefer':        'return=representation'
      };
    },

    _buildURL() {
      let url = `${SUPABASE_URL}/rest/v1/${this._table}?select=${encodeURIComponent(this._select)}`;
      this._filters.forEach(f => url += `&${f}`);
      if (this._order) url += `&order=${this._order}`;
      if (this._limit) url += `&limit=${this._limit}`;
      return url;
    },

    async _run(method, body) {
      const headers = await this._headers();
      if (method === 'GET' || method === 'DELETE') delete headers['Content-Type'];
      const opts = { method, headers };
      if (body !== undefined) opts.body = JSON.stringify(body);
      try {
        const res = await fetch(this._buildURL(), opts);
        const text = await res.text();
        let data = null;
        try { data = JSON.parse(text); } catch { data = text; }
        if (!res.ok) return { data: null, error: data?.message || data?.msg || data?.error || `HTTP ${res.status}` };
        if (this._single) return { data: Array.isArray(data) ? data[0] : data, error: null };
        return { data: data || [], error: null };
      } catch (e) { return { data: null, error: e.message }; }
    },

    then(resolve, reject) { return this._run('GET').then(resolve, reject); },
    get()              { return this._run('GET'); },

    async insert(row) {
      const headers = await this._headers();
      const url = `${SUPABASE_URL}/rest/v1/${this._table}`;
      try {
        const res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(Array.isArray(row) ? row : [row]) });
        const text = await res.text();
        let data = null; try { data = JSON.parse(text); } catch { data = text; }
        if (!res.ok) return { data: null, error: data?.message || data?.msg || `HTTP ${res.status}` };
        return { data: Array.isArray(data) ? data[0] : data, error: null };
      } catch(e) { return { data: null, error: e.message }; }
    },

    async update(values) {
      const headers = await this._headers();
      let url = `${SUPABASE_URL}/rest/v1/${this._table}?`;
      this._filters.forEach((f,i) => url += (i>0?'&':'') + f);
      try {
        const res = await fetch(url, { method: 'PATCH', headers, body: JSON.stringify(values) });
        const text = await res.text();
        let data = null; try { data = JSON.parse(text); } catch { data = text; }
        if (!res.ok) return { data: null, error: data?.message || `HTTP ${res.status}` };
        return { data: Array.isArray(data)?data[0]:data, error: null };
      } catch(e) { return { data: null, error: e.message }; }
    },

    async delete() {
      const headers = await this._headers();
      delete headers['Content-Type'];
      let url = `${SUPABASE_URL}/rest/v1/${this._table}?`;
      this._filters.forEach((f,i) => url += (i>0?'&':'') + f);
      try {
        const res = await fetch(url, { method: 'DELETE', headers });
        if (!res.ok) return { error: `HTTP ${res.status}` };
        return { error: null };
      } catch(e) { return { error: e.message }; }
    }
  };
}

/* ══════════════════════════════════════
   REALTIME (lightweight polling)
══════════════════════════════════════ */
const Realtime = {
  _listeners: {},
  _intervals: {},

  on(table, callback, intervalMs = 15000) {
    this._listeners[table] = callback;
    if (!this._intervals[table]) {
      this._intervals[table] = setInterval(async () => {
        if (!Auth.isValid()) return;
        const { data } = await db(table).order('created_at', { ascending: false }).limit(50).get();
        if (data) callback(data);
      }, intervalMs);
    }
  },

  off(table) {
    clearInterval(this._intervals[table]);
    delete this._intervals[table];
    delete this._listeners[table];
  },

  stopAll() { Object.keys(this._intervals).forEach(t => this.off(t)); }
};

/* ══════════════════════════════════════
   EXPORT
══════════════════════════════════════ */
window.SB = { Auth, db, Realtime, SUPABASE_URL, SUPABASE_ANON };
