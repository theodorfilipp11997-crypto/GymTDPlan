
// GymTDPlan – Supabase Cloud-Schicht
// Verwendet workout_plans, plan_permissions und workouts.

import {S, put, mine, profile} from './db.js';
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
  const errors = [];

  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url || '')) {
    errors.push('Die Project URL muss so aussehen: https://DEINPROJEKT.supabase.co');
  }

  if (!key) {
    errors.push('Bitte den Publishable Key eintragen.');
  } else if (key.startsWith('sb_secret_')) {
    errors.push('Geheimer Schlüssel erkannt. Verwende nur den Publishable Key.');
  } else if (key.startsWith('sb_publishable_')) {
    // Gültiges Publishable-Key-Format
  } else if (key.split('.').length === 3) {
    const payload = b64j(key.split('.')[1]);

    if (!payload) {
      errors.push('Der Schlüssel ist ungültig.');
    } else if (payload.role === 'service_role') {
      errors.push('Der service_role-Schlüssel darf nicht in die App.');
    } else if (payload.role !== 'anon') {
      errors.push('Unbekannte Schlüsselrolle.');
    }
  } else {
    errors.push('Erwartet wird ein Publishable Key.');
  }

  return errors;
}

export const configured = () => {
  const c = getCfg();
  return validate(c.url, c.key).length === 0;
};

export function saveCfg(url, key) {
  const errors = validate(url.trim(), key.trim());
  if (errors.length) throw new Error(errors[0]);

  S.set('sb_url', url.trim());
  S.set('sb_key', key.trim());
}

export const clearCfg = () => {
  S.set('sb_url', null);
  S.set('sb_key', null);
  S.set('sb_session', null);
};

export const session = () => S.get('sb_session', null);

async function req(path, {
  method = 'GET',
  body,
  token,
  headers = {}
} = {}) {
  const c = getCfg();

  if (!configured()) {
    throw new Error('Cloud ist nicht eingerichtet.');
  }

  const response = await fetch(c.url.replace(/\/$/, '') + path, {
    method,
    headers: {
      apikey: c.key,
      'Content-Type': 'application/json',
      ...(token ? {Authorization: 'Bearer ' + token} : {}),
      ...headers
    },
    body: body === undefined ? undefined : JSON.stringify(body)
  });

  const text = await response.text();
  let result = null;

  try {
    result = text ? JSON.parse(text) : null;
  } catch {
    result = text;
  }

  if (!response.ok) {
    throw new Error(
      (result && (
        result.msg ||
        result.message ||
        result.error_description ||
        result.error
      )) || ('HTTP ' + response.status)
    );
  }

  return result;
}

const store = (result, email) => {
  S.set('sb_session', {
    access: result.access_token,
    refresh: result.refresh_token,
    exp: Date.now() + (result.expires_in || 3600) * 1000,
    uid: result.user?.id,
    email: email || result.user?.email
  });

  return result;
};

export const auth = {
  signUp: (email, password) =>
    req('/auth/v1/signup', {
      method: 'POST',
      body: {email, password}
    }),

  signIn: async (email, password) => {
    const result = await req('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: {email, password}
    });

    return store(result, email);
  },

  async token() {
    const current = session();

    if (!current) {
      throw new Error('Nicht angemeldet.');
    }

    if (current.exp - Date.now() > 60000) {
      return current.access;
    }

    const result = await req('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      body: {refresh_token: current.refresh}
    });

    return store(result, current.email).access_token;
  },

  signOut: () => S.set('sb_session', null)
};

const rest = async (table, {
  method = 'GET',
  q = '',
  body,
  prefer
} = {}) => {
  return req(`/rest/v1/${table}${q ? '?' + q : ''}`, {
    method,
    body,
    token: await auth.token(),
    headers: prefer ? {Prefer: prefer} : {}
  });
};

export const remote = {
  select: (table, q = '') =>
    rest(table, {q}),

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

  if (!configured()) {
    throw new Error('Bitte zuerst die Supabase-Daten eintragen.');
  }

  const response = await fetch(
    c.url.replace(/\/$/, '') + '/auth/v1/health',
    {headers: {apikey: c.key}}
  );

  if (!response.ok) {
    throw new Error('Server antwortet mit ' + response.status);
  }

  return true;
}

// ---------- Synchronisierung ----------

const iso = ms => new Date(ms || Date.now()).toISOString();

const planData = plan => {
  const {
    id,
    owner,
    updated,
    remote_owner_id,
    ...data
  } = plan;

  return data;
};

const rowPlan = (plan, uid) => ({
  id: plan.id,
  owner_id: plan.remote_owner_id || uid,
  title: plan.name || plan.title || '',
  data: planData(plan),
  updated_at: iso(plan.updated)
});

const rowWork = (workout, uid) => ({
  id: workout.id,
  owner_id: uid,
  date: workout.date || null,
  name: workout.name || '',
  duration_sec: Number(workout.dur || 0),
  volume: Number(workout.vol || 0),
  sets: workout.sets || [],
  prs: workout.prs || [],
  updated_at: iso(workout.updated)
});

export async function push() {
  if (level('cloud') !== 'edit') {
    throw new Error('Cloud-Sync ist für dich nicht freigegeben.');
  }

  const current = session();

  if (!current?.uid) {
    throw new Error('Bitte zuerst anmelden.');
  }

  const plans = await mine('plans');
  const workouts = await mine('workouts');

  const permissions = await remote.select(
    'plan_permissions',
    'user_id=eq.' + encodeURIComponent(current.uid)
  ) || [];

  const editableShares = new Set(
    permissions
      .filter(permission => permission.can_edit)
      .map(permission => permission.plan_id)
  );

  let pushedPlans = 0;
  let skippedPlans = 0;

  for (const plan of plans) {
    const ownerId = plan.remote_owner_id || current.uid;
    const row = rowPlan(plan, current.uid);

    if (ownerId === current.uid) {
      await remote.upsert('workout_plans', [row]);
      pushedPlans++;
    } else if (editableShares.has(plan.id)) {
      await remote.update(
        'workout_plans',
        'id=eq.' + encodeURIComponent(plan.id),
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
      workouts.map(workout => rowWork(workout, current.uid))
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

  const current = session();

  if (!current?.uid) {
    throw new Error('Bitte zuerst anmelden.');
  }

  const localPlans = await mine('plans');
  const localWorkouts = await mine('workouts');

  let pulledPlans = 0;
  let pulledWorkouts = 0;

  const remotePlans = await remote.select('workout_plans', '') || [];

  for (const remotePlan of remotePlans) {
    const local = localPlans.find(plan => plan.id === remotePlan.id);
    const timestamp = Date.parse(remotePlan.updated_at) || 0;

    if (!local || (local.updated || 0) < timestamp) {
      const data =
        remotePlan.data && typeof remotePlan.data === 'object'
          ? remotePlan.data
          : {};

      await put('plans', {
        ...data,
        id: remotePlan.id,
        name: remotePlan.title || data.name || '',
        remote_owner_id: remotePlan.owner_id,
        updated: timestamp
      });

      pulledPlans++;
    }
  }

  const remoteWorkouts = await remote.select(
    'workouts',
    'owner_id=eq.' + encodeURIComponent(current.uid)
  ) || [];

  for (const remoteWorkout of remoteWorkouts) {
    const local = localWorkouts.find(
      workout => workout.id === remoteWorkout.id
    );

    const timestamp = Date.parse(remoteWorkout.updated_at) || 0;

    if (!local || (local.updated || 0) < timestamp) {
      await put('workouts', {
        id: remoteWorkout.id,
        date: remoteWorkout.date,
        name: remoteWorkout.name,
        dur: remoteWorkout.duration_sec,
        vol: Number(remoteWorkout.volume),
        sets: remoteWorkout.sets || [],
        prs: remoteWorkout.prs || [],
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
