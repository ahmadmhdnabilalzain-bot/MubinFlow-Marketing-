# Tools the Operations Manager runs

Verified: 2026-12-06

Limits and plan features change; re-read the linked page before
building an integration, and treat numbers here as of the date above.
For each tool: use, settings that matter, API capability, pitfalls.
The agency may use equivalents; the method carries over.

## Project tools

**Asana** (or Jira, Monday, ClickUp). Use: the task log, the source of
flow metrics.
- Settings: required custom fields (client, type, artifact id), a
  "started" rule, statuses that match the SOP, one project per client.
- API: tasks, projects and search; personal access tokens act as the
  user, service accounts need the top tier [S12]. Webhooks use a
  handshake and deliver at most once with no replay; Asana advises a
  polling fallback [S11]. Rate limit per token per minute is 150 on
  free and 1,500 on paid domains; search is 60 a minute; 429 carries
  Retry-After [S10]. Paging uses limit up to 100 and offset; an
  unpaged query truncates at about 1,000 objects [S10][S11].
- Pitfalls: webhooks alone miss events, so reconcile nightly; tokens
  tied to one person break when they leave: use a service account
  where available.

**Jira Cloud.** Use: cycle time from status transitions.
- API: JQL search through the newer search endpoint with token
  paging, and changelog endpoints for status history [S14]. Points
  quotas and per-second burst limits apply, and 429 carries
  Retry-After [S13]. Burst defaults: 100 a second for GET [S13].
- Pitfall: changelog volume; fetch only changed issues since last run.

## Time tracking

**Toggl Track.** Use: touch time for flow efficiency and utilisation.
- API v9: time entries filterable by modified-since [S15]. Quota per
  org per hour depends on plan (30 free, 240 starter, 600 premium)
  and a breach returns 402; a separate limiter returns 429 and asks
  for about one request a second [S15].
- **Harvest:** 100 requests per 15 seconds, reports 100 per 15
  minutes; every request needs a user-agent header [S21].
- Pitfall: time entries that omit the task id cannot be joined to the
  log; make the task id mandatory in the SOP.

## Password and access managers

**1Password** (or similar). Use: shared vaults per client, no shared
logins in chat.
- API: service accounts read items with limits (10,000 reads and
  1,000 writes an hour per token on the business tier; far less on
  family and team tiers) and a daily cap across service accounts
  [S16]. The events API returns audit events up to 120 days back for
  monitoring, and older versions stop in mid-2027 [S17].
- Pitfall: a service account token is a secret; store it in the
  runtime's secret store, scope it to one vault, never in a prompt.

**Google Workspace admin.** Use: users, groups, two-step verification.
The reports API gives login, Drive, admin and token activity for
audit [S22]; run a weekly check for new admins and external sharing.

## Automation platforms

**Zapier.** Use: simple trigger-action links. Run history shows
failed runs that can be replayed; it guarantees 60 days of data for
classic zaps [S18]. Held tasks wait for replay when a plan limit is
reached [S18]. Pitfall: silent plan limits stop runs; alert on
"held" status.

**n8n.** Use: self-hosted or cloud workflows with an API. The API has
keys and optional rate limits, off by default [S19]. A per-workflow
error workflow starts with the error trigger node and receives the
execution id, URL, message and last node [S20]. Use it to post every
failure to a monitored channel.

**Make.** Not verified for this pack: check its API reference and
execution retention before relying on it [unverified].

Common rules (see automation-management): one named owner and one
backup per automation, a service account, an error path, a log, a
kill switch, a test run before activation, exported config in the
change log.

## Cost dashboards

- Model spend: the provider's usage reporting and, for Claude Code,
  OpenTelemetry cost and token metrics by model and agent name [S27].
  Prices and limits come from the live pricing and rate-limit pages
  [S24][S25].
- Subscriptions: a spreadsheet or finance tool fed from card and bank
  statements; the inventory is the source of truth (see
  tool-governance).
- Build one monthly view: cost per client = tool cost allocated +
  model cost + freelancer cost; compare with retainer (see
  cost-control).
