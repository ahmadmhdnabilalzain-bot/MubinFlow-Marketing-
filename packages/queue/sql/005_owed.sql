-- A unit that has run and whose end is not written yet holds no slot:
-- it is not counted against the running caps.
alter table queue_units add column end_owed boolean not null
  default false;
