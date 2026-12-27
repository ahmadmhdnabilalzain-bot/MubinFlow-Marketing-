# Deploy runbook (prepared 20 December 2026; nothing is deployed)

Written by the w-deploy-ready unit for the launch planned for
Wednesday 23 December 2026. It deploys nothing and creates no account.
Every item is marked **ready** (proved here or fixed in code) or
**missing** (the owner or the lead must supply it). Names and purposes
only: no value of any secret is written here, and none belongs here.
No claim of compliance or certification is made.

Proof of the build and the smoke: `docs/verification/w-deploy-ready.txt`.

## 1. Summary

- Production build from a clean install: **ready** (one fix, section 3).
- `next start` smoke, English and Arabic, five pages: **ready**.
- Host: **missing**. The repository names no hosting vendor (section 2).
- Database (PostgreSQL) and object store: **missing**, not provisioned.
- Sign-in (Supabase project and its two settings): **missing**.
- Sign-up e-mail: **missing and blocking**. In production, sign-up
  stops with "Sign-up has no real e-mail provider wired yet" (4).
- Stripe keys, webhook and the invoice issuer's details: **missing**.
- Worker (queue and runner): **ready in code**, no process is running.
- Domain, TLS and the `/marketing` route on the main site: **missing**.
- Rollback: **ready** as a procedure (section 11); no release exists yet.

## 2. The host the code is set up for

The code is set up for **one self-run production host: a Node 22 process
for the web app, one or more Node worker processes, PostgreSQL, and an
S3-compatible object store**. It is not set up for a platform that runs
only serverless functions. Evidence:

- `packages/host-prod/README.md`: "One production host. One function
  builds it from one configuration; one command each starts the
  application, the workers and the migrations. Nothing here deploys
  anything." Commands `migrate`, `app`, `worker` (all `tsx`).
- `packages/host-prod/deploy/compose.yaml`: PostgreSQL 17 and an
  S3-compatible store (MinIO), marked local use only.
- `docs/deploy/runner.md`: the runner ticks by the clock; "any number
  of hosts may run it at once over one database".
- `apps/web/package.json`: `start` is `NODE_OPTIONS=--import=tsx
  next start`; the sign-up code loads TypeScript files at run time.
- `apps/web/src/server/signup-world.ts` reads `packages/signup/texts`
  by a path relative to the working directory (`../../packages`), so
  the app runs from `apps/web` inside the whole repository checkout.
  A standalone or functions-only bundle does not carry those files.
- No `render.yaml`, no `vercel.json`, no Dockerfile for the web app, no
  CI deploy file exists. `docs/plan/cost-audit.md` mentions Vercel and
  Netlify only as places for clients' own sites, not for this app.
- The app is served at the same origin as the main product, under
  `/marketing` (`docs/link/mubinflow.md`, `docs/link/start-button.md`).

Consequences, all **missing** until the owner or lead decides:

- A machine or service that runs long-lived Node 22 processes, with
  devDependencies installed (`tsx` is needed at run time), pnpm 10.28,
  and the whole repository checked out.
- A Dockerfile or process manager entry for the app and for the worker
  (neither exists). The lead may add one; this unit did not.
- Chromium on the machine for the parts that render pages
  (`MARKETING_CHROMIUM`, `MARKETING_STUDIO_CHROMIUM`, `CHROMIUM_PATH`).

## 3. Build and start (proved)

From a clean checkout (no `node_modules`):

    pnpm install --frozen-lockfile
    pnpm --filter @payroll/marketing-web build
    cd apps/web && pnpm start -p 3000    # next start, with tsx

- Build result: exit 0, 25 static pages generated, 32 warnings of
  "dynamic filesystem access causes tracing of the whole project"
  (not errors; they mean the output is not a small standalone bundle).
- **Fix made** (`apps/web/next.config.ts`): the build failed because
  Turbopack tried to bundle `esbuild` (reached through the finishing
  page, `packages/studio`). `esbuild` is now in `serverExternalPackages`,
  so Node loads it as it is. `tsc --noEmit` is clean after it.
- The base path is fixed at build time. `MARKETING_BASE_PATH` must be
  the same value at build and at start; the default is `/marketing`.
  Every address below therefore begins with `/marketing`.
- Do not set `MARKETING_AUTH=scripted` or `MARKETING_DEV_SIGNIN=1` in
  production: the app refuses to start its configuration with them.
- Port: `next start -p <port>`; behind the proxy of section 9.

## 3b. Python packages and fonts the machine installs

The reframe step and the captions need Python packages, and the studio
needs its fonts. None of these come with `pnpm install`; a machine
without them says so in words and the part is "not connected". Install
them in one virtual environment on the machine, then point the
variables at it:

    P=/opt/marketing-py/bin
    python3 -m venv /opt/marketing-py
    $P/pip install -r tools/py/requirements.txt
    $P/pip install -r packages/captions/py/requirements.txt
    $P/pip install -r packages/video-tools/py/requirements.txt
    pnpm --filter @payroll/marketing-studio assets

- Install the three files one after another, as above, never in one
  `pip install -r a -r b -r c`: the captions and video-tools files pin
  different `pytest` versions, so a single command stops with
  `ResolutionImpossible`. (pytest is for their tests only.)
- `tools/py/requirements.txt`: `opencv-python-headless` (the reframe
  step, `REFRAME_PYTHON`) and `pysubs2` (the caption writer).
- `packages/captions/py/requirements.txt`: the speech job
  (`CAPTIONS_PYTHON`). `packages/video-tools/py/requirements.txt`: the
  shot, beat and face tools (`VIDEO_TOOLS_PYTHON`).
- Set `REFRAME_PYTHON`, `CAPTIONS_PYTHON` and `VIDEO_TOOLS_PYTHON` to
  `$P/python`.
- The last command fetches the studio's fonts into
  `packages/studio/assets`; run it on every fresh checkout.
- `tools/reframe.test.mjs` and `tools/captions-wiring.test.mjs` name
  the missing package or the unfetched fonts before they run.

## 3c. The knowledge search (runtime, models, index)

The image of `packages/host-prod/deploy/Dockerfile` does all of this. On
a machine set up by hand:

    python3 -m venv /opt/rerank/venv
    /opt/rerank/venv/bin/pip install -r tools/rerank-requirements.txt \
      -c packages/host-prod/deploy/rerank-constraints.txt
    export RERANK_PYTHON=/opt/rerank/venv/bin/python HF_HOME=/opt/rerank/hf
    $RERANK_PYTHON tools/rerank.py --prefetch
    $RERANK_PYTHON tools/embed.py --prefetch
    node tools/build-embeddings.mjs

- The models are free and local; no key and no paid call. Each file is
  pinned by revision and SHA-256 (`tools/model_pins.py`); a file that
  does not match is refused.
- The index takes about 30 minutes on four cores and 40 MB
  (`lab/private/embeddings/`, not committed). Run the last command again
  after any change to a knowledge pack; only changed text is embedded.
- Set `HF_HUB_OFFLINE=1` for the running processes.
- Check: `GET /health` on the app and on the worker lists the part
  `knowledge-search` as `on`. When anything is missing it is
  `not-connected`, `degraded` is true and the note says what; do not take
  orders until it is `on`. The same line is logged at start.

## 4. Environment of the web app

Status is **ready** where the code is complete and the value is only the
operator's to give, **missing** where something must still be made.

Chooses the host (one of two):

- `MARKETING_HOST`: `prod` for production (default `file`, a folder
  host for development and demonstrations). **ready**
- `MARKETING_HOST_CONFIG`: path of the production host's configuration
  file (data, section 5). Needed when `MARKETING_HOST=prod`. **missing**
  (no production file exists; `packages/host-prod/deploy/
  example-config.json` is a local example only)
- `MARKETING_RUN_FOLDER`: run folder of the `file` host. Not for
  production.

Sign-in and addresses:

- `SUPABASE_URL`, `SUPABASE_ANON_KEY`: the sign-in provider. Without
  both, `/sign-in` says "Sign-in is not yet connected". **missing**
  (no Supabase project is configured; account creation is the owner's)
- `APP_ORIGIN`: the public address, used in e-mail links, for example
  `https://www.mubinflow.ae`. Default is localhost. **missing**
- `MARKETING_BASE_PATH`: `/marketing` (build and start). **ready**
- `MARKETING_OPERATOR_EMAILS`, `MARKETING_OWNER_EMAILS`: comma lists of
  the people who see the operator side and who sign orders. **missing**
- `MARKETING_TRUSTED_HOPS`: proxies in front of the app, for the
  client's address in rate limits (default 1). **ready**, set to match
  the real proxy chain.
- `MARKETING_STAGING_HOSTS`: hosts a private preview link may live on.
  **missing**
- `MARKETING_PREVIEW_FOLDER`, `MARKETING_PREVIEW_KEY`: the preview
  files and the key that opens them. **missing**

Sign-up and payments:

- `MARKETING_SIGNUP`: in production, sign-up refuses to work unless this
  is `scripted`, and the scripted e-mail proof sends nothing. Live check
  on the built app: submitting an address shows "Sign-up has no real
  e-mail provider wired yet: the scripted one is off in production."
  **missing and blocking**: a real e-mail provider for the sign-up code
  must be wired (`apps/web/src/server/signup.ts`, signup-world.ts).
  Do not set `scripted` to hide it: nobody would receive a code.
- `MARKETING_PAYMENTS`: `1` opens checkout, invoices and the pay
  call-back; off (404) in production unless `1` (LEDGER 4qq). **ready**
  With `1`, `MARKETING_SIGNUP=scripted` and no payment keys (for the
  production host: `vendors.stripe.on` false), the production web server
  says so and exits at start.
- `MARKETING_PRICES_FILE`: the owner's price table (default
  `packages/signup/texts/prices.json`). **missing** until the owner
  sets prices (4qq, 4qs).
- The invoice issuer (trade name, address, contact, tax number) is a
  placeholder in `apps/web/src/server/signup-world.ts` (`SUPPLIER`,
  `placeholder: true`). An invoice issued now shows placeholder text.
  **missing**: the owner's real details, then a code change.

Paths the app writes and reads (set to a persistent disk):

- `MF_JOBS_ROOT`: the jobs folder, where model calls are metered; every
  chat turn is refused without it. **ready**: the image's start script
  sets `/var/lib/marketing/jobs`; mount a volume there. On it: each
  job's folder, with its cost cap, its line for every model call
  (`usage.jsonl`), the refused calls and the work files. **Back it up**
  with the database: a lost folder loses what the job has spent. It is
  written by **one machine at a time**: never two hosts on one volume,
  and never a second copy of it in use. The compose file names the
  volume `jobs`.
- At a new release, **nothing here stops the old server first** (there
  is no deploy script): stop the old app, runner and workers, and see
  them exit, before starting the new ones.
- `MARKETING_ZIPS_DIR` and `MARKETING_BUILDS_DIR`: the delivered zips
  and the built sites. One program writes them and another reads them, so
  both take the same absolute path; nothing is guessed where it is unset.
  **ready**: the start script sets `/var/lib/marketing/zips` and
  `/var/lib/marketing/builds` and does not start on a folder it cannot
  write; mount a volume on each and back them up with the database.
- `MARKETING_SERVICE_FOLDER`, `MARKETING_PUSH_FILE`, `MF_REPO_ROOT`,
  `MARKETING_OPERATOR_CLIENT`. **missing**: choose the folders.
- `MARKETING_PAID_JOBS`: the record of paid renders not yet collected,
  so none is bought twice after a deploy. **ready**: the image sets it to
  `/var/lib/marketing/paid-jobs`; mount a volume there. A live host
  refuses paid renders without it.
- `MARKETING_SITE_HOST_IP`, `MARKETING_SITE_HOST_CNAME`: the address
  and name a client's own domain points at when the site is delivered
  by hosting. `MARKETING_OPERATIONS_EMAIL`: where the invitations go.
  **missing**
- `MARKETING_CHAT`: `on` switches the chats on. **missing**
- `MARKETING_SOCIAL`: `on` switches the social content order on.
  **missing**. Neither takes a model: the old `..._MODEL` names are not
  read, and a start that still has one says so in the log.
- `MARKETING_LIMITS`: leave unset in production (shared limits in the
  database); `memory` is for one process only. **ready**
- `MARKETING_BPY_PYTHON`, `MUBINFLOW_BPY_PYTHON`, `CHROMIUM_PATH`,
  `MARKETING_CHROMIUM`, `MARKETING_STUDIO_CHROMIUM`, `*_PYTHON`
  (arabic tools, captions, topics and others): paths to tools on the
  machine; each part says "not connected" without its tool. **missing**
  until the machine is chosen.

Never set in production (development and live-proof switches):
`MARKETING_AUTH`, `MARKETING_DEV_SIGNIN`, `MARKETING_CONNECT=scripted`,
`MARKETING_SIGNUP_DEMO_TIERS`, `MARKETING_PAY_SECRET`,
`MARKETING_TEST_NOW`, `MARKETING_*_LIVE`, `MARKETING_EVAL_LIVE`,
`MARKETING_OWNER_FIXTURE`.

## 5. The host configuration file and its secrets

`MARKETING_HOST_CONFIG` points at a strict JSON file (zod schema
`packages/host-prod/src/config.ts`; an unknown field is refused). It
holds data and the NAMES of secrets with the variable that carries each
value; the values come from the host's environment. Parts that are off
or lack a secret report "not connected" and nothing fails.

Always needed (**missing**, no value exists yet):

- `DATABASE_URL`: PostgreSQL address (the name the file's
  `database.urlEnv` gives).
- `MARKETING_SECRETS_KEY`: master key that seals clients' tokens in the
  database (AES-256-GCM). Lose it and sealed tokens cannot be read:
  keep a copy in the owner's vault. Never rotate it without a plan.
- Object store: `objects.kind` is `database` (bytes in PostgreSQL) or
  `s3`. For `s3` the file names the endpoint, bucket and region and two
  secrets (key id, secret key), for example `OBJECT_KEY_ID` and
  `OBJECT_SECRET`.

Per part, only when switched on:

- Stripe (`vendors.stripe`): a key secret and a webhook secret.
  **missing**. Stripe is the only provider (LEDGER 4rj).
- Agents' model (`vendors.model`): a key secret for the metered model
  interface. **missing**. Without it the agents do not run.
- E-mail sending (`email`): a key secret, sending domain and from
  address. **missing**. Needed for client e-mail, not for sign-up.
- Platforms (`connectors.*`): each of Meta, TikTok, YouTube, Google
  Business Profile, LinkedIn, Snapchat and X needs the operator's
  application id and secret. **missing**, each off until supplied.
- WhatsApp (`whatsapp`): token, app secret, verify token. **missing**
- Media (`vendors.media.google`, `fal`, `elevenlabs`, `runpod`),
  `vendors.publicProvider`, `vendors.google`, `vendors.zernio`
  (`live` stays false until the owner turns it on): each a key secret.
  **missing**, optional for launch.
- `site` (protected staging login: two secrets) and `notifier`
  (`webhook` needs a url secret). **missing**, optional.
- Budget: `queue.dailyBudgetMicros` (default 20,000,000, millionths of
  the cost unit) and `queue.runCeilingMicros` (5,000,000). **ready**;
  the owner should confirm the day's cost limit before launch.
- Web push: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`
  (all three or push is off). `SUPPORT_FORWARD_TO`: where support form
  entries go. **missing**

## 6. Database and migrations

- PostgreSQL 17 (the local file uses `postgres:17`). **missing**: no
  database is provisioned.
- Migrations are numbered SQL files applied in order, once, safe from
  two processes at the same time: `packages/host-pg/sql` 001 to 005
  (records, coordination, audit, files, ids), `packages/queue/sql/
  001_queue.sql`, `packages/host-prod/sql` 101 and 102 (host, secrets),
  then the row-level rules. **ready**
- Apply with, from the repository root:

      pnpm --filter @payroll/marketing-host-prod migrate <config.json>

  Run by hand, `migrate`, `worker` and `runner` each need
  `MF_JOBS_ROOT` set to the jobs folder, as an absolute path; without it
  they stop and name it. The image's start script sets it.

  Run it before the first start and before every release that adds a
  file. It has not been run against a real database by this unit.
- Row-level isolation is on (`database.isolation`): it needs the
  deployment's database roles. **missing**: roles are not created.
- Backups: **missing**. Turn on the database host's daily backup and
  point-in-time recovery before launch, and test one restore.

## 7. The worker and the clock

- `MF_JOBS_ROOT=<absolute jobs folder>` is set for both the worker and
  the runner, the same folder as the app's.
- `pnpm --filter @payroll/marketing-host-prod worker <config.json>`
  runs the queue's workers and the worker service until SIGINT or
  SIGTERM, with `GET /health` on `health.workerPort`. Run at least one,
  as a supervised process (restart on exit). Any number may run at once.
  **ready** in code; **missing**: the supervisor entry.
- The runner ticks by the clock (scheduler 10 minutes, jobs 5, notify 5,
  paid every minute, delivery 5; `docs/deploy/runner.md`). It starts
  with the `app` command; `MARKETING_RUNNER=off` stops it there. One
  slot runs once however many hosts run it.
- Alternatively the app is started by the host command, which runs the
  web app as its child with `MARKETING_HOST=prod`:

      pnpm --filter @payroll/marketing-host-prod app <config.json>
      (with MARKETING_APP_COMMAND set to the web start command)

  The web start command, exactly (the host runs it from
  `packages/host-prod`; a package manager in between keeps the server
  running after a stop):

      cd ../../apps/web && \
        NODE_OPTIONS="$NODE_OPTIONS --import=tsx" \
        exec node_modules/.bin/next start

  `GET /health` is on `health.appPort`. Watch both health addresses, and
  the web app's own `/health`: each answers 200 while it serves and names
  what stopped (a background half, or the chat desk that sends held
  replies); the team is alerted of it once.
- Quiet hours are 22:00 to 08:00 Gulf time: only "your site is live"
  goes out in them.

## 8. Stripe webhook

- Address: `POST https://<public host>/marketing/api/pay/callback`
  (route `apps/web/src/app/api/pay/callback/route.ts`; it sits under
  the base path). 200 for an event handled or not ours, 400 for one that
  is not signed, 404 while `MARKETING_PAYMENTS` is not `1`.
- The signature is `Stripe-Signature`, HMAC SHA-256 of `t.body`, with
  five minutes of tolerance; the raw body is verified before use
  (`packages/pay-stripe`). Do not put a body-parsing proxy in front.
- Events to send: `checkout.session.completed`,
  `checkout.session.async_payment_succeeded`,
  `checkout.session.async_payment_failed` and
  `checkout.session.expired` (the four the code reads,
  `packages/pay-stripe/src/index.ts`). A completed session that is not
  yet paid is answered 200 and ignored until the success event.
- Steps (owner): in the Stripe dashboard add the endpoint, copy its
  signing secret into the environment variable that the config's
  `vendors.stripe.webhookSecret` names, set the API key likewise, then
  send one test event and see `received: true`. Use test keys first.
  **missing**: no Stripe account or keys are connected here.
- A paid order starts its work through the queue (`website-order-start`,
  LEDGER 4rp) only if the worker of section 7 is running.

## 9. Domain and TLS

- The app lives at `https://www.mubinflow.ae/marketing`, the same
  origin as the main product. No separate domain or certificate is
  needed for the app itself; the main site's certificate covers it.
  **missing**: the route on the main site's proxy.
- Proxy rule: send every path `/marketing` and `/marketing/*` to the
  app, all methods, **keep the path as it is** (do not strip
  `/marketing`), pass `Host`, `Cookie`, `Accept-Language`,
  `X-Forwarded-*`. Do not cache `/marketing/*` except
  `/marketing/_next/static/*`. Serve `/marketing/sw.js` and
  `/marketing/manifest.webmanifest` from the app. Do not override the
  app's `Content-Security-Policy` (`docs/link/start-button.md`).
- The app sends HSTS (two years, includeSubDomains), `X-Frame-Options:
  DENY` and `noindex`; the proxy must keep them.
- If the app is first shown on its own address, set `APP_ORIGIN` to it
  and add a certificate for that name (managed or issued by the owner).
- Clients' own domains (site hosting) use `MARKETING_SITE_HOST_IP` or
  `MARKETING_SITE_HOST_CNAME`; those need a machine that serves sites.
  **missing**, separate from the app launch.

## 10. Smoke test after a deploy

    node tools/smoke-web.mjs https://<public host> --base /marketing

It loads `/`, `/sign-up`, `/support`, `/start` and `/sign-in` in
Chromium in English and Arabic (cookie `mf_locale`), and fails on any
5xx, console error, page error or failed request, on a wrong
direction, or on an Arabic page with no Arabic text. Signed out, `/`
and `/start` redirect to `/sign-in` and `/sign-up`; that is expected.
Last run on the built app (file host, empty run folder): 10 of 10 pass.

Then by hand, in this order: sign in (needs Supabase); a test sign-up
(needs the e-mail provider); a Stripe test payment and its webhook;
one order walk to its first concept; both health addresses answer.
The smoke does not cover any of these, and it has not seen a real
database, so a green smoke is not a launch decision.

## 11. Rollback

- Code: keep the previous release folder and switch back to it, then
  restart the app and the workers. Rollback is a pointer change; the
  base path and the proxy rule do not change.
- Database: migrations only add. Before a release that adds a file,
  take a backup; do not run a down step. If a release must be undone
  after a migration, restore the backup only for a bad migration, and
  accept the loss since the backup time.
- Payments: set `MARKETING_PAYMENTS=0` and restart. Checkout, invoices
  and the call-back answer 404 while Stripe retries events for days, so
  turn it back on after the fix and let Stripe resend.
- A bad worker: stop it (SIGTERM). Queued units wait; nothing is lost.
  To hold paid calls, lower `queue.dailyBudgetMicros` (a unit past the
  budget is held for the operator, never failed) and restart.
- Switch the whole app off: remove the `/marketing` proxy rule; the
  main site is unaffected.
- Never roll back `MARKETING_SECRETS_KEY`.

## 12. What is missing, in order of launch risk

1. Real sign-up e-mail provider (blocks every new client).
2. Sign-in provider: Supabase project, URL and key.
3. Host, PostgreSQL, object store, backups, and the roles for row-level
   isolation; the first `migrate`.
4. Production host configuration file and `MARKETING_SECRETS_KEY`.
5. Model key for the agents; the day's cost limit confirmed.
6. Stripe keys, webhook, the owner's price table, and the real invoice
   issuer (placeholder in code today).
7. Operator and owner e-mail lists; `APP_ORIGIN`; staging hosts.
8. Proxy rule for `/marketing`; the process supervisor entries.
9. Optional for launch: platforms, WhatsApp, media vendors, push.
