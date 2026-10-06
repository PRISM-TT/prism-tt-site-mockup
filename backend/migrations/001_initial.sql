-- Dedicated application schema only; never alter Supabase auth/storage/public schemas.
create schema if not exists triad;
revoke all on schema triad from public;
create table triad.users (
  id uuid primary key default gen_random_uuid(),
  registration_number text not null unique check (length(registration_number) between 1 and 100),
  name text not null check (length(name) between 1 and 200),
  email text not null check (length(email) <= 320),
  password_hash text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now()
);
create table triad.teams (
  id text primary key check (length(id) between 1 and 100),
  name text check (name = btrim(name) and length(name) between 2 and 60),
  created_at timestamptz not null default now()
);
create table triad.team_members (
  user_id uuid primary key references triad.users(id),
  team_id text not null references triad.teams(id),
  slot smallint not null check (slot between 1 and 5),
  is_leader boolean not null,
  unique(team_id, slot)
);
create unique index one_leader_per_team on triad.team_members(team_id) where is_leader;
create table triad.otp_challenges (
  id uuid primary key,
  user_id uuid references triad.users(id),
  account_key text not null,
  purpose text not null check (purpose in ('activation','reset')),
  code_hash text not null,
  attempts smallint not null default 0 check (attempts between 0 and 5),
  expires_at timestamptz not null,
  resend_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);
create index challenge_account on triad.otp_challenges(account_key, purpose, created_at desc);
create index challenge_user on triad.otp_challenges(user_id);
create table triad.password_grants (
  token_hash text primary key,
  user_id uuid not null references triad.users(id),
  purpose text not null check (purpose in ('activation','reset')),
  expires_at timestamptz not null,
  consumed_at timestamptz
);
create index grant_user on triad.password_grants(user_id);
create table triad.sessions (
  token_hash text primary key,
  user_id uuid not null references triad.users(id),
  expires_at timestamptz not null
);
create index sessions_by_user on triad.sessions(user_id);
create index session_expiry on triad.sessions(expires_at);

-- Serialize membership writes against the affected parent rows, in stable order.
create function triad.lock_roster() returns trigger language plpgsql set search_path = '' as $$
begin
  perform 1 from triad.teams where id in (
    case when TG_OP <> 'INSERT' then OLD.team_id end,
    case when TG_OP <> 'DELETE' then NEW.team_id end
  ) order by id for update;
  if TG_OP = 'DELETE' then return OLD; end if;
  return NEW;
end $$;
create trigger roster_lock before insert or update or delete on triad.team_members
for each row execute function triad.lock_roster();

-- Distinct functions avoid referencing record fields absent on one of the tables.
create function triad.check_new_team() returns trigger language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from triad.teams where id = NEW.id) and not exists (
    select 1 from triad.team_members where team_id = NEW.id and is_leader
  ) then raise exception 'Team must have a leader' using errcode = '23514'; end if;
  return null;
end $$;
-- check_roster runs only on membership records.
create function triad.check_roster() returns trigger language plpgsql set search_path = '' as $$
declare tid text; n integer; leaders integer;
begin
  for tid in select id from triad.teams where id in (
    case when TG_OP <> 'DELETE' then NEW.team_id end,
    case when TG_OP <> 'INSERT' then OLD.team_id end
  ) loop
    select count(*), count(*) filter (where is_leader) into n, leaders from triad.team_members where team_id = tid;
    if n < 1 or n > 5 or leaders <> 1 then
      raise exception 'Team must have 1–5 members and exactly one leader' using errcode = '23514';
    end if;
  end loop;
  return null;
end $$;
create constraint trigger roster_valid after insert or update or delete on triad.team_members
  deferrable initially deferred for each row execute function triad.check_roster();
create constraint trigger team_valid after insert on triad.teams
  deferrable initially deferred for each row execute function triad.check_new_team();
create function triad.prevent_rename() returns trigger language plpgsql set search_path = '' as $$
begin
  if OLD.name is not null and NEW.name is distinct from OLD.name then
    raise exception 'Team names may only be set once' using errcode = '23514';
  end if;
  return NEW;
end $$;
create trigger name_once before update of name on triad.teams for each row execute function triad.prevent_rename();

-- An unexposed schema and a separate runtime role; Express performs authorization.
-- The database administrator grants this role to the runtime login separately.
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'triad_runtime') then
    create role triad_runtime nologin nosuperuser nocreatedb nocreaterole nobypassrls;
  elsif exists (select 1 from pg_roles where rolname = 'triad_runtime'
    and (rolsuper or rolbypassrls or rolcreaterole or rolcreatedb or rolcanlogin)) then
    raise exception 'Existing triad_runtime role has unsafe privileges';
  end if;
end $$;
grant usage on schema triad to triad_runtime;
grant select, insert, update, delete on all tables in schema triad to triad_runtime;
revoke all on all tables in schema triad from public;
revoke execute on all functions in schema triad from public;
grant execute on all functions in schema triad to triad_runtime;
alter table triad.users enable row level security;
alter table triad.teams enable row level security;
alter table triad.team_members enable row level security;
alter table triad.otp_challenges enable row level security;
alter table triad.password_grants enable row level security;
alter table triad.sessions enable row level security;
create policy express_access on triad.users to triad_runtime using (true) with check (true);
create policy express_access on triad.teams to triad_runtime using (true) with check (true);
create policy express_access on triad.team_members to triad_runtime using (true) with check (true);
create policy express_access on triad.otp_challenges to triad_runtime using (true) with check (true);
create policy express_access on triad.password_grants to triad_runtime using (true) with check (true);
create policy express_access on triad.sessions to triad_runtime using (true) with check (true);
