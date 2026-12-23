-- A failed unit whose handler has not yet taken its end: the cause, until
-- the handler has written what it must. Null for every other unit.
alter table queue_units add column untold_cause text;
create index queue_units_untold on queue_units (finished_ms)
  where untold_cause is not null;
