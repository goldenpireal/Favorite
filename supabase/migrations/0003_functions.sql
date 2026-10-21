-- canonical pair helper
create or replace function public.pair(uuid, uuid) returns uuid[]
language sql immutable as $$
  select array[least($1,$2), greatest($1,$2)]
$$;

-- ------------------------------------------------------------
-- SEND
-- ------------------------------------------------------------
create or replace function public.send_message(p_body text)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_uid   uuid := auth.uid();
  v_today date := (now() at time zone 'utc')::date;
  v_id    uuid;
  v_sends int;
begin
  if v_uid is null then raise exception 'not authenticated'; end if;
  if char_length(trim(p_body)) = 0 or char_length(p_body) > 250 then
    raise exception 'message must be 1..250 characters';
  end if;

  insert into daily_counters(user_id, utc_date) values (v_uid, v_today)
    on conflict do nothing;

  select sends into v_sends from daily_counters
    where user_id = v_uid and utc_date = v_today for update;

  if v_sends >= 5 then raise exception 'daily send limit reached'; end if;

  update daily_counters set sends = sends + 1
    where user_id = v_uid and utc_date = v_today;

  insert into messages(sender_id, body) values (v_uid, trim(p_body))
    returning id into v_id;

  return v_id;
end $$;

-- ------------------------------------------------------------
-- WITHDRAW (only while queued; slot is NOT refunded)
-- ------------------------------------------------------------
create or replace function public.withdraw_message(p_message uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update messages set status = 'withdrawn', withdrawn_at = now()
    where id = p_message and sender_id = auth.uid() and status = 'queued';
  if not found then raise exception 'cannot withdraw'; end if;
end $$;

-- ------------------------------------------------------------
-- DELIVER BATCH (weighted lottery, once/day/pair)
-- ------------------------------------------------------------
create or replace function public.deliver_batch(p_limit int default 50)
returns int language plpgsql security definer set search_path = public as $$
declare
  m record; v_recv uuid; v_count int := 0;
  v_a uuid; v_b uuid; v_today date := (now() at time zone 'utc')::date;
begin
  for m in
    select * from messages where status = 'queued'
      order by created_at limit p_limit for update skip locked
  loop
    -- weighted lottery: A-Res key = random()^(1/weight), pick max
    select p.id into v_recv
    from profiles p
    left join bonds b
      on b.user_a = least(p.id, m.sender_id)
     and b.user_b = greatest(p.id, m.sender_id)
    where p.status = 'active'
      and p.id <> m.sender_id
      and exists (select 1 from messages mm
                  where mm.sender_id = p.id and mm.status in ('queued','delivered'))
      and not exists (select 1 from blocks bl
                      where (bl.blocker_id = p.id and bl.blocked_id = m.sender_id)
                         or (bl.blocker_id = m.sender_id and bl.blocked_id = p.id))
      and not exists (select 1 from pair_daily_matches pdm
                      where pdm.utc_date = v_today
                        and pdm.user_a = least(p.id, m.sender_id)
                        and pdm.user_b = greatest(p.id, m.sender_id))
    order by power(random(), 1.0 / (1 + greatest(coalesce(b.score,0),0)/20.0)) desc
    limit 1;

    if v_recv is null then
      update messages set status = 'expired'
        where id = m.id and created_at < now() - interval '7 days';
      continue;
    end if;

    v_a := least(v_recv, m.sender_id);
    v_b := greatest(v_recv, m.sender_id);

    insert into deliveries(message_id, receiver_id) values (m.id, v_recv);
    update messages set status = 'delivered' where id = m.id;
    insert into pair_daily_matches(user_a, user_b, utc_date) values (v_a, v_b, v_today)
      on conflict do nothing;

    insert into notifications(user_id, type, payload)
      values (m.sender_id, 'delivered', jsonb_build_object('message_id', m.id));

    v_count := v_count + 1;
  end loop;
  return v_count;
end $$;

-- ------------------------------------------------------------
-- OPEN
-- ------------------------------------------------------------
create or replace function public.open_delivery(p_delivery uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update deliveries set opened_at = coalesce(opened_at, now())
    where id = p_delivery and receiver_id = auth.uid();
end $$;

-- ------------------------------------------------------------
-- FAVORITE (+20, creates bond at 20, names favoriter side)
-- ------------------------------------------------------------
create or replace function public.favorite_delivery(p_delivery uuid, p_name text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  d record; v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'utc')::date;
  v_favs int; v_a uuid; v_b uuid; v_sender uuid; v_name text;
begin
  select dv.*, m.sender_id into d
    from deliveries dv join messages m on m.id = dv.message_id
    where dv.id = p_delivery and dv.receiver_id = v_uid for update;
  if not found then raise exception 'not found'; end if;
  if d.favorited_at is not null then raise exception 'already favorited'; end if;

  insert into daily_counters(user_id, utc_date) values (v_uid, v_today)
    on conflict do nothing;
  select favorites into v_favs from daily_counters
    where user_id = v_uid and utc_date = v_today for update;
  if v_favs >= 10 then raise exception 'daily favorite limit reached'; end if;
  update daily_counters set favorites = favorites + 1
    where user_id = v_uid and utc_date = v_today;

  update deliveries set favorited_at = now(), decay_applied = true
    where id = p_delivery;

  v_sender := d.sender_id;
  v_a := least(v_uid, v_sender);
  v_b := greatest(v_uid, v_sender);

  insert into bonds(user_a, user_b, score) values (v_a, v_b, 20)
    on conflict (user_a, user_b)
    do update set score = bonds.score + 20, updated_at = now();

  -- favoriter names the sender
  v_name := coalesce(nullif(trim(p_name), ''), public.auto_nickname(v_sender));
  insert into nicknames(owner_id, target_id, name) values (v_uid, v_sender, v_name)
    on conflict (owner_id, target_id) do update set name = excluded.name;

  -- favoritee gets notified + prompt to name back
  insert into notifications(user_id, type, payload)
    values (v_sender, 'favorited', jsonb_build_object('target_id', v_uid));
end $$;

-- ------------------------------------------------------------
-- default auto nickname: random favorite (n)
-- ------------------------------------------------------------
create or replace function public.auto_nickname(p_target uuid)
returns text language plpgsql security definer set search_path = public as $$
declare v_owner uuid := auth.uid(); v_n int := 1; v_name text;
begin
  loop
    v_name := 'random favorite (' || v_n || ')';
    exit when not exists (
      select 1 from nicknames where owner_id = v_owner and name = v_name
    );
    v_n := v_n + 1;
  end loop;
  return v_name;
end $$;

-- ------------------------------------------------------------
-- SET / RENAME NICKNAME (unique per owner)
-- ------------------------------------------------------------
create or replace function public.set_nickname(p_target uuid, p_name text)
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_name text := trim(p_name);
begin
  if v_name is null or v_name = '' then
    v_name := public.auto_nickname(p_target);
  end if;
  insert into nicknames(owner_id, target_id, name) values (v_uid, p_target, v_name)
    on conflict (owner_id, target_id) do update set name = excluded.name;
exception when unique_violation then
  raise exception 'you already use that name';
end $$;

-- ------------------------------------------------------------
-- DECAY: -10 at 24h for bonded pairs, then purge dead bonds
-- ------------------------------------------------------------
create or replace function public.process_decay()
returns void language plpgsql security definer set search_path = public as $$
begin
  with dd as (
    update deliveries set decay_applied = true
      where favorited_at is null and decay_applied = false
        and delivered_at < now() - interval '24 hours'
      returning message_id, receiver_id
  )
  update bonds b set score = b.score - 10, updated_at = now()
    from dd join messages m on m.id = dd.message_id
    where b.user_a = least(dd.receiver_id, m.sender_id)
      and b.user_b = greatest(dd.receiver_id, m.sender_id);

  perform public.purge_dead_bonds();
end $$;

create or replace function public.purge_dead_bonds()
returns void language plpgsql security definer set search_path = public as $$
declare b record;
begin
  for b in select * from bonds where score < 0 loop
    -- total amnesia: wipe everything between the pair
    delete from dm_messages where pair_a = b.user_a and pair_b = b.user_b;
    delete from dm_requests where pair_a = b.user_a and pair_b = b.user_b;
    delete from nicknames where (owner_id, target_id) in
      ((b.user_a, b.user_b), (b.user_b, b.user_a));
    delete from deliveries d
      using messages m
      where d.message_id = m.id
        and ((m.sender_id = b.user_a and d.receiver_id = b.user_b)
          or (m.sender_id = b.user_b and d.receiver_id = b.user_a));
    delete from messages
      where (sender_id = b.user_a and id in (
               select message_id from deliveries d
                 join messages m on m.id = d.message_id
                 where m.sender_id = b.user_a))
         or (sender_id = b.user_b and id in (
               select message_id from deliveries d
                 join messages m on m.id = d.message_id
                 where m.sender_id = b.user_b));
    delete from bonds where user_a = b.user_a and user_b = b.user_b;
    -- reports and blocks deliberately survive
  end loop;
end $$;

-- ------------------------------------------------------------
-- EXPIRE: queued > 7d, unfavorited deliveries > 7d
-- ------------------------------------------------------------
create or replace function public.expire_messages()
returns void language plpgsql security definer set search_path = public as $$
declare r record;
begin
  -- undelivered > 7 days -> notify sender
  with e as (
    update messages set status = 'expired'
      where status = 'queued' and created_at < now() - interval '7 days'
      returning id, sender_id
  )
  insert into notifications(user_id, type, payload)
    select sender_id, 'undelivered', jsonb_build_object('message_id', id) from e;

  -- delivered but not favorited > 7 days -> drop
  for r in
    select d.id, d.message_id from deliveries d
      where d.favorited_at is null and d.expire_at < now()
  loop
    delete from deliveries where id = r.id;
    update messages set status = 'deleted' where id = r.message_id;
  end loop;
end $$;

-- ------------------------------------------------------------
-- BLOCK (symmetric, silent, wipes favorite + names)
-- ------------------------------------------------------------
create or replace function public.block_user(p_target uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_a uuid; v_b uuid;
begin
  if p_target = v_uid then raise exception 'cannot block yourself'; end if;
  insert into blocks(blocker_id, blocked_id) values (v_uid, p_target)
    on conflict do nothing;

  v_a := least(v_uid, p_target); v_b := greatest(v_uid, p_target);
  delete from nicknames where (owner_id, target_id) in
    ((v_uid, p_target), (p_target, v_uid));
  delete from dm_messages where pair_a = v_a and pair_b = v_b;
  delete from dm_requests where pair_a = v_a and pair_b = v_b;
  delete from bonds where user_a = v_a and user_b = v_b;
end $$;

create or replace function public.unblock_user(p_target uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from blocks where blocker_id = auth.uid() and blocked_id = p_target;
end $$;

-- ------------------------------------------------------------
-- REPORT (auto-block + queue for manual review)
-- ------------------------------------------------------------
create or replace function public.report_user(p_offender uuid, p_message uuid default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_uid uuid := auth.uid(); v_today date := (now() at time zone 'utc')::date; v_reports int;
begin
  -- reporter blacklist: > 5 reports/day
  select count(*) into v_reports from reports
    where reporter_id = v_uid and created_at::date = v_today;
  if v_reports >= 5 then raise exception 'report limit reached; your account is under review'; end if;

  insert into reports(reporter_id, offender_id, message_id) values (v_uid, p_offender, p_message);
  perform public.block_user(p_offender);
end $$;

-- ------------------------------------------------------------
-- ADMIN VERDICT (proven -> global bond hit + 1-week red mark; grave -> ban)
-- ------------------------------------------------------------
create or replace function public.admin_verdict(p_report uuid, p_status text, p_severity text default 'minor')
returns void language plpgsql security definer set search_path = public as $$
declare v_offender uuid; v_reporter uuid;
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_admin) then
    raise exception 'not authorized';
  end if;

  select offender_id, reporter_id into v_offender, v_reporter
    from reports where id = p_report for update;

  update reports set status = p_status, severity = p_severity, reviewed_at = now()
    where id = p_report;

  if p_status = 'proven' then
    -- drop every bond the offender has
    update bonds set score = score - 10, updated_at = now()
      where v_offender in (user_a, user_b);

    if p_severity = 'grave' then
      update profiles set status = 'banned' where id = v_offender;
      insert into banned_accounts(user_id, reason)
        values (v_offender, 'grave report')
        on conflict do nothing;
      perform public.wipe_user(v_offender);
    end if;
  elsif p_status = 'not_proven' then
    -- reporter blacklist bookkeeping can be added later
    null;
  end if;
end $$;

create or replace function public.wipe_user(p_user uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  delete from dm_messages where p_user in (pair_a, pair_b);
  delete from dm_requests where p_user in (pair_a, pair_b);
  delete from nicknames where p_user in (owner_id, target_id);
  delete from deliveries where receiver_id = p_user;
  delete from messages where sender_id = p_user;
  delete from bonds where p_user in (user_a, user_b);
  delete from notifications where user_id = p_user;
end $$;