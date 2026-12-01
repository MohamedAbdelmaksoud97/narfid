create table public.board_prospects (
  rank integer primary key check (rank > 0),
  name text not null unique check (length(trim(name)) > 0),
  cities text[] not null check (cardinality(cities) > 0),
  segment text not null,
  priority text not null check (priority in ('opening', 'fit', 'verify')),
  reason text not null,
  next_step text not null,
  source text not null check (source like 'https://%'),
  contacts jsonb not null check (
    jsonb_typeof(contacts) = 'array' and jsonb_array_length(contacts) > 0
  ),
  reviewed_on date not null
);

alter table public.board_prospects enable row level security;
revoke all on public.board_prospects from public, anon, authenticated;
grant select on public.board_prospects to authenticated;

create policy board_prospects_read
  on public.board_prospects for select to authenticated
  using (
    exists (
      select 1 from public.board_members
      where user_id = (select auth.uid()) and active
    )
  );
