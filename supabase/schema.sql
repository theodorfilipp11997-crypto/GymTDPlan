-- =====================================================================
-- GymTDPlan – Supabase-Schema (Phase 4b)
-- WICHTIG: Noch NICHT gegen einen echten Server ausgeführt oder getestet.
-- Ausführen: Supabase Dashboard -> SQL Editor -> New query -> alles einfügen -> Run.
-- Das Schema ist wiederholbar (create if not exists / drop policy if exists).
-- =====================================================================

-- ---------- Tabellen ----------
create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('admin','user')),
  blocked boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (           -- OPTIONAL: wird nie automatisch angelegt
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text, bio text, goal text, favorite_sport text, avatar_url text,
  visibility text not null default 'private' check (visibility in ('private','duo')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.feature_flags (
  key text primary key,
  enabled boolean not null default true,
  mode text not null default 'all' check (mode in ('all','admin','selected')),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create table if not exists public.user_permissions (
  user_id uuid not null references auth.users(id) on delete cascade,
  feature_key text not null references public.feature_flags(key) on delete cascade,
  level text not null check (level in ('off','view','edit')),
  primary key (user_id, feature_key)
);

create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.training_plans (
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  day text,
  items jsonb not null default '[]'::jsonb,
  shared boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.plan_shares (
  plan_id uuid not null references public.training_plans(id) on delete cascade,
  shared_with uuid not null references auth.users(id) on delete cascade,
  can_edit boolean not null default false,
  primary key (plan_id, shared_with)
);

create table if not exists public.workouts (            -- Fortschritt: Trainings
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  date date not null,
  name text not null default '',
  duration_sec integer not null default 0,
  volume numeric not null default 0,
  sets jsonb not null default '[]'::jsonb,
  prs jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.progress_entries (    -- Fortschritt: Schlaf, Check-ins, Maße, Läufe …
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('sleep','checkin','measure','run','meal','note')),
  entry_date date not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists training_plans_owner on public.training_plans(owner_id);
create index if not exists workouts_owner_date on public.workouts(owner_id, date);
create index if not exists progress_owner_kind on public.progress_entries(owner_id, kind, entry_date);

-- ---------- Hilfsfunktionen (SECURITY DEFINER: umgehen RLS gezielt, vermeiden Endlosschleifen) ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin' and not blocked)
$$;

create or replace function public.is_blocked() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select blocked from public.user_roles where user_id = auth.uid()), false)
$$;

-- Ergebnis: 'off' | 'view' | 'edit'  (gleiche Regeln wie in der App, js/flags.js)
create or replace function public.feature_level(k text) returns text
language sql stable security definer set search_path = public as $$
  select case
    when not coalesce(ff.enabled, true) then 'off'
    when public.is_blocked() then 'off'
    when public.is_admin() then 'edit'
    when coalesce(ff.mode, 'all') = 'admin' then 'off'
    else coalesce(up.level, case coalesce(ff.mode, 'all') when 'all' then 'edit' else 'off' end)
  end
  from (select 1) d
  left join public.feature_flags ff on ff.key = k
  left join public.user_permissions up on up.user_id = auth.uid() and up.feature_key = k
$$;

create or replace function public.is_plan_owner(pid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.training_plans where id = pid and owner_id = auth.uid())
$$;

create or replace function public.plan_shared_with_me(pid uuid, need_edit boolean) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.plan_shares where plan_id = pid and shared_with = auth.uid() and (not need_edit or can_edit))
$$;

-- Neue Konten bekommen automatisch die Rolle 'user' (NIEMALS 'admin').
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.user_roles (user_id, role) values (new.id, 'user') on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists t_profiles_touch on public.profiles;
create trigger t_profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

-- ---------- Row Level Security ----------
alter table public.user_roles       enable row level security;
alter table public.profiles         enable row level security;
alter table public.feature_flags    enable row level security;
alter table public.user_permissions enable row level security;
alter table public.app_settings     enable row level security;
alter table public.training_plans   enable row level security;
alter table public.plan_shares      enable row level security;
alter table public.workouts         enable row level security;
alter table public.progress_entries enable row level security;

-- Anonyme Besucher dürfen nichts. Angemeldete Konten nur das, was die Regeln unten erlauben.
revoke all on all tables in schema public from anon;

-- user_roles: lesen = eigene Zeile oder Admin. Schreiben NUR Admin (kein Benutzer kann sich zum Admin machen).
drop policy if exists roles_select on public.user_roles;
create policy roles_select on public.user_roles for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists roles_write on public.user_roles;
create policy roles_write on public.user_roles for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- feature_flags / app_settings: alle Angemeldeten lesen, nur Admin schreibt.
drop policy if exists flags_select on public.feature_flags;
create policy flags_select on public.feature_flags for select to authenticated using (true);
drop policy if exists flags_write on public.feature_flags;
create policy flags_write on public.feature_flags for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists settings_select on public.app_settings;
create policy settings_select on public.app_settings for select to authenticated using (true);
drop policy if exists settings_write on public.app_settings;
create policy settings_write on public.app_settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- user_permissions: eigene Rechte lesen, ändern nur Admin.
drop policy if exists perms_select on public.user_permissions;
create policy perms_select on public.user_permissions for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists perms_write on public.user_permissions;
create policy perms_write on public.user_permissions for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- profiles (optional): eigenes Profil anlegen/ändern/löschen nur, wenn die Funktion 'profile' für dich auf 'edit' steht.
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated using (
  id = auth.uid() or public.is_admin()
  or (visibility = 'duo' and public.feature_level('profile') <> 'off'));
drop policy if exists profiles_insert on public.profiles;
create policy profiles_insert on public.profiles for insert to authenticated with check (id = auth.uid() and public.feature_level('profile') = 'edit');
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using ((id = auth.uid() and public.feature_level('profile') = 'edit') or public.is_admin())
  with check ((id = auth.uid() and public.feature_level('profile') = 'edit') or public.is_admin());
drop policy if exists profiles_delete on public.profiles;
create policy profiles_delete on public.profiles for delete to authenticated using (id = auth.uid() or public.is_admin());

-- training_plans: eigene Pläne + mit mir geteilte. Schreiben nur mit Cloud-Recht 'edit'.
drop policy if exists plans_select on public.training_plans;
create policy plans_select on public.training_plans for select to authenticated using (
  public.feature_level('cloud') <> 'off' and (owner_id = auth.uid() or public.plan_shared_with_me(id, false)));
drop policy if exists plans_insert on public.training_plans;
create policy plans_insert on public.training_plans for insert to authenticated with check (owner_id = auth.uid() and public.feature_level('cloud') = 'edit');
drop policy if exists plans_update on public.training_plans;
create policy plans_update on public.training_plans for update to authenticated
  using (public.feature_level('cloud') = 'edit' and (owner_id = auth.uid() or public.plan_shared_with_me(id, true)))
  with check (public.feature_level('cloud') = 'edit' and (owner_id = auth.uid() or public.plan_shared_with_me(id, true)));
drop policy if exists plans_delete on public.training_plans;
create policy plans_delete on public.training_plans for delete to authenticated using (owner_id = auth.uid() and public.feature_level('cloud') = 'edit');

drop policy if exists shares_select on public.plan_shares;
create policy shares_select on public.plan_shares for select to authenticated using (shared_with = auth.uid() or public.is_plan_owner(plan_id));
drop policy if exists shares_write on public.plan_shares;
create policy shares_write on public.plan_shares for all to authenticated using (public.is_plan_owner(plan_id) and public.feature_level('cloud') = 'edit') with check (public.is_plan_owner(plan_id) and public.feature_level('cloud') = 'edit');

-- workouts / progress_entries: streng privat (auch Admins sehen sie NICHT).
drop policy if exists workouts_select on public.workouts;
drop policy if exists workouts_write on public.workouts;
create policy workouts_select on public.workouts for select to authenticated using (owner_id = auth.uid() and public.feature_level('cloud') <> 'off');
create policy workouts_write on public.workouts for all to authenticated using (owner_id = auth.uid() and public.feature_level('cloud') = 'edit') with check (owner_id = auth.uid() and public.feature_level('cloud') = 'edit');
drop policy if exists progress_select on public.progress_entries;
drop policy if exists progress_write on public.progress_entries;
create policy progress_select on public.progress_entries for select to authenticated using (owner_id = auth.uid() and public.feature_level('cloud') <> 'off');
create policy progress_write on public.progress_entries for all to authenticated using (owner_id = auth.uid() and public.feature_level('cloud') = 'edit') with check (owner_id = auth.uid() and public.feature_level('cloud') = 'edit');

-- ---------- Startdaten: Funktionen ----------
insert into public.feature_flags (key) values
  ('gym'),
  ('gym.live'),
  ('gym.lib'),
  ('gym.prog'),
  ('gym.tools'),
  ('food'),
  ('food.scan'),
  ('food.rec'),
  ('food.cook'),
  ('food.plan'),
  ('food.shop'),
  ('run'),
  ('body'),
  ('body.photos'),
  ('body.sleep'),
  ('ai'),
  ('ai.voice'),
  ('duo'),
  ('universe'),
  ('profile'),
  ('cloud')
on conflict (key) do nothing;

-- ---------- Echtzeit (optional, für spätere Sync-Phase) ----------
-- alter publication supabase_realtime add table public.training_plans, public.plan_shares, public.feature_flags;

-- ---------- NACH dem Anlegen eurer Konten: dich zum Administrator machen ----------
-- 1) Authentication -> Users: deine User UID kopieren.
-- 2) Diese Zeile mit deiner UID ausführen (im SQL Editor, läuft mit Vollrechten):
-- update public.user_roles set role = 'admin' where user_id = 'DEINE-USER-UID';
