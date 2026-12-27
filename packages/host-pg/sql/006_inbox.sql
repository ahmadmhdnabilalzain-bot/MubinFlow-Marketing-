-- The inboxes: one row for each item, in the order they were put. A key
-- is taken once for a client, whichever process puts first.
create table inbox (
  client text not null,
  id text not null,
  idem text,
  item json not null,
  seq bigserial,
  primary key (client, id)
);
create unique index inbox_idem on inbox (client, idem);
