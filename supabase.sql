create table records (id uuid primary key, user_id uuid not null references auth.users on delete cascade,
  type text not null, data jsonb not null, deleted boolean not null default false, updated_at timestamptz not null);
create table logs (id uuid primary key, user_id uuid not null references auth.users on delete cascade,
  detail text not null, at timestamptz not null);
alter table records enable row level security; alter table logs enable row level security;
create policy own on records for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy read_own on logs for select using (auth.uid()=user_id);
create policy add_own on logs for insert with check (auth.uid()=user_id);
create function keep_newest() returns trigger language plpgsql as $$
begin if new.updated_at < old.updated_at then return null; end if; return new; end $$;
create trigger newest before update on records for each row execute function keep_newest();
create function delete_me() returns void language sql security definer set search_path='' as
$$ delete from auth.users where id = auth.uid() $$;
revoke execute on function delete_me() from public, anon; grant execute on function delete_me() to authenticated;
create table push_subs (endpoint text primary key, user_id uuid not null references auth.users on delete cascade, sub jsonb not null);
alter table push_subs enable row level security;
create policy own on push_subs for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
-- server-side rejection of HTML and script links, in case someone bypasses the app
alter table records add constraint no_markup check (data::text !~* '<\s*[a-z!/?]|javascript\s*:');
