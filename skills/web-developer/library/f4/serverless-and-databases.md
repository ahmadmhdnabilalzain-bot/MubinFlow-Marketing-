# Serverless functions, databases and row-level security

Verified: 2026-12-13 (Cloudflare, Supabase, PostgreSQL pages read).

Use when: a site needs small server code (a form handler, a price
lookup, a webhook receiver) or a small database (bookings, leads, a
catalogue) and the choice is a function, a managed database or a
server. Not for: payments rules (see [UAE commerce](../../frameworks/gulf-commerce.md)),
cache rules (see [server-side and dedup](../../frameworks/server-side-and-dedup.md)).

Map: functions from "Functions"; data from "Choosing a database";
safety from "Row-level security"; speed from "Indexes and queries";
the choice from "Choosing".

## Functions

- Rule: a function is a short, stateless request handler; anything it
  needs to remember lives in a database, a queue or a cache. [judgment]
- Know the limits of the platform you pick. Cloudflare Workers
  documents per-request CPU time, memory (128 MB per isolate), and
  size limits. On the page read, the free plan allows 10 ms of CPU
  per request and the paid plan 30 seconds by default, up to 5
  minutes; the page says the average Worker uses about 2.2 ms. Check
  the live page before sizing heavy work. [S5447]
- Starting point: form handler, webhook receiver, a signed URL maker,
  a proxy that adds a secret key. Keep each under about 100 lines and
  one job.
- Cold starts: isolates on edge platforms start fast; container-based
  functions in a distant region can add hundreds of milliseconds to the
  first call (measure, do not assume). Region matters for UAE visitors:
  pick the nearest region the client's data rules allow. [judgment]
- Trap: a function that loops over a large table or calls five APIs in
  series. Move it to a queue worker with retries.
- Trap: secrets in the repository. Use the platform's secret store;
  rotate any key that reached a commit.
- Trap: CORS opened to `*` with credentials. List the exact origin.

## Choosing a database

- Rule: pick the smallest store that fits the shape of the data and
  who writes it. [judgment]
- SQL (PostgreSQL): fits relations, reports, money, bookings;
  transactions keep two writes together. The default for anything with
  money or a booking.
- SQLite on the edge (Cloudflare D1): fits read-heavy sites and small
  apps; D1 lists a maximum database size of 10 GB on the paid plan and
  500 MB on free, so check the page before committing a growing
  dataset. [S5446]
- A hosted Postgres with an API (Supabase and similar): fits a small
  team that wants auth, storage and a database together.
- Key-value or object storage: fits sessions, flags, uploads, caches;
  not for relations.
- A spreadsheet or Airtable-like base: fits a client who edits rows by
  hand and has under a few thousand records; no transactions, weak
  limits. Misfit: orders and personal data at scale.
- Personal data: collect the least; store phone numbers and IDs only
  if needed; keep a deletion path; the client decides the region and
  retention (see [consent and data layer](../../frameworks/consent-and-data-layer.md)).
  Guidance for marketers, not legal advice; confirm with the regulator
  or counsel before acting.

## Row-level security

- Rule: when a browser talks to the database through an API (Supabase,
  PostgREST), the database must enforce who sees which row. Turn on
  row level security for every table in an exposed schema and write a
  policy per action. [S5444]
- The `service_role` key bypasses row level security, so it stays on
  the server and never reaches a browser or a mobile build. [S5444]
- Starting point: `enable row level security`; policy for select where
  `auth.uid() = user_id`; separate insert, update and delete policies;
  an index on the column the policy checks.
- Trap: a table with no policy and RLS off is readable by anyone with
  the public key. Test as an anonymous caller and as user B reading
  user A's rows, and keep that test in CI.
- Trap: a view or function that runs as its owner and skips the
  policy. Check that views respect the caller.
- Trap: policies that join other tables run per row and are slow. Test
  with `explain`.

## Indexes and queries

- Rule: an index lets the database find rows without scanning the table;
  it speeds reads and costs a little on every write. [S5445]
- Starting point: index every foreign key, every column used in a policy
  or a frequent `where`, and the pair used in a common sort; check with
  `explain analyze` before and after. [judgment]
- Trap: `select *` from a wide table into a Client Component; select the
  columns needed.
- Trap: N+1 queries (one query per row in a list). Fetch the list and
  the related rows in two queries or a join.
- Trap: offset pagination on a big table is slow at depth; page by a
  stable key (`where id > last`).
- Migrations: every schema change is a numbered, reviewed file run by CI
  against a staging copy first; no clicking in the live console.
- Backups: say how often, where, who can restore and when the restore
  was last tried. A backup never restored is a hope. [judgment]

## Choosing

- A function plus a form tool: fits a lead form (no database owned by
  you). Misfit: anything you must query later.
- A function plus Postgres: fits bookings, quotes, a members list.
- Edge SQLite (D1): fits a read-heavy, small, fast site already on
  Cloudflare. Misfit: heavy concurrent writes or large data.
- Your own server: fits long-running jobs and special software; adds
  patching, monitoring and an on-call cost. Misfit: a client without
  an operator.
- No database: fits a brochure site. Do not add one for a contact form.

## Quality gate

Done when each function does one job with a timeout and logs; secrets
come from a store; every exposed table has row level security and a
cross-user test; migrations are files run through CI; a restore has
been tried and dated; and the personal data collected is listed with
its retention.
