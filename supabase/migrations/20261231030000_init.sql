-- Usage counters so one account, or all of them together, cannot run up the OpenAI bill.
create table public.usage_daily (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default (now() at time zone 'utc')::date,
  kind text not null,
  count integer not null default 0,
  primary key (user_id, day, kind)
);
alter table public.usage_daily enable row level security;
create policy "Read own usage" on public.usage_daily
  for select to authenticated using ((select auth.uid()) = user_id);
create index usage_daily_day_kind on public.usage_daily (day, kind);

-- Problem reports sent from Settings.
create table public.issue_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  message text not null check (char_length(message) between 1 and 4000),
  app_version text check (char_length(app_version) <= 100),
  created_at timestamptz not null default now()
);
alter table public.issue_reports enable row level security;
create policy "Send own report" on public.issue_reports
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Read own reports" on public.issue_reports
  for select to authenticated using ((select auth.uid()) = user_id);
create index issue_reports_user on public.issue_reports (user_id);

revoke all on public.usage_daily, public.issue_reports from anon, authenticated;
grant select on public.usage_daily to authenticated;
grant select, insert on public.issue_reports to authenticated;
grant all on public.usage_daily, public.issue_reports to service_role;

-- Counts one use and says whether it is allowed: 'ok', 'user_limit' or 'global_limit'.
create function public.consume_quota(p_user uuid, p_kind text, p_user_limit integer, p_global_limit integer)
returns text language plpgsql security invoker set search_path = '' as $$
declare
  v_day date := (now() at time zone 'utc')::date;
  v_total bigint;
  v_count integer;
begin
  select coalesce(sum(count), 0) into v_total from public.usage_daily where day = v_day and kind = p_kind;
  if v_total >= p_global_limit then return 'global_limit'; end if;
  insert into public.usage_daily as u (user_id, day, kind, count) values (p_user, v_day, p_kind, 1)
    on conflict (user_id, day, kind) do update set count = u.count + 1 where u.count < p_user_limit
    returning count into v_count;
  if v_count is null then return 'user_limit'; end if;
  return 'ok';
end $$;
revoke execute on function public.consume_quota(uuid, text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_quota(uuid, text, integer, integer) to service_role;
