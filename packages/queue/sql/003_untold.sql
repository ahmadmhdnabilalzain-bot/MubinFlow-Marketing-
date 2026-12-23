-- A failed unit whose handler has not yet taken its end: the cause, until
-- the handler has written what it must (null for every other unit); when
-- it is next told, ever more rarely; and whether its alert was filed.
alter table queue_units add column untold_cause text;
alter table queue_units add column untold_next_ms double precision;
alter table queue_units add column untold_tries integer not null default 0;
alter table queue_units add column alerted boolean not null default false;
create index queue_units_untold on queue_units (finished_ms)
  where untold_cause is not null;
