-- The audit trail: append-only. The database itself refuses a change
-- or a removal of an entry, whoever asks, and the head of each trail
-- is kept apart so that a removal at the end shows too.
create table audit_entries (
  client text not null,
  seq integer not null check (seq >= 1),
  entry json not null,
  idem_key text,
  primary key (client, seq)
);

create unique index audit_idem on audit_entries (client, idem_key)
  where idem_key is not null;

create table audit_heads (
  client text primary key,
  seq integer not null,
  hash text not null
);

create function audit_refuse_change() returns trigger
language plpgsql as $$
begin
  raise exception 'the audit trail only grows: no change, no removal';
end;
$$;

create trigger audit_entries_frozen
  before update or delete on audit_entries
  for each row execute function audit_refuse_change();

create trigger audit_entries_kept
  before truncate on audit_entries
  for each statement execute function audit_refuse_change();
