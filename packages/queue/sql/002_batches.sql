-- A batch sent and not yet recorded, by the run and its request, so
-- that a restart looks at it again instead of paying for another.
create table queue_batches (
  key text primary key,
  batch_id text not null
);
