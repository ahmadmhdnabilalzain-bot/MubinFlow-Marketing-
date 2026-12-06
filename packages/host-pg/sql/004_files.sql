-- Files: one row for each file, and, where the bytes are kept in the
-- database, the bytes in pieces. `store` says where the bytes are
-- (`db` or `object`).
create table files (
  client text not null,
  ref text not null,
  size bigint not null check (size >= 0),
  store text not null check (store in ('db', 'object')),
  primary key (client, ref)
);

create table file_pieces (
  client text not null,
  ref text not null,
  n integer not null check (n >= 0),
  bytes bytea not null,
  primary key (client, ref, n)
);
