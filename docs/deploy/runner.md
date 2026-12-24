# The production runner

One runner ticks everything that comes by the clock, with no person.
It starts with the host's `app` command (set `MARKETING_RUNNER=off` to
stop it there) and can also run on its own:

    marketing-host runner <config.json>

Any number of hosts may run it at once over one database. Each step has
a slot (a count of its own interval); a slot is taken by one conditional
insert into `host_kv` (area `runner`), so a step runs once for each slot
whatever the number of hosts. A step that fails is noted in the slot's
row and tried again at its next slot; it never stops the others.

## What it ticks

- `scheduler`, every 10 minutes: follow-up reminders; a reminder
  every 24 hours to a client who is silent (4rg); the 30-day close after
  payment; the 7-day issue mail (4rm); due live checks; the hand-over of
  queued client messages, each with a push beside it.
- `jobs`, every 5 minutes: the worker-service jobs table for every
  client: website orders now, the others as they are joined, with no
  special case.
- `notify-watch`, every 5 minutes: concepts ready, a question waiting,
  and the pushes held in the quiet hours.
- `paid`, every minute: a verified payment event put on its order, and
  that client's jobs taken up in the same tick (4rp). The payment work
  calls `recordVerifiedPayment(db, { client, order, event, at })` once
  it has verified the provider's event, and never before; nothing else
  marks an order paid (4qx).
- `delivery`, every 5 minutes: a built site of an approved order with no
  host is delivered as a zip with the set-up guides (4qt, 4rx), once for
  the job, and the client is told.
- The website order, inside `jobs` and `paid`: the order's file, the
  flow's own functions and the client's locked concept pick, joined at its
  lock (4rn), then the next step.
- Others, at their own pace: steps that other work hands in
  (`RunnerWiring.steps`), such as a seat's replies.

Quiet hours are 22:00 to 08:00 in the Gulf, read from the host's own
clock (the one a test moves). Only the news that a site is live goes
out in them: the e-mail waits in its queue and the push is held, and
both go at 08:00. The e-mail leaves the host as a row of the outbox
(`host_kv`, area `outbox`, one row for each message id) that the mail
sender takes; nothing is mailed from the runner.

## What it needs (the environment; values never go in the repository)

- `DATABASE_URL` (or the name the configuration gives): the database.
- `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`: the keys web
  push is signed with; the subject is an `https:` or `mailto:` address.
  Without all three, push is off: the bell and everything else run.
- `SUPPORT_FORWARD_TO`: where the support form's entries are forwarded
  (the support seat's own setting).
- `MARKETING_STAGING_HOSTS`: the hosts a private preview link may live
  on (the app's).
- `MARKETING_TRUSTED_HOPS`: how many proxies in front of the app are
  trusted for a client's address (the app's).
- `MARKETING_BASE_PATH`: the path the app is served under, for the links
  in a push.
- `MARKETING_BUILDS_DIR`, `MARKETING_HOST_IP`: where built sites are
  kept, and the address a live site must point at; without them no live
  check runs.
- `MF_CASE_SHEETS`: the folder of case sheet pictures, one folder a
  site, that the delivery's reviewer compares the work with. With none,
  or without `MF_JOBS_ROOT`, no zip is delivered and our team is told.
- `MARKETING_LOOK_CAP_USD`: the cap on that reviewer's paid calls (10).
- `MARKETING_ORDERS_DIR`: `<dir>/<client>/order.json`, the order files
  the order rules read; without it the order rules do not run, and the
  host's report says so by this name.
- `MAIL_PROVIDER_URL` (https), `MAIL_FROM`: where the client's e-mail
  is posted from the outbox. The provider's key is put on the request
  by the network proxy; none is held in code or files. Without both,
  nothing is sent, the rows stay queued, and the report says "mail not
  sent: no provider configured" with the number queued. Each message is
  sent once, retried five times with backoff, then reported as failed.
- `MAIL_PROVIDER=microsoft`, `MAIL_FROM` (the owner's mailbox address,
  set on the host, never committed), `MICROSOFT_MAIL_LINKED=yes`: the
  order service mail goes by Microsoft Graph `sendMail`; the proxy adds
  the token. Until the owner links the mailbox and the last variable is
  set, mail stays queued and the report says so.
- `MARKETING_RUNNER`: `off` keeps the runner out of the `app` command.
- `MARKETING_WORKER`: the `app` command also starts the worker, which
  runs queued agent work (paid, within the budgets); `off` keeps it out.

The app and the runner share the notification store (devices, the
bell, held pushes) in the same database, so a device saved by the web
app is told by the runner.

## Check it

`node --import tsx packages/host-prod/scripts/w-f2-run.ts` runs two
runners over one in-process PostgreSQL for a simulated three days and
writes `docs/verification/w-f2-run.txt`.
