// Every statement this package can send, in one table. A client
// statement is bound to one client (`$1`); there is no other way for
// the package to touch a client's rows. The few statements that look
// across clients are marked `operator` or `global`, and are named in
// the ports (the operator view, the invoice numbers) or are the
// schema's and the ids' own.

/** What a statement may touch. */
export type StmtKind = "client" | "lock" | "operator" | "global";

/** One statement: its kind, name and text. */
export type Stmt<K extends StmtKind = StmtKind> = {
  readonly kind: K; readonly name: string; readonly sql: string;
};

const BOUND = /\bclient = \$1\b|\binto \w+ \(client,[^)]*\) values \(\$1,/;
const LOCK =
  /hashtextextended\('[a-z-]+:' \|\| \$1::text/;

function make<K extends StmtKind>(kind: K, name: string, sql: string):
Stmt<K> {
  const s = sql.replace(/\s+/g, " ").trim();
  const ok = kind === "client" ? BOUND.test(s)
    : kind === "lock" ? LOCK.test(s) : true;
  if (!ok) throw new Error(`statement ${name} is not bound to a client`);
  return { kind, name, sql: s };
}
const client = (n: string, s: string) => make("client", n, s);
const lock = (n: string, s: string) => make("lock", n, s);
const global = (n: string, s: string) => make("global", n, s);

const PUT = "$4::json, $5, $6, $7, $8";

/** The statements, by name. */
export const S = {
  lockStore: lock("lockStore", "select pg_advisory_xact_lock("
    + "hashtextextended('marketing-store:' || $1::text, 0))"),
  lockAudit: lock("lockAudit", "select pg_advisory_xact_lock("
    + "hashtextextended('marketing-audit:' || $1::text, 0))"),
  lockFile: lock("lockFile", "select pg_advisory_xact_lock("
    + "hashtextextended('marketing-file:' || $1::text || $2::text, 0))"),
  inboxPut: client("inboxPut", `insert into inbox (client, id, idem, item)
    values ($1, $2, $3, $4::json) on conflict do nothing returning id`),
  inboxByKey: client("inboxByKey", `select item from inbox
    where client = $1 and idem = $2`),
  inboxList: client("inboxList", `select item from inbox
    where client = $1 order by seq`),
  inboxGet: client("inboxGet", `select item from inbox
    where client = $1 and id = $2 for update`),
  inboxSet: client("inboxSet", `update inbox set item = $3::json
    where client = $1 and id = $2`),
  recGet: client("recGet", `select version, record from records
    where client = $1 and collection = $2 and key = $3`),
  recList: client("recList", `select key, version, record from records
    where client = $1 and collection = $2 order by key collate "C"`),
  recMany: client("recMany", `select collection, key, version, record
    from records where client = $1
    and collection = any(string_to_array($2, ','))`),
  recRange: client("recRange", `select key, version, record from records
    where client = $1 and collection = $2 and key >= $3 collate "C"
    and key <= $4 collate "C" order by key collate "C" limit $5`),
  recInsert: client("recInsert", `insert into records
    (client, collection, key, version, record, unique_key, state,
    due_ms, lease_ms) values ($1, $2, $3, 1, ${PUT})`),
  recInsertNew: client("recInsertNew", `insert into records
    (client, collection, key, version, record, unique_key, state,
    due_ms, lease_ms) values ($1, $2, $3, 1, ${PUT})
    on conflict (client, collection, key) do nothing returning version`),
  recUpdateAt: client("recUpdateAt", `update records set
    version = version + 1, record = $4::json, unique_key = $5,
    state = $6, due_ms = $7, lease_ms = $8 where client = $1
    and collection = $2 and key = $3 and version = $9
    returning version`),
  recUpdate: client("recUpdate", `update records set version = version + 1,
    record = $4::json, unique_key = $5, state = $6, due_ms = $7,
    lease_ms = $8 where client = $1 and collection = $2 and key = $3
    returning version`),
  recDelete: client("recDelete", `delete from records
    where client = $1 and collection = $2 and key = $3`),
  recTaken: client("recTaken", `select 1 as taken from records
    where client = $1 and collection = $2 and unique_key = $3
    and key <> $4`),
  actionsDue: client("actionsDue", `select key, version, record
    from records where client = $1
    and collection = 'action' and ((state = 'stored' and due_ms <= $2)
    or (state = 'leased' and lease_ms <= $2))
    order by due_ms, seq limit $3`),
  actionsEnded: client("actionsEnded", `select key, version, record
    from records where client = $1 and collection = 'action'
    and state = 'leased' and lease_ms <= $2 order by seq`),
  actionGet: client("actionGet", `select version, record from records
    where client = $1 and collection = 'action' and key = $2`),
  operatorClients: make("operator", "operatorClients",
    `select client from records group by client
    order by client collate "C"`),
  leaseTake: client("leaseTake", `insert into run_leases
    (client, purpose, owner, until_ms) values ($1, $2, $3, $4)
    on conflict (client, purpose) do update
    set owner = excluded.owner, until_ms = excluded.until_ms
    where run_leases.until_ms <= $5 or run_leases.owner = excluded.owner
    returning until_ms`),
  leaseRenew: client("leaseRenew", `update run_leases set until_ms = $4
    where client = $1 and purpose = $2 and owner = $3 and until_ms > $5
    returning until_ms`),
  leaseGet: client("leaseGet", `select owner, until_ms from run_leases
    where client = $1 and purpose = $2`),
  leaseDrop: client("leaseDrop", `delete from run_leases
    where client = $1 and purpose = $2 and owner = $3 returning owner`),
  invoiceOf: client("invoiceOf", `select invoice from invoice_numbers
    where client = $1 and charge = $2`),
  invoiceLock: global("invoiceLock", "select pg_advisory_xact_lock("
    + "hashtextextended('marketing-invoices', 0))"),
  invoiceNext: global("invoiceNext", `select coalesce(max(number), 0)::int
    + 1 as next from invoice_numbers where issuer = $1 and year = $2`),
  invoicePut: global("invoicePut", `insert into invoice_numbers
    (issuer, year, number, client, charge, invoice)
    values ($1, $2, $3, $4, $5, $6::json)`),
  auditLast: client("auditLast", `select seq, entry from audit_entries
    where client = $1 order by seq desc limit 1`),
  auditByKey: client("auditByKey", `select entry from audit_entries
    where client = $1 and idem_key = $2`),
  auditPut: client("auditPut", `insert into audit_entries
    (client, seq, entry, idem_key) values ($1, $2, $3::json, $4)`),
  auditHeadSet: client("auditHeadSet", `insert into audit_heads
    (client, seq, hash) values ($1, $2, $3) on conflict (client)
    do update set seq = excluded.seq, hash = excluded.hash`),
  auditList: client("auditList", `select entry from audit_entries
    where client = $1 order by seq`),
  auditHead: client("auditHead", `select seq, hash from audit_heads
    where client = $1`),
  fileGet: client("fileGet", `select size::float8 as size, store
    from files where client = $1 and ref = $2`),
  filePut: client("filePut", `insert into files (client, ref, size, store)
    values ($1, $2, $3, $4) on conflict (client, ref)
    do update set size = excluded.size, store = excluded.store`),
  slotTake: client("slotTake", `delete from file_pieces
    where client = $1 and ref = $2
    returning encode(bytes, 'base64') as text`),
  slotSweep: client("slotSweep", `delete from file_pieces
    where client = $1 and ref like '%/slot/%'
    and (convert_from(bytes, 'UTF8')::json->>'until')::float8 < $2`),
  fileDrop: client("fileDrop", `delete from files
    where client = $1 and ref = $2 returning store`),
  pieceAdd: client("pieceAdd", `insert into file_pieces
    (client, ref, n, bytes) values ($1, $2, $3,
    decode($4, 'base64'))`),
  pieceAll: client("pieceAll", `select encode(bytes, 'base64') as text
    from file_pieces
    where client = $1 and ref = $2 order by n`),
  pieceOne: client("pieceOne", `select encode(bytes, 'base64') as text
    from file_pieces where client = $1 and ref = $2 and n = $3`),
  pieceMove: client("pieceMove", `update file_pieces set ref = $3
    where client = $1 and ref = $2`),
  pieceTotal: client("pieceTotal", `select coalesce(sum(length(bytes)),
    0)::float8 as total from file_pieces where client = $1 and ref = $2`),
  pieceDrop: client("pieceDrop", `delete from file_pieces
    where client = $1 and ref = $2`),
  idsTake: global("idsTake", `update id_counter set next = next + $1
    where name = 'main' returning (next - $1)::float8 as first`),
  migrationsMake: global("migrationsMake", `create table if not exists
    schema_migrations (name text primary key, applied_at text not null)`),
  migrationsLock: global("migrationsLock", "select pg_advisory_xact_lock("
    + "hashtextextended('marketing-migrations', 0))"),
  migrationsDone: global("migrationsDone",
    "select name from schema_migrations order by name"),
  migrationsMark: global("migrationsMark", `insert into schema_migrations
    (name, applied_at) values ($1, $2)`),
} as const;

/** Every statement, for tests that look at all of them. */
export const ALL_STATEMENTS: readonly Stmt[] = Object.values(S);
