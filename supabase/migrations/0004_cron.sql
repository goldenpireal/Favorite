create extension if not exists pg_cron;

-- delivery every 10 minutes
select cron.schedule('favorite-deliver', '*/10 * * * *',
  $$ select public.deliver_batch(50); $$);

-- decay + purge hourly
select cron.schedule('favorite-decay', '0 * * * *',
  $$ select public.process_decay(); $$);

-- expiry daily at 03:00 UTC
select cron.schedule('favorite-expire', '0 3 * * *',
  $$ select public.expire_messages(); $$);