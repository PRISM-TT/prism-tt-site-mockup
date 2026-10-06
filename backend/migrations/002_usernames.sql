-- Public usernames are separate from the private imported participant name.
-- Existing accounts remain unset; never derive a public handle from real names.
set local lock_timeout = '5s';
alter table triad.users add column username text;
alter table triad.users add constraint username_format
  check (username is null or username ~ '^[a-z0-9_]{3,24}$');
alter table triad.users add constraint users_username_unique unique (username);

create function triad.prevent_username_change() returns trigger
language plpgsql set search_path = '' as $$
begin
  if OLD.username is not null and NEW.username is distinct from OLD.username then
    raise exception 'Usernames may only be set once' using errcode = '23514';
  end if;
  return NEW;
end $$;
create trigger username_once before update of username on triad.users
for each row execute function triad.prevent_username_change();
revoke execute on function triad.prevent_username_change() from public;
grant execute on function triad.prevent_username_change() to triad_runtime;
