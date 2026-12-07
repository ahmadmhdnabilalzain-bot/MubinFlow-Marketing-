-- The queue: every agent run and every long job is one unit. A unit
-- belongs to a client, has a kind and a priority (higher first), the
-- earliest time it may start, and, while it runs, a lease with a token
-- that only the worker holding it can use. All times are milliseconds.
create table queue_units (
  id text primary key,
  client text not null,
  kind text not null,
  priority integer not null check (priority between 0 and 9),
  unique_key text,
  payload json not null,
  state text not null
    check (state in ('queued', 'running', 'done', 'failed', 'held')),
  not_before_ms double precision not null,
  created_ms double precision not null,
  attempts integer not null default 0,
  lease_losses integer not null default 0,
  lease_token text,
  lease_owner text,
  lease_until_ms double precision,
  started_ms double precision,
  finished_ms double precision,
  held_reason text,
  last_cause text,
  result json,
  seq bigint generated always as identity
);
create unique index queue_units_unique
  on queue_units (client, unique_key) where unique_key is not null;
create index queue_units_ready
  on queue_units (priority desc, not_before_ms, seq)
  where state = 'queued';
create index queue_units_running on queue_units (client, kind)
  where state = 'running';
create index queue_units_client on queue_units (client, state);

-- When each client was last given a turn: the round-robin's memory.
create table queue_client_turns (
  client text primary key,
  last_ms double precision not null
);

-- What a vendor allows for a key, for each dimension (requests, input
-- tokens, ...), a minute and a day; null is no figure found. The page
-- each figure was read from and the date are kept beside it.
create table vendor_limits (
  vendor text not null,
  key_id text not null,
  dim text not null,
  per_min double precision,
  per_day double precision,
  source_url text not null,
  read_on text not null,
  primary key (vendor, key_id, dim)
);

-- What has been taken, in one-second buckets, shared by every worker.
create table vendor_usage (
  vendor text not null,
  key_id text not null,
  dim text not null,
  sec bigint not null,
  amount double precision not null,
  primary key (vendor, key_id, dim, sec)
);

-- A vendor's own "slow down": the rate is cut by `factor` until
-- `until_ms`, and nothing is taken before `pause_until_ms`.
create table vendor_slow (
  vendor text not null,
  key_id text not null,
  factor double precision not null,
  until_ms double precision not null,
  pause_until_ms double precision not null,
  hits integer not null,
  primary key (vendor, key_id)
);

-- Each client's spend for a day against its budget (US dollars in
-- millionths). `reserved` is what runs in flight may still spend.
create table client_budgets (
  client text primary key,
  daily_micros bigint not null check (daily_micros >= 0)
);
create table budget_spend (
  client text not null,
  day text not null,
  reserved bigint not null default 0,
  spent bigint not null default 0,
  primary key (client, day)
);
