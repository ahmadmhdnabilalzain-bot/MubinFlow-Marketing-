-- An end is told to two: its handler and the team. Each is marked when
-- it has taken it, so the one that could not is told again alone.
alter table queue_units add column handler_took boolean not null
  default false;
