# @payroll/marketing-host-prod (phase 6, part H)

One production host. One function builds it from one configuration;
one command each starts the application, the workers and the
migrations. Nothing here deploys anything.

```ts
import { buildHost, parseConfig } from "@payroll/marketing-host-prod";
const c = parseConfig(JSON.parse(readFileSync("host.json", "utf8")));
if (!c.ok) throw new Error(c.message);
const r = await buildHost(c.config);        // env and database from the
if (!r.ok) throw new Error(r.message);      // variables the file names
const host = r.host;                        // see "What the host is"
```

## The configuration is data (`src/config.ts`)

A zod type, strict: a field it does not know is refused. It names the
database (the variable that holds its address), the object store (or
the database for bytes), which connectors and vendors are on, the
NAMES of their secrets and the variable that holds each value, the
table of kinds with their priorities and caps, the queue's settings,
the notifier and the health ports. The value of a secret is never in
it. `deploy/example-config.json` and `deploy/example.env` show one.

## What the host is (`ProdHost`)

The shape of the memory host (`ports`, `capabilities`, `ids`), so the
pilot's and the application's kits take it, and:

- `ports.connector`: a registry by platform (`src/registry.ts`). Meta,
  TikTok, YouTube, Google Business Profile, LinkedIn, Snapchat and X
  each when on and its application's secrets are stored. A platform
  whose connector is off or has no secret is answered `not-linked`
  with "not connected: ..." and the part named. The demonstration
  connector is never behind it. E-mail and WhatsApp are not platforms:
  `host.vendors.email` and `host.vendors.whatsapp`, their own ports.
- Every connector is given one ledger service (`src/ledger.ts`): what
  each idempotency key has done is a record of the Store, taken by one
  conditional write, so a connector acts once however many processes
  share the Store. The six connectors that kept a plain get and put
  now take Meta's atomic `claim` (optional on the interface; the
  in-memory ledger has it too).
- Every connector's `check` is the delivery profiles' checker
  (`src/check.ts`): a file off its platform's profile is refused
  before any upload, in the profile's words.
- `ports.secrets`: the operator's keys are sealed at start from the
  variables the file names and stay in each process's memory; clients'
  tokens are sealed in the database (AES-256-GCM, a key derived from
  `MARKETING_SECRETS_KEY` and the client) so the worker can open what
  the application sealed at sign-in. Without that key the part reads
  "not connected" and tokens stay in one process.
- `ports.files` (bytes in the database or in an object store that
  speaks S3), `ports.publicFigures` (Meta's own, the data provider and
  Google, routed), `ports.media` (the studio's renders, and every
  generating provider that is on), `ports.runner` (every run is a unit
  of the queue; the call waits for it), `ports.site`.
- `queue`: `enqueue`, the table of kinds, the handlers. `alerts`: the
  health port over the queue's tables and the cost records, a durable
  alert book and the notifier. `vendors.pay()`: Stripe when its
  secrets open, scripted otherwise (Stripe is the only provider, LEDGER
  4rj). `finishing`,
  `brandKit`.
- Round 35 (HW1). `terms`: the service terms in force; the operator
  sets them, and `hostServices(h).billing` refuses a paid service order
  (`no-terms`) until they are set. `site`: the deploy options of
  `site-deploy` and the purposes `site-host` and `site-integration`
  (open for one call each); on only with `site.on` and the staging
  login's two secrets, else the report names the missing one.
  `vendors.firstShot` is the one gate of every paid call, given the
  rule table, the clients' asset locks (`vendors.locks`) and the best
  route of each kind. Before each walk the host looks at the client's
  brief; an answer that replaced an assumed field names, by
  `marketingAssumptionReopens`, the documents to make again.
- `report()`: every part as `on`, `off` or `not-connected`, with why.
  The operator's health screen shows it as it is.

## Finishing, the operator and the studies

- `host.finishing`: the final engine is the professional one the
  configuration names (`finishing.final`: Blender by default, on when
  its Python is on the machine, else "not connected" naming
  `packages/studio/three-d/scripts/install-blender.sh`; Resolve only
  where `HostDeps.finishing.resolve` gives a session). The FFmpeg draft
  engine answers drafts and stills only; `finishing.render("final", ...)`
  never uses it and a deliverable asked of it is refused.
- `host.operator` (`src/operator.ts`): the settings are read from the
  Store, the fixture being the first seed only; one service changes the
  settings (study fee, ...), a client's daily budget, the
  vendors' limits and the model cost rows. Only an operator may, and
  each change is an entry in the operator's audit trail.
- `src/study.ts`: the weekly trend watch is one `agent-run` unit for the
  social media manager, once for the week; the rivals' study builds the field
  library's record on Google's maps source (when Google is on) and keeps
  it for the quarter.
- The email and WhatsApp ledgers read by key only (one record for each
  person and Gulf day, items in their send's record): no scan of a
  client's ledger.

## The walk, the budget and the tools' parts

- A walk needs an opened client (`host.openClient`: the switch, a copy
  of the operator's tables) and a priced one (the operator has set a
  cost table: the fixture's figures are a demonstration and price no
  real client). A walk that is refused says which.
- The day's budget is `queue.dailyBudgetMicros`, handed to the workers;
  a run reserves `queue.runCeilingMicros` (data). A unit over the
  budget is held for the operator, never failed, and the walk waits
  with its task as it was; an alert is raised once (health reads the
  client as at its whole budget); the operator's release, a raised
  budget or the next Gulf day lets it run (`src/budget.ts`).
- Capability rows follow every link and unlink (`src/capabilities.ts`):
  the port's `link`, a sign-in's completion and renewal inside the
  connector, and every `unlink`. They are each connector's own, with the
  quota its pages state (X 100 posts an hour for an account, restated
  from 100 in 15 minutes; TikTok about 15 a day; LinkedIn 100 calls a day
  for a member; Google Business Profile 10 edits a minute for a profile;
  YouTube's 100 uploads a day is the project's). Where the pages state no
  account quota (YouTube, Snapchat, Instagram, Facebook) the operator's
  limit (`operator.platformLimit`) is written as a row that says it is
  the operator's; with neither, the worker holds the action
  (`no-limit-known`).
- The tools' parts are real (`src/tool-parts.ts`): the brand kit (kept
  files; refusal `kit-refused` with the package's reasons), the senders
  of email and WhatsApp (consent read from the Store's people port; email
  needs `email.sending` and `app.origin`), finishing through the finish
  runner with its jobs in the database (`src/finish-jobs.ts`), the page
  speed test when Google is on.

## Units

Every agent run, due action, daily read, post read, alarm pass, alert
pass, renewal of a connector's grant and payment call-back is a unit
(`src/handlers.ts`). The vendor limits and budgets of the queue bind
them. A handler that finds a part not connected ends its unit as
done, with that note: a part that is off is a state, not a failure.

## Commands

```
pnpm --filter @payroll/marketing-host-prod migrate <config.json>
pnpm --filter @payroll/marketing-host-prod app     <config.json>
pnpm --filter @payroll/marketing-host-prod worker  <config.json>
docker compose -f packages/host-prod/deploy/compose.yaml up   # local
```

`migrate` applies, in order and once, the host's schema, the queue's,
this package's and the row-level rules (safe from two processes).
`app` builds the host, serves `GET /health` on `health.appPort` and,
when `MARKETING_APP_COMMAND` is set, runs that command (the
application) with `MARKETING_HOST=prod` and `MARKETING_HOST_CONFIG`.
`worker` serves `GET /health` on `health.workerPort` and runs the
queue's workers and the worker service until SIGINT or SIGTERM; any
number may run at once.

## Proof (`tests/`)

The host builds on an in-process PostgreSQL with every part scripted;
the report lists every part; X acts once across two hosts on one
database; a unit past a vendor limit is put back; one client reads
no other's rows, files, secrets or ledger entries. A live proof on
real connections is `MARKETING_HOST_LIVE=1 MARKETING_PG_URL=...`.

## What it does not do

See the report of the unit: the Secrets port for the operator's own
keys is memory by design; the payment call-back is applied by the
application's sign-up service (`HostDeps.callback`); the trend watch
and the rivals' study still answer "not connected" (their units are
not joined); a professional finishing engine needs a machine and a
licence this build does not hold.

## Booking and shop

`commerce-*.ts`: the public doors at `/site/<client>/` (`book`, `shop`),
the client's settings (`host_kv`), mail through the outbox, the client's
list (`/client/commerce` in the app) and the runner step
`commerce-release`. Live run on a real PostgreSQL:
`MARKETING_PG_URL=... node --import tsx scripts/commerce-live.ts`.
