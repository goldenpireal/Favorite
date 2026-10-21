-- Everything is written through SECURITY DEFINER functions.
-- Clients only read their own rows.
alter table public.profiles           enable row level security;
alter table public.banned_accounts    enable row level security;
alter table public.messages           enable row level security;
alter table public.deliveries         enable row level security;
alter table public.bonds              enable row level security;
alter table public.nicknames          enable row level security;
alter table public.blocks             enable row level security;
alter table public.reports            enable row level security;
alter table public.dm_requests        enable row level security;
alter table public.dm_messages        enable row level security;
alter table public.daily_counters     enable row level security;
alter table public.pair_daily_matches enable row level security;
alter table public.notifications      enable row level security;

create policy "own profile" on public.profiles
  for select using (id = auth.uid());

create policy "own sends" on public.messages
  for select using (sender_id = auth.uid());

create policy "own deliveries" on public.deliveries
  for select using (receiver_id = auth.uid());

create policy "own bonds" on public.bonds
  for select using (auth.uid() in (user_a, user_b));

create policy "own nicknames" on public.nicknames
  for select using (owner_id = auth.uid());

create policy "own blocks" on public.blocks
  for select using (blocker_id = auth.uid());

create policy "own reports" on public.reports
  for select using (reporter_id = auth.uid() or
                    exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));

create policy "own dm requests" on public.dm_requests
  for select using (auth.uid() in (pair_a, pair_b));

create policy "own dm messages" on public.dm_messages
  for select using (auth.uid() in (pair_a, pair_b));

create policy "own counters" on public.daily_counters
  for select using (user_id = auth.uid());

create policy "own notifications" on public.notifications
  for select using (user_id = auth.uid());

-- banned accounts: admin only
create policy "admin banned" on public.banned_accounts
  for select using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_admin));