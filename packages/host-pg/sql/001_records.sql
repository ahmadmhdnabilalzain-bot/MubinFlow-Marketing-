-- The Store: one row for each record. The collection, key, client and
-- version are columns of their own; the record is kept as JSON text,
-- exactly as the contract's schema made it. `unique_key`, `state`,
-- `due_ms` and `lease_ms` are filled for the collections that need
-- them (actions and media jobs) and are null for the rest.
create table records (
  client text not null,
  collection text not null,
  key text not null,
  version integer not null check (version >= 1),
  record json not null,
  unique_key text,
  state text,
  due_ms double precision,
  lease_ms double precision,
  seq bigint generated always as identity,
  primary key (client, collection, key)
);

-- A unique key (an action's idempotency key, a media job's piece,
-- step and attempt) is held by one record of a client.
create unique index records_unique
  on records (client, collection, unique_key)
  where unique_key is not null;

-- The actions a lease may take: stored or leased, in due order.
create index records_actions
  on records (client, state, due_ms, seq)
  where collection = 'action';

-- The operator's view: which clients hold records.
create index records_client on records (client);
