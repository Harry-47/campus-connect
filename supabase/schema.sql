-- =====================================================================
-- Campus Connect — database schema
-- Run once in Supabase Dashboard → SQL Editor → New query → Run.
-- Order: tables → helper functions → triggers → RPCs → RLS → storage → realtime
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 1. TABLES
-- ---------------------------------------------------------------------

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '',
  username    text not null unique,
  avatar_url  text,
  role        text not null default 'student' check (role in ('student', 'admin')),
  admin_title text check (admin_title in ('HOD', 'Head CR', 'Head GR')),
  semester    text,
  created_at  timestamptz not null default now()
);

create table public.clubs (
  id           uuid primary key default gen_random_uuid(),
  name         text not null unique,
  slug         text not null unique,
  description  text not null default '',
  icon         text not null default '💬',
  member_count int  not null default 0,
  created_by   uuid references public.profiles (id) on delete set null,
  created_at   timestamptz not null default now()
);

create table public.club_members (
  club_id   uuid not null references public.clubs (id) on delete cascade,
  user_id   uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (club_id, user_id)
);

create table public.club_moderators (
  club_id     uuid not null references public.clubs (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  assigned_by uuid references public.profiles (id) on delete set null,
  assigned_at timestamptz not null default now(),
  primary key (club_id, user_id)
);

create table public.club_requests (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  description  text not null default '',
  reason       text not null default '',
  icon         text not null default '💬',
  requested_by uuid not null references public.profiles (id) on delete cascade,
  status       text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_by  uuid references public.profiles (id) on delete set null,
  review_note  text,
  club_id      uuid references public.clubs (id) on delete set null,
  created_at   timestamptz not null default now(),
  reviewed_at  timestamptz
);

create table public.posts (
  id              uuid primary key default gen_random_uuid(),
  club_id         uuid not null references public.clubs (id) on delete cascade,
  author_id       uuid not null references public.profiles (id) on delete cascade,
  title           text not null check (char_length(title) between 3 and 200),
  body            text not null default '',
  link_url        text,
  attachment_url  text,
  attachment_name text,
  is_pinned       boolean not null default false,
  score           int not null default 0,
  comment_count   int not null default 0,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index posts_club_idx on public.posts (club_id, is_pinned desc, created_at desc);

create table public.comments (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts (id) on delete cascade,
  author_id  uuid not null references public.profiles (id) on delete cascade,
  parent_id  uuid references public.comments (id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);
create index comments_post_idx on public.comments (post_id, created_at);

create table public.votes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  value   smallint not null check (value in (-1, 1)),
  primary key (post_id, user_id)
);

create table public.bookmarks (
  post_id    uuid not null references public.posts (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table public.announcements (
  id              uuid primary key default gen_random_uuid(),
  title           text not null,
  body            text not null default '',
  link_url        text,
  attachment_url  text,
  attachment_name text,
  is_pinned       boolean not null default false,
  author_id       uuid references public.profiles (id) on delete set null,
  published_at    timestamptz not null default now()
);

create table public.events (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  description text not null default '',
  venue       text not null,
  starts_at   timestamptz not null,
  ends_at     timestamptz,
  status      text not null default 'scheduled' check (status in ('scheduled', 'cancelled')),
  created_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2. HELPER FUNCTIONS (used by RLS policies)
--    SECURITY DEFINER = runs with owner rights, so the policy check itself
--    is not blocked by RLS on the tables it reads.
-- ---------------------------------------------------------------------

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_member(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from club_members where club_id = cid and user_id = auth.uid());
$$;

-- Moderator of this club OR platform admin.
create or replace function public.is_club_mod(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_admin()
      or exists (select 1 from club_moderators where club_id = cid and user_id = auth.uid());
$$;

-- ---------------------------------------------------------------------
-- 3. TRIGGERS
-- ---------------------------------------------------------------------

-- 3a. On sign-up: enforce university email domain + create profile.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(split_part(new.email, '@', 2)) <> 'uos.edu.pk' then
    raise exception 'Only @uos.edu.pk email addresses can register';
  end if;

  insert into public.profiles (id, full_name, username, semester)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(nullif(new.raw_user_meta_data ->> 'username', ''),
             split_part(new.email, '@', 1) || '_' || substr(new.id::text, 1, 4)),
    new.raw_user_meta_data ->> 'semester'
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3b. Users cannot promote themselves. (SQL editor has auth.uid() = null, so seeding still works.)
create or replace function public.protect_profile_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin()
     and (new.role is distinct from old.role or new.admin_title is distinct from old.admin_title) then
    raise exception 'You cannot change your own role';
  end if;
  return new;
end $$;

create trigger profiles_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- 3c. Authors may edit their post, but not its score / comment_count / pin.
--     Internal functions set app.internal = 'on' to bypass this guard.
create or replace function public.protect_post_columns()
returns trigger language plpgsql as $$
begin
  if coalesce(current_setting('app.internal', true), '') <> 'on' then
    new.score         := old.score;
    new.comment_count := old.comment_count;
    new.is_pinned     := old.is_pinned;
    new.club_id       := old.club_id;
    new.author_id     := old.author_id;
  end if;
  new.updated_at := now();
  return new;
end $$;

create trigger posts_protect_columns
  before update on public.posts
  for each row execute function public.protect_post_columns();

-- 3d. Keep posts.score in sync with votes.
create or replace function public.sync_post_score()
returns trigger language plpgsql security definer set search_path = public as $$
declare pid uuid := coalesce(new.post_id, old.post_id);
begin
  perform set_config('app.internal', 'on', true);
  update posts set score = (select coalesce(sum(value), 0) from votes where post_id = pid) where id = pid;
  perform set_config('app.internal', 'off', true);
  return null;
end $$;

create trigger votes_sync_score
  after insert or update or delete on public.votes
  for each row execute function public.sync_post_score();

-- 3e. Keep posts.comment_count in sync with comments.
create or replace function public.sync_comment_count()
returns trigger language plpgsql security definer set search_path = public as $$
declare pid uuid := coalesce(new.post_id, old.post_id);
begin
  perform set_config('app.internal', 'on', true);
  update posts set comment_count = (select count(*) from comments where post_id = pid) where id = pid;
  perform set_config('app.internal', 'off', true);
  return null;
end $$;

create trigger comments_sync_count
  after insert or delete on public.comments
  for each row execute function public.sync_comment_count();

-- 3f. Keep clubs.member_count in sync with club_members.
create or replace function public.sync_member_count()
returns trigger language plpgsql security definer set search_path = public as $$
declare cid uuid := coalesce(new.club_id, old.club_id);
begin
  update clubs set member_count = (select count(*) from club_members where club_id = cid) where id = cid;
  return null;
end $$;

create trigger members_sync_count
  after insert or delete on public.club_members
  for each row execute function public.sync_member_count();

-- ---------------------------------------------------------------------
-- 4. RPC FUNCTIONS (called from the app with supabase.rpc)
-- ---------------------------------------------------------------------

-- Approve: create club + requester becomes member and moderator. All-or-nothing.
create or replace function public.approve_club_request(req_id uuid, note text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  r      club_requests;
  new_id uuid;
  s      text;
begin
  if not public.is_admin() then raise exception 'Only admins can approve club requests'; end if;

  select * into r from club_requests where id = req_id for update;
  if r.id is null then raise exception 'Request not found'; end if;
  if r.status <> 'pending' then raise exception 'This request was already reviewed'; end if;
  if exists (select 1 from clubs where lower(name) = lower(r.name)) then
    raise exception 'A club with this name already exists';
  end if;

  s := trim(both '-' from regexp_replace(lower(r.name), '[^a-z0-9]+', '-', 'g'));
  if s = '' or exists (select 1 from clubs where slug = s) then
    s := s || '-' || substr(md5(random()::text), 1, 4);
  end if;

  insert into clubs (name, slug, description, icon, created_by)
  values (r.name, s, r.description, r.icon, r.requested_by)
  returning id into new_id;

  insert into club_members (club_id, user_id) values (new_id, r.requested_by) on conflict do nothing;
  insert into club_moderators (club_id, user_id, assigned_by) values (new_id, r.requested_by, auth.uid()) on conflict do nothing;

  update club_requests
     set status = 'approved', reviewed_by = auth.uid(), review_note = note, reviewed_at = now(), club_id = new_id
   where id = req_id;

  return new_id;
end $$;

create or replace function public.reject_club_request(req_id uuid, note text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Only admins can reject club requests'; end if;
  update club_requests
     set status = 'rejected', reviewed_by = auth.uid(), review_note = note, reviewed_at = now()
   where id = req_id and status = 'pending';
  if not found then raise exception 'Request not found or already reviewed'; end if;
end $$;

-- Pin / unpin: only that club's moderators or admins.
create or replace function public.toggle_pin(pid uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare cid uuid; pinned boolean;
begin
  select club_id into cid from posts where id = pid;
  if cid is null then raise exception 'Post not found'; end if;
  if not public.is_club_mod(cid) then raise exception 'Only moderators of this club can pin posts'; end if;

  perform set_config('app.internal', 'on', true);
  update posts set is_pinned = not is_pinned where id = pid returning is_pinned into pinned;
  perform set_config('app.internal', 'off', true);
  return pinned;
end $$;

-- ---------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY — the real access control
-- ---------------------------------------------------------------------

alter table public.profiles        enable row level security;
alter table public.clubs           enable row level security;
alter table public.club_members    enable row level security;
alter table public.club_moderators enable row level security;
alter table public.club_requests   enable row level security;
alter table public.posts           enable row level security;
alter table public.comments        enable row level security;
alter table public.votes           enable row level security;
alter table public.bookmarks       enable row level security;
alter table public.announcements   enable row level security;
alter table public.events          enable row level security;

-- profiles
create policy "profiles: read (signed in)"   on public.profiles for select to authenticated using (true);
create policy "profiles: update own"         on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles: admin updates any"  on public.profiles for update to authenticated using (public.is_admin());

-- clubs (creation happens through approve_club_request or by admins)
create policy "clubs: read all"      on public.clubs for select using (true);
create policy "clubs: admin insert"  on public.clubs for insert to authenticated with check (public.is_admin());
create policy "clubs: admin update"  on public.clubs for update to authenticated using (public.is_admin());
create policy "clubs: admin delete"  on public.clubs for delete to authenticated using (public.is_admin());

-- club_members: you can only join/leave as yourself
create policy "members: read"        on public.club_members for select to authenticated using (true);
create policy "members: join self"   on public.club_members for insert to authenticated with check (user_id = auth.uid());
create policy "members: leave self"  on public.club_members for delete to authenticated using (user_id = auth.uid());

-- club_moderators: admins assign/remove
create policy "mods: read"           on public.club_moderators for select to authenticated using (true);
create policy "mods: admin assign"   on public.club_moderators for insert to authenticated with check (public.is_admin());
create policy "mods: admin remove"   on public.club_moderators for delete to authenticated using (public.is_admin());

-- club_requests: students create + see their own; admins see all (review via RPC)
create policy "requests: create own" on public.club_requests for insert to authenticated with check (requested_by = auth.uid());
create policy "requests: read own or admin" on public.club_requests for select to authenticated using (requested_by = auth.uid() or public.is_admin());

-- posts: members post; authors edit; authors OR club mods delete
create policy "posts: read"           on public.posts for select to authenticated using (true);
create policy "posts: members create" on public.posts for insert to authenticated with check (author_id = auth.uid() and public.is_member(club_id));
create policy "posts: author update"  on public.posts for update to authenticated using (author_id = auth.uid());
create policy "posts: author or mod delete" on public.posts for delete to authenticated using (author_id = auth.uid() or public.is_club_mod(club_id));

-- comments: members of the post's club comment; authors OR club mods delete
create policy "comments: read" on public.comments for select to authenticated using (true);
create policy "comments: members create" on public.comments for insert to authenticated
  with check (author_id = auth.uid() and public.is_member((select club_id from public.posts p where p.id = post_id)));
create policy "comments: author or mod delete" on public.comments for delete to authenticated
  using (author_id = auth.uid() or public.is_club_mod((select club_id from public.posts p where p.id = post_id)));

-- votes & bookmarks: only your own rows
create policy "votes: read"        on public.votes for select to authenticated using (true);
create policy "votes: own insert"  on public.votes for insert to authenticated with check (user_id = auth.uid());
create policy "votes: own update"  on public.votes for update to authenticated using (user_id = auth.uid());
create policy "votes: own delete"  on public.votes for delete to authenticated using (user_id = auth.uid());

create policy "bookmarks: own read"   on public.bookmarks for select to authenticated using (user_id = auth.uid());
create policy "bookmarks: own insert" on public.bookmarks for insert to authenticated with check (user_id = auth.uid());
create policy "bookmarks: own delete" on public.bookmarks for delete to authenticated using (user_id = auth.uid());

-- announcements & events: everyone reads, admins write
create policy "announcements: read"        on public.announcements for select using (true);
create policy "announcements: admin write" on public.announcements for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "events: read"        on public.events for select using (true);
create policy "events: admin write" on public.events for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------
-- 6. STORAGE — public bucket for post / announcement attachments
-- ---------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit)
values ('attachments', 'attachments', true, 5242880)
on conflict (id) do nothing;

create policy "attachments: public read" on storage.objects for select using (bucket_id = 'attachments');
create policy "attachments: signed-in upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'attachments' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "attachments: owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'attachments' and owner = auth.uid());

-- ---------------------------------------------------------------------
-- 7. REALTIME — live comments and announcements
-- ---------------------------------------------------------------------

alter publication supabase_realtime add table public.comments;
alter publication supabase_realtime add table public.announcements;

-- ---------------------------------------------------------------------
-- 8. TABLE PRIVILEGES (new Supabase projects do not grant these by default)
--    GRANT lets the role reach the table; RLS above decides which rows.
-- ---------------------------------------------------------------------

grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon, authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on all functions in schema public to anon, authenticated;
