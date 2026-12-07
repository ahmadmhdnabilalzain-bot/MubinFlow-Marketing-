-- The host's own small tables. They hold no client's rows: the
-- operator's alert book and the worker service's records (heartbeats,
-- status, job state), kept so that every process sees the same ones.
create table host_kv (
  area text not null,
  key text not null,
  value text not null,
  updated_at text not null,
  primary key (area, key)
);
