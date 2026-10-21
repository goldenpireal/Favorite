-- ============================================================
-- Favorite — schema
-- ============================================================
create extension if not exists pgcrypto;

-- profiles (1:1 with auth.users)
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  created_at  timestamptz not null default now(),
  status      text not null default 'active' check (status in ('active','banned')),
  is_admin    boolean not null default false
);

-- banned accounts (account row persists; content wiped)
create table public.banned_accounts (
  user_id    uuid primary key references auth.users(id),
  reason     text,
  banned_at  timestamptz not null default now()
);

-- messages dropped into the void
create table public.messages (
  id           uuid primary key default gen_random_uuid(),
  sender_id    uuid not null references public.profiles(id),
  body         text not null check (char_length(body) between 1 and 250),
  status       text not null default 'queued'
                 check (status in ('queued','delivered','expired','withdrawn','deleted')),
  created_at   timestamptz not null default now(),
  withdrawn_at timestamptz
);

-- deliveries (message -> receiver)
create table public.deliveries (
  id            uuid primary key default gen_random_uuid(),
  message_id    uuid not null references public.messages(id) on delete cascade,
  receiver_id   uuid not null references public.profiles(id),
  delivered_at  timestamptz not null default now(),
  opened_at     timestamptz,
  favorited_at  timestamptz,
  decay_applied boolean not null default false,
  expire_at     timestamptz not null default (now() + interval '7 days')
);
create index on public.deliveries(receiver_id, delivered_at desc);

-- bonds (one shared score per pair; canonical order user_a < user_b)
create table public.bonds (
  user_a     uuid not null references public.profiles(id),
  user_b     uuid not null references public.profiles(id),
  score      integer not null default 20,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_a, user_b),
  check (user_a < user_b)
);

-- nicknames (unique per owner)
create table public.nicknames (
  owner_id  uuid not null references public.profiles(id) on delete cascade,
  target_id uuid not null references public.profiles(id) on delete cascade,
  name      text not null,
  primary key (owner_id, target_id),
  unique (owner_id, name)
);

-- blocks (symmetric at query time)
create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id)
);

-- reports
create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id),
  offender_id uuid not null references public.profiles(id),
  message_id  uuid references public.messages(id),
  status      text not null default 'pending'
                check (status in ('pending','proven','not_proven')),
  severity    text check (severity in ('minor','grave')),
  created_at  timestamptz not null default now(),
  reviewed_at timestamptz
);

-- DM requests (stage: 'preset' | 'free')
create table public.dm_requests (
  id               uuid primary key default gen_random_uuid(),
  pair_a           uuid not null references public.profiles(id),
  pair_b           uuid not null references public.profiles(id),
  requester_id     uuid not null references public.profiles(id),
  target_id        uuid not null references public.profiles(id),
  stage            text not null check (stage in ('preset','free')),
  status           text not null default 'pending'
                     check (status in ('pending','accepted','declined')),
  last_declined_at timestamptz,
  created_at       timestamptz not null default now(),
  check (pair_a < pair_b)
);

-- DM messages
create table public.dm_messages (
  id         uuid primary key default gen_random_uuid(),
  pair_a     uuid not null references public.profiles(id),
  pair_b     uuid not null references public.profiles(id),
  sender_id  uuid not null references public.profiles(id),
  body       text not null,
  created_at timestamptz not null default now(),
  check (pair_a < pair_b)
);

-- daily counters (UTC)
create table public.daily_counters (
  user_id   uuid not null references public.profiles(id) on delete cascade,
  utc_date  date not null,
  sends     integer not null default 0,
  favorites integer not null default 0,
  primary key (user_id, utc_date)
);

-- once-per-day pair matching
create table public.pair_daily_matches (
  user_a   uuid not null references public.profiles(id) on delete cascade,
  user_b   uuid not null references public.profiles(id) on delete cascade,
  utc_date date not null,
  primary key (user_a, user_b, utc_date),
  check (user_a < user_b)
);

-- in-app notifications
create table public.notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id) on delete cascade,
  type       text not null,
  payload    jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  read_at    timestamptz
);

-- auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id) values (new.id) on conflict do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();