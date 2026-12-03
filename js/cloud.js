// GymTDPlan – Supabase Cloud-Schicht
// Verwendet die vorhandenen Tabellen workout_plans, plan_permissions und workouts.
import {S, all, put, mine, profile} from './db.js';
import {SUPABASE_URL, SUPABASE_KEY} from './config.js';
import {level} from './flags.js';

export const getCfg = () => ({
  url: (S.get('sb_url', '') || SUPABASE_URL || '').trim(),
  key: (S.get('sb_key', '') || SUPABASE_KEY || '').trim()
});

const b64j = s => {
  try {
    return JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/')));
  } catch {
    return null;
  }
};

export function validate(url, key) {
  const e = [];
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url || '')) {
    e.push('Die Project URL muss so aussehen: https://DEINPROJEKT.supabase.co');
  }
  if (!key) {
    e.push('Bitte den Publishable Key eintragen.');
  } else if (/^sb_secret_/.test(key)) {
    e.push('Das ist ein geheimer Schlüssel. Verwende nur den Publishable Key.');
  } else if (/^sb_publishable_/.test(key)) {
    // Erlaubter Publishable Key
  } else if (key.split('.').length === 3) {
    const p = b64j(key.split('.')[1]);
    if (!p) e.push('Der Schlüssel ist kein gültiger Schlüssel.');
    else if (p.role === 'service_role') e.push('Der service_role-Schlüssel darf nicht in die App.');
    else if (p.role !== 'anon') e.push('Unbekannte Schlüsselrolle.');
  } else {
    e.push('Erwartet wird ein Publishable Key.');
  }
  return e;
}

export const configured = () => {
  const c = getCfg();
  return validate(c.url, c.key).length === 0;
};

export function saveCfg(url, key) {
  const e = validate(url.trim(), key.trim());
  if (e.length) throw new Error(e[0]);
  S.set('sb_url', url.trim());
  S.set('sb_key', key.trim());
}

export const clearCfg = () => {
  S.set('sb_url', null);
  S.set('sb_key', null);
  S.set('sb_session', null);
};

export const session = () => S.get('sb_session', null);

async function req(path, {method = 'GET', body, token, headers = {}} = {}) {
  const c = getCfg();
  if (!configured()) throw new Error('Cloud ist nicht eingerichtet.');

  const r = await fetch(c.url.replace(/\/$/, '') + path, {
    method,
    headers: {
      apikey: c.key,
      'Content-Type': 'application/json',
      ...(token ? {Authorization: 'Bearer ' + token} : {}),
      ...headers
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  const t = await r.text();
  let j = null;
  try {
    j = t ? JSON.parse(t) : null;
  } catch {
    j = t;
  }

  if (!r.ok) {
    throw Object.assign(
      new Error((j && (j.msg || j.message || j.error_description || j.error)) || ('HTTP ' + r.status)),
      {status: r.status}
    );
  }
  return j;
}

const store = (j, email) => {
  S.set('sb_session', {
    access: j.access_token,
    refresh: j.refresh_token,
    exp: Date.now() + (j.expires_in || 3600) * 1000,
    uid: j.user?.id,
    email: email || j.user?.email
  });
  return j;
};

export const auth = {
  signUp: (email, password) =>
    req('/auth/v1/signup', {method: 'POST', body: {email, password}}),

  signIn: async (email, password) =>
    store(
      await req('/auth/v1/token?grant_type=password', {
        method: 'POST,
        body: {email, password}
      }),
      email
    ),

  async token() {
    const s = session();
    if (!s) throw new Error('Nicht angemeldet.');
    if (s.exp - Date.now() > 60000) return s.access;

    const j = store(
      await req('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        body: {refresh_token: s.refresh}
      }),
      s.email
    );
    return j.access_token;
  },

  signOut: () => S.set('sb_session', null)
};

const rest = async (table, {method = 'GET', q = '', body, prefer} = {}) =>
  req(`/rest/v1/${table}${q ? '?' + q : ''}`, {
    method,
    body,
    token: await auth.token(),
    headers: prefer ? {Prefer: prefer} : {}
  });

export const remote = {
  select: (table, q) => rest(table, {q}),

  upsert: (table, rows) =>
    rest(table, {
      method: 'POST',
      body: rows,
      q: 'on_conflict=id',
      prefer: 'resolution=merge-duplicates,return=minimal'
    }),

  update: (table, q, values) =>
    rest(table, {
      method: 'PATCH',
      q,
      body: values,
      prefer: 'return=minimal'
    })
};

export async function test() {
  const c = getCfg();
  const r = await fetch(c.url.replace(/\/$/, '') + '/auth/v1/health', {
    headers: {apikey: c.key}
  });
  if (!r.ok) throw new Error('Server antwortet mit ' + r.status);
  return true;
}

// ---------- Synchronisierung ----------

const iso = ms => new Date(ms || Date.now()).toISOString();

const planData = p => {
  const {id, owner, updated, remote_owner_id, ...data} = p;
  return data;
};

const rowPlan = (p, uid) => ({
  id: p.id,
  owner_id: p.remote_owner_id || uid,
  title: p.name || p.title || '',
  data: planData(p),
  updated_at: iso(p.updated)
});

const rowWork = (w, uid) => ({
  id: w.id,
  owner_id: uid,
  date: w.date || null,
  name: w.name || '',
  duration_sec: Number(w.dur || 0),
  volume: Number(w.vol || 0),
  sets: w.sets || [],
  prs: w.prs || [],
  updated_at: iso(w.updated)
});

export async function push() {
  if (level('cloud') !== 'edit') {
    throw new Error('Cloud-Sync ist für dich nicht freigegeben.');
  }

  const s = session();
  if (!s?.uid) throw new Error('Bitte zuerst anmelden.');

  const plans = await mine('plans');
  const workouts = await mine('workouts');

  // Eigene Pläne und Freigaben mit Bearbeitungsrecht ermitteln.
  const permissions = await remote.select(
    'plan_permissions',
    'user_id=eq.' + encodeURIComponent(s.uid)
  ) || [];

  const editableShares = new Set(
    permissions.filter(p => p.can_edit).map(p => p.plan_id)
  );

  let pushedPlans = 0;
  let skippedPlans = 0;

  for (const p of plans) {
    const ownerId = p.remote_owner_id || s.uid;
    const row = rowPlan(p, s.uid);

    if (ownerId === s.uid) {
      await remote.upsert('workout_plans', [row]);
      pushedPlans++;
    } else if (editableShares.has(p.id)) {
      // Bei freigegebenen Plänen nur aktualisieren, niemals den Besitzer ändern.
      await remote.update(
        'workout_plans',
        'id=eq.' + encodeURIComponent(p.id),
        {
          title: row.title,
          data: row.data,
          updated_at: row.updated_at
        }
      );
      pushedPlans++;
    } else {
      skippedPlans++;
    }
  }

  if (workouts.length) {
    await remote.upsert(
      'workouts',
      workouts.map(w => rowWork(w, s.uid))
    );
  }

  return {
    plans: pushedPlans,
    skippedPlans,
    workouts: workouts.length
  };
}

export async function pull() {
  if (level('cloud') === 'off') {
    throw new Error('Cloud-Sync ist für dich nicht freigegeben.');
  }

  const s = session();
  if (!s?.uid) throw new Error('Bitte zuerst anmelden.');

  const localPlans = await mine('plans');
  const localWorkouts = await mine('workouts');

  let pulledPlans = 0;
  let pulledWorkouts = 0;

  // RLS liefert eigene und für diesen Benutzer freigegebene Pläne.
  const remotePlans = await remote.select('workout_plans', '') || [];

  for (const r of remotePlans) {
    const local = localPlans.find(p => p.id === r.id);
    const timestamp = Date.parse(r.updated_at) || 0;

    if (!local || (local.updated || 0) < timestamp) {
      const data = r.data && typeof r.data === 'object' ? r.data : {};

      await put('plans', {
        ...data,
        id: r.id,
        name: r.title || data.name || '',
        remote_owner_id: r.owner_id,
        updated: timestamp
      });

      pulledPlans++;
    }
  }

  // Die RLS-Regel der workouts-Tabelle liefert nur eigene Trainings.
  const remoteWorkouts = await remote.select(
    'workouts',
    'owner_id=eq.' + encodeURIComponent(s.uid)
  ) || [];

  for (const r of remoteWorkouts) {
    const local = localWorkouts.find(w => w.id === r.id);
    const timestamp = Date.parse(r.updated_at) || 0;

    if (!local || (local.updated || 0) < timestamp) {
      await put('workouts', {
        id: r.id,
        date: r.date,
        name: r.name,
        dur: r.duration_sec,
        vol: Number(r.volume),
        sets: r.sets || [],
        prs: r.prs || [],
        updated: timestamp
      });

      pulledWorkouts++;
    }
  }

  return {
    plans: pulledPlans,
    workouts: pulledWorkouts
  };
}