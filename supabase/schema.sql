-- Wedding RSVP database. Paste this whole file into Supabase > SQL Editor > Run.
-- Safe to run again: it never deletes your guests or replies.

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create or replace function public.name_key(t text) returns text language sql immutable as $$
  select trim(regexp_replace(regexp_replace(
    translate(lower(t), 'áàäâãéèëêíìïîóòöôõúùüûñç', 'aaaaaeeeeiiiiooooouuuunc'),
    '[^a-z0-9 ]', ' ', 'g'), '\s+', ' ', 'g'))
$$;

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 120),
  name_key text generated always as (public.name_key(name)) stored unique,
  seats int not null default 1 check (seats between 1 and 20),
  code text check (code is null or code ~ '^[A-Z0-9]{4,12}$'),
  note text,                         -- private, only admins see it
  created_at timestamptz not null default now()
);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_id uuid not null unique references public.guests(id) on delete cascade,  -- one reply per invitation
  attending boolean not null,
  total int not null check (total between 0 and 20),
  contact text not null,
  message text check (char_length(message) <= 500),
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id boolean primary key default true check (id),
  rsvp_deadline timestamptz not null
);
insert into public.settings (rsvp_deadline) values ('2027-05-12T23:59:59+08:00') on conflict do nothing;

create table if not exists public.rsvp_attempts (ip text not null, at timestamptz not null default now());
create index if not exists rsvp_attempts_ip_at on public.rsvp_attempts (ip, at);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid())
$$;

-- Lock every table. Visitors get NO direct access; only signed-in admins do.
alter table public.admins enable row level security;
alter table public.guests enable row level security;
alter table public.rsvps enable row level security;
alter table public.settings enable row level security;
alter table public.rsvp_attempts enable row level security;

drop policy if exists admin_guests on public.guests;
create policy admin_guests on public.guests for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_rsvps on public.rsvps;
create policy admin_rsvps on public.rsvps for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists admin_settings on public.settings;
create policy admin_settings on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

revoke all on public.admins, public.guests, public.rsvps, public.settings, public.rsvp_attempts from anon;
revoke all on public.admins, public.rsvp_attempts from authenticated;
grant select, insert, update, delete on public.guests, public.rsvps, public.settings to authenticated;

-- Seats can't be lowered below what a guest has already confirmed.
create or replace function public.check_seats() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from rsvps where guest_id = new.id and total > new.seats) then
    raise exception 'This guest already confirmed more seats than that. Reset their reply first.';
  end if;
  return new;
end $$;
drop trigger if exists guests_check_seats on public.guests;
create trigger guests_check_seats before update of seats on public.guests for each row execute function public.check_seats();

-- Internal: finds the guest, slowing down anyone who guesses names or codes.
create or replace function public.match_guest(p_name text, p_code text, out guest public.guests, out status text)
language plpgsql security definer set search_path = public as $$
declare
  h json := nullif(current_setting('request.headers', true), '')::json;
  client text := coalesce(h ->> 'cf-connecting-ip', split_part(h ->> 'x-forwarded-for', ',', 1), 'unknown');
begin
  delete from rsvp_attempts where at < now() - interval '10 minutes';
  if (select count(*) from rsvp_attempts where ip = client) >= 15 then
    status := 'rate_limited'; return;
  end if;
  select * into guest from guests g where g.name_key = public.name_key(coalesce(p_name, ''));
  if guest.id is null then
    status := 'not_found';
  elsif guest.code is not null and coalesce(trim(p_code), '') = '' then
    status := 'code_required';
  elsif guest.code is not null and guest.code <> upper(trim(p_code)) then
    status := 'not_found';
  else
    status := 'ok';
  end if;
  if status <> 'ok' then insert into rsvp_attempts (ip) values (client); end if;
end $$;

create or replace function public.find_invitation(p_name text, p_code text default '')
returns json language plpgsql security definer set search_path = public as $$
declare m record; r public.rsvps;
begin
  select * into m from match_guest(p_name, p_code);
  if m.status <> 'ok' then return json_build_object('status', m.status); end if;
  select * into r from rsvps where guest_id = (m.guest).id;
  if r.id is null and now() > (select rsvp_deadline from settings) then
    return json_build_object('status', 'closed');
  end if;
  -- deliberately returns no contact number or message
  return json_build_object('status', 'ok', 'name', (m.guest).name, 'seats', (m.guest).seats,
                           'attending', r.attending, 'total', r.total);
end $$;

create or replace function public.submit_rsvp(p_name text, p_code text, p_attending boolean, p_total int, p_contact text, p_message text default '')
returns json language plpgsql security definer set search_path = public as $$
declare m record; v_seats int; v_total int;
begin
  select * into m from match_guest(p_name, p_code);
  if m.status <> 'ok' then return json_build_object('status', m.status); end if;
  if now() > (select rsvp_deadline from settings) then return json_build_object('status', 'closed'); end if;
  -- lock the guest row so an admin can't change the seat count mid-submit
  select seats into v_seats from guests where id = (m.guest).id for update;
  if p_attending is null or (p_attending and (p_total is null or p_total < 1 or p_total > v_seats)) then
    return json_build_object('status', 'invalid_total');
  end if;
  v_total := case when p_attending then p_total else 0 end;
  if coalesce(trim(p_contact), '') !~ '^\+?[0-9 ()-]{7,20}$' or length(regexp_replace(p_contact, '\D', '', 'g')) < 7 then
    return json_build_object('status', 'invalid_contact');
  end if;
  if char_length(coalesce(p_message, '')) > 500 then return json_build_object('status', 'invalid_message'); end if;
  insert into rsvps (guest_id, attending, total, contact, message)
  values ((m.guest).id, p_attending, v_total, trim(p_contact), nullif(trim(p_message), ''))
  on conflict (guest_id) do nothing;
  if not found then return json_build_object('status', 'duplicate'); end if;
  return json_build_object('status', 'ok');
end $$;

create or replace function public.get_rsvp_deadline() returns timestamptz
language sql stable security definer set search_path = public as $$ select rsvp_deadline from settings $$;

revoke execute on function public.match_guest(text, text), public.check_seats() from public, anon, authenticated;
revoke execute on function public.find_invitation(text, text), public.submit_rsvp(text, text, boolean, int, text, text),
  public.get_rsvp_deadline(), public.is_admin() from public;
grant execute on function public.find_invitation(text, text), public.submit_rsvp(text, text, boolean, int, text, text),
  public.get_rsvp_deadline() to anon, authenticated;
grant execute on function public.is_admin() to authenticated;

-- AFTER creating your login in Authentication > Users, run this with your email:
--   insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
