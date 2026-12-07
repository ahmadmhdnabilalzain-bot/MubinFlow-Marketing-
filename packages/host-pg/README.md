# @payroll/marketing-host-pg

The Store, Files and Audit ports on PostgreSQL, behaving as the host on
disk behaves, and proved by the same tests. Every other port is the
in-memory form, as on disk; no secret is written anywhere.

```ts
import { connectPg, openPgHost } from "@payroll/marketing-host-pg";
const db = await connectPg(process.env.DATABASE_URL!); // 2+ connections
const r = await openPgHost(db);       // applies the schema if it is new
if (!r.ok) throw new Error(`${r.code}: ${r.message}`);
const host = r.host;                  // same shape as the memory host
```

Tests use PGlite (in-process PostgreSQL, Apache-2.0, pinned) through the
same `SqlRunner` interface (`pgliteRunner`); a real host uses `pgRunner`
or `connectPg` (the `pg` package, MIT, pinned). `openPgHost` leaves the
runner open: whoever opened it closes it.

## Schema

Plain SQL files in `sql/`, applied in order, each once; the table
`schema_migrations` says which. Two processes starting together wait on
a lock, so a file is never applied twice.

- `records`: one row for each record: `client`, `collection`, `key`,
  `version` in columns; the record as JSON text (key order kept); for
  actions and media jobs the unique key, state, due and lease times.
  Indexes: the primary key, the unique key, the due actions, the client.
- `run_leases`, `invoice_numbers`: the run lease of a client for a
  purpose; the invoice numbers of all clients.
- `audit_entries`, `audit_heads`: the trail, and where each trail got to.
  A trigger makes the database itself refuse an update, a delete or a
  truncate of an entry.
- `files`, `file_pieces`: a row for each file; its bytes in 1 MiB pieces
  when kept in the database.
- `id_counter`: blocks of ids taken by each process.

## How each promise is kept

- **A client's rows are apart.** Every statement is in the table in
  `src/stmts.ts`; a client statement is run only through `forClient`,
  which puts the client first in the parameters. A statement with no
  client cannot be made (`forClient` throws); the only statements that
  look across clients are the operator view, the invoice numbers, the
  ids and the schema's own. `tests/scope.test.ts` proves it.
- **One lock for one client.** Every write, and every transaction, takes
  `pg_advisory_xact_lock` on a key made from the client's id: writers of
  one client wait for each other and for nobody else. A lock key is a
  64-bit hash, so in theory two clients could share one and wait on each
  other; they could never see each other's rows.
- **A transaction** is one database transaction; a step that throws,
  refuses or runs too long (`transactionMs`, 5 s) is rolled back, and
  its handle is dead afterwards. A step that calls the outer store gets
  `reentrant`.
- **Leases on due actions** are decided under the client's lock. **Run
  leases** are one statement each (`insert .. on conflict .. where
  expired or same owner`), so two connections cannot both win.
  **Invoice numbers** are issued under one lock, in a transaction.
- **Audit** appends take a lock for the client's trail; a second append
  with one idempotency key answers the first.
- **Ids** come in blocks of 1,000 from the database, so two processes
  never give one id twice (those of two processes are not in order;
  a block not used is lost). A run needing over 500 ids without one
  pause could outrun the next block and throws.

## Files

The bytes sit behind `BlobStore` (`src/blobs.ts`), in two forms:

- `dbBlobs`: in the database, in pieces, sent as base64 text (about 15
  times faster than a byte array in PGlite). For tests and small hosts.
- `objectBlobs`: an object store that speaks the S3 interface, written
  from AWS's public pages (read on 2026-12-06; the addresses are at the
  top of `src/sigv4.ts` and `src/blobs-object.ts`). Path-style
  addresses, requests signed with Signature Version 4. The keys come
  through the Secrets port (`keysFromSecrets`, by names the host
  chooses) and go out only in the `Authorization` header
  (`AWS4-HMAC-SHA256 Credential=<id>/<date>/<region>/s3/aws4_request,
  SignedHeaders=.., Signature=..`), never in an address. With no key,
  a call refuses `invalid-input` with "not-connected" and the missing
  secret's name (Files has no `not-connected` code, and a port may not
  change). What the store answers is passed on as data, shortened, with
  the keys cut out.

Limits are the port's. A file whose bytes no longer match the hash in
its name reads as not found. Public addresses are in memory, as on disk.

## Where it differs from the host on disk

- Several processes may open one database; the disk host takes the
  folder alone.
- The host keeps no journal: nothing to replay or to cut off. A write
  is kept when its transaction commits.
- A read does not wait for a running transaction of its client; it sees
  what was committed. (In PGlite, one connection, it does wait.)
- In PGlite a service that appends to the audit inside a Store step
  joins that transaction (one connection can do no other); on real
  connections the entry is its own and stays if the step is undone, as
  with the in-memory and disk hosts. The pool needs two connections.
- The test hands of the audit (`test.audit.tamper`) are not offered;
  `tests/schema.test.ts` changes rows with the trigger off, which the
  trail's check then shows.
- Ids and leases are durable across restarts (the disk host loses its
  leases and keeps an exact id count).

## Tests

`npm test` here (PGlite). `shared.test.ts` runs the in-memory host's
Store, Audit and Files contract suites unchanged; `object.test.ts` runs
the Files suite again on the object form with a scripted store;
`restart.test.ts` reopens, and finishes a stopped orchestrator walk;
`races.test.ts` has two hosts at once.

True concurrency between connections is not proved in-process (one
connection takes turns). The live proof does:
`MARKETING_PG_LIVE=1 MARKETING_PG_URL=postgres://.. npm test` runs
`live.test.ts`: the contract suites on a real database (a schema for
each test, dropped afterwards), and the races on two pools, including
two connections racing 40 times for one lease.
