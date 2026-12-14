# Serverless functions, databases and row-level security

Verified: 2026-12-13 and again 2026-12-14 (Cloudflare Workers and D1
limits, Supabase row level security and PostgreSQL index pages read
again; S18907 to S18910).

Use when: a site needs small server code (a form handler, a price lookup, a
webhook receiver) or a small database (bookings, leads, a catalogue) and the
choice is a function, a managed database or a server. Not for: payments rules
(see [UAE commerce](../../frameworks/gulf-commerce.md)), cache rules (see
[server-side and dedup](../../frameworks/server-side-and-dedup.md)).

Map: functions from "Functions"; data from "Choosing a database";
safety from "Row-level security"; speed from "Indexes and queries";
the choice from "Choosing".

## Functions

- Rule: a function is a short, stateless request handler; anything it
  needs to remember lives in a database, a queue or a cache. [judgment]
- Know the limits of the platform you pick. Cloudflare Workers
  documents per-request CPU time, memory (128 MB per isolate), and
  size limits. Read 2026-12-14: Free allows 100,000 requests a day,
  10 ms of CPU per request and 50 subrequests; Paid has no request
  cap, 30 seconds of CPU by default (settable up to 5 minutes) and
  10,000 subrequests; both have 128 MB per isolate, 6 simultaneous
  outgoing connections and a 64 MiB Worker size. Waiting on fetch,
  KV or a database does not count as CPU time. The page says the
  average Worker uses about 2.2 ms and that heavier work (auth,
  server rendering, large payloads) is 10 to 20 ms. Going over
  returns error 1102 "Worker exceeded resource limits"; the fix is
  to stream bodies, keep big objects in KV, R2 or D1, or raise the
  CPU limit on Paid. Check the live page before sizing heavy
  work. [S5447][S18907]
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
  dataset. Read 2026-12-14: also 1 TB (Paid) or 5 GB (Free) a
  whole account, Time Travel recovery for 30 days on Paid and 7 on
  Free, 1000 queries per Worker invocation on Paid and 50 on Free,
  2 MB a row and 100 KB per SQL statement. D1 is built to scale out
  across many smaller databases (per tenant), not up. [S5446][S18908]
- A hosted Postgres with an API (Supabase and similar): fits a small
  team that wants auth, storage and a database together.
- Key-value or object storage: fits sessions, flags, uploads, caches;
  not for relations.
- A spreadsheet or Airtable-like base: fits a client who edits rows by
  hand and has under a few thousand records; no transactions, weak
  limits. Misfit: orders and personal data at scale.
- Personal data: collect the least; store phone numbers and IDs only if needed;
  keep a deletion path; the client decides the region and retention (see
  [consent and data layer](../../frameworks/consent-and-data-layer.md)).
  Guidance for marketers, not legal advice; confirm with the regulator or
  counsel before acting.

## Row-level security

- Rule: when a browser talks to the database through an API (Supabase,
  PostgREST), the database must enforce who sees which row. Turn on
  row level security for every table in an exposed schema and write a
  policy per action. [S5444]
- The `service_role` key bypasses row level security, so it stays on
  the server and never reaches a browser or a mobile build. [S5444]
- Grants come first, then policies. Supabase's page (updated 7
  December 2026) says a table in an exposed schema without RLS is
  readable and writable by any role with a grant; on projects that
  still grant `anon` and `authenticated` every privilege by default,
  revoke what the app does not use, because adding a policy does not
  take a grant back. A missing grant raises error 42501 before any
  policy runs, so check grants before changing a policy that should
  have allowed the request. [S18909]
- Write the policy as `(select auth.uid()) = user_id` so the call is
  evaluated once, not per row. `using` checks the existing row and
  `with check` the resulting row on update. [S18909]
- A policy `to anon using (true)` hands every signed-out visitor
  every row the grants reach; use it only for public data. An
  anonymous Supabase Auth user is not the `anon` role: it assumes
  `authenticated` and carries an `is_anonymous` claim. [S18909]
- Views bypass RLS by default (created as the `postgres` user, so
  security definer); a view over a protected table leaks the rows
  its policy withholds. Treat each view as a table. [S18909]
- The vendor procedure per table: enable RLS and set grants, one
  policy per operation, a `.sql` file under `supabase/tests/` that
  asserts allow and deny for select, insert, update and delete as
  `anon` and `authenticated`, then `supabase test db`. [S18909]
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
  it speeds reads and costs a little on every write (PostgreSQL
  manual, read 2026-12-14). [S5445][S18910]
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

- Choose by what breaks first: Workers CPU and subrequests (Free
  10 ms, 50) decide function size; D1 size and row size decide the
  store; grants and policies decide whether a browser may talk to
  the database at all. [judgment]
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
