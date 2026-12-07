-- Client tokens sealed with AES-256-GCM under a key derived from the
-- master key (kept in the environment, never here) and the client. The
-- table holds only cipher text; nothing lists a secret.
create table host_secrets (
  ref text primary key,
  client text not null,
  purpose text not null,
  iv text not null,
  tag text not null,
  data text not null,
  created_at text not null
);
create index host_secrets_client on host_secrets (client);
