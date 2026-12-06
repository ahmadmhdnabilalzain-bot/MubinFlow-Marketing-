# Phase 6, started early: the host on a real database

ROLE: WORKER

Branch `claude/p6-host-pg`. Time limit 180 minutes.
`docs/briefs/p-common.md` binds you (how you work, adapters,
checks, rules, report). Report to the lead (the session named in
your kickoff message).

Read first: `docs/briefs/p-common.md` and what it names; the ports
`store.ts`, `files.ts`, `audit.ts`, `collections.ts` in
`packages/marketing/src/marketing/ports/`; the whole of
`packages/host-file/` (the host on disk: its README, its source
and every test); the memory host's store in
`packages/marketing/src/marketing/memory/`;
`docs/briefs/s3-a2-host-on-disk.md`.

## Why

The client's app, the dashboard and many clients at once all need
the product's records in a real database. Today they live in
memory or in files on one disk.

## Goal

A new package `packages/host-pg` (`@payroll/marketing-host-pg`):
the Store, Files and Audit ports on PostgreSQL, behaving exactly as
the host on disk behaves, proved by the same tests.

## Decisions already made

1. **The same behaviour, proved by the same cases.** Every test
   of the host on disk that states a behaviour of a port
   (versions, keys used once, a transaction for one client, a
   lease, lists with a filter, an audit that cannot be rewritten)
   runs against this host too. Where the two differ, say so; do
   not weaken a case.
2. **Tests need no server**: an in-process PostgreSQL (PGlite,
   Apache-2.0, pinned) through one small interface for running
   SQL; the same interface is served by a real connection in the
   live proof. Say plainly which behaviours the in-process form
   cannot prove (true concurrency between connections) and prove
   those in the live proof.
3. **One schema, as plain SQL files applied in order**, with a
   table that says which have been applied. A record is stored as
   JSON with its collection, key, client and version in columns of
   their own and the indexes the ports' reads need.
4. **A client's rows are apart by construction**: every statement
   the package can send is bound to one client; there is no call
   that reads across clients except the operator's listed ones in
   the ports. A test shows that a statement with no client cannot
   be made through the package.
5. **A transaction for one client** takes a lock for that client
   only, so that two clients never wait on each other, and two
   writers of one client cannot both pass a check that only one
   may pass (the site viewer's count of looks is such a check).
6. **Files**: the bytes behind one small interface with two forms:
   in the database in pieces, for tests and small hosts; and an
   object store that speaks the S3 interface, written from its
   public description with a scripted seam. Limits as in the port.
7. **The live proof** (`MARKETING_PG_LIVE=1`, run by the lead):
   the connection string from the environment; the whole suite
   against a real database; two connections racing for one lease.

## Out of scope

Any change to a port; a table for daily figures (a later unit);
the pilot's use of this host except one option to choose it (off
by default); `HANDOVER.md`, `LEDGER.md`.
