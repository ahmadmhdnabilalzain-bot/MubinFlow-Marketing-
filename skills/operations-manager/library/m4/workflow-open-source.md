# Workflow automation: Activepieces and n8n, read for licence

Verified: 2026-12-14

Read before building an automation service for clients, or when the
agency chooses between the two tools for its own use. The n8n settings
(credentials, execution data, error flow, webhooks) are already in
[n8n settings](../g12/workflow-n8n-settings.md); this file adds the
licence reading and Activepieces. Nothing is adopted; a server or paid
plan needs the owner.

## Is it open source

- Activepieces: yes for the Community edition. Everything outside the
  `packages/ee/` and `packages/server/api/src/app/ee` folders is under
  the MIT licence; those folders are under a separate enterprise licence
  that requires a subscription agreement and the right number of seats
  [S10369][S10370]. The README calls the community edition open source
  [S10371].
- n8n: no. The README says "fair-code" under the Sustainable Use License
  and an Enterprise License [S10373]. The licence text: use or change
  "only for your own internal business purposes or for non-commercial or
  personal use"; passing it on only free of charge for non-commercial
  purposes; files with `.ee.` in the name need an enterprise licence
  [S10372]. So: the agency's own internal automations are inside what was
  read; a hosted automation service sold to clients is outside it.
  The agency's counsel reads the full text before any client use.

## Activepieces: self-host needs and settings

Read from the vendor's Docker guide and example environment file
[S10375][S10376]:

- Docker Compose v2 with PostgreSQL and Redis, four containers; at
  least 2 vCPU and 4 GB of RAM. Installs by a one-line script or by hand
  with the compose file.
- `AP_ENCRYPTION_KEY`, `AP_JWT_SECRET` and `AP_POSTGRES_PASSWORD` must
  have values. The helper script leaves them blank and still reports
  success if `openssl` is missing; check them. Store the encryption key
  apart from the database: lose it and stored connections are
  unreadable [unverified for this tool; true of its design].
- The example file ships `AP_EXECUTION_MODE=UNSANDBOXED`, so code steps
  run without a sandbox. For a server that holds client credentials,
  change it to a sandboxed mode as the guide says for the enterprise
  edition [S10375].
- `AP_TELEMETRY_ENABLED=true` by default; set it false [judgment]. The
  templates source points to the vendor's cloud address [S10376].
- `AP_FRONTEND_URL` is your public URL; the worker needs its own value
  in the compose file [S10375].
- The first account created becomes the platform administrator; there is
  no default password [S10375]. Create it at once, behind HTTPS.
- The worker is set to 5 replicas in the example; lower it on a small
  server [S10375].
- Pieces: 280 or more are also exposed as MCP tools for models, and 200
  or more integrations exist [S10371]; check the pieces you need
  before choosing.
- Data location: the PostgreSQL volume and the Redis volume on your
  server. Back up the database; test the restore.
- Arabic and right to left: an Arabic translation file exists in the
  front-end locales folder [S10377]. Layout not tested.

## Playbook: choose a workflow tool for a client service

Advice only: not a service we sell. Do not offer a client an automation
service; use this for the agency's own flows.

Trigger: a client asks for an automation the platform does not cover.

1. Write the flow in one sentence and list the apps it touches.
2. Is the service for the agency or for the client's business? If for
   a client, rule out n8n unless counsel reads its licence differently.
3. Check each app has a piece or an HTTP step; check the credential
   scope it needs.
4. Build in a scratch workspace; replay one failure; export the flow.
5. Write the run book: owner, alert, how to pause, how to remove the
   client's credentials.

Quality gate: licence read and dated; credentials scoped and stored in
the tool's store; error alert tested; flow exported to git; offboarding
step written.

## Trap

An automation that copies client personal data through a third-party
step with telemetry or a template fetch on. Read what leaves the server.

## Choosing

- Activepieces fits an agency that wants a free community build under
  MIT for its own flows, many ready pieces and a sandboxed code step. It does
  not fit if the needed feature is in an `ee` folder and nobody will pay
  (needs the owner).
- n8n fits the agency's own internal automations and a team that knows
  it. It does not fit a service resold or hosted for clients, because its
  licence is not open source and limits use to internal business.
- Code (a small script with tests) fits anything with business rules or
  heavy data; why not a workflow tool: it cannot be unit-tested.
- Near alternative: Zapier or Make, paid; it needs the owner.
