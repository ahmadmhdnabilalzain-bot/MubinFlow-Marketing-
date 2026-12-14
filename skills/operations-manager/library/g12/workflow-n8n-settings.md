# Workflow tools: n8n settings and alternatives

Verified: 2026-12-14

Read before running an automation tool that holds client credentials.
Not legal advice.

## Licence first

n8n's source is under the Sustainable Use License, not an open-source
licence; files marked .ee. need an enterprise licence [S6706]. Read the
licence for what internal use allows before building a client service
on it; selling access to it is the usual limit. [unverified] Record the
licence in the [vendor register](vendor-risk-register.md). If the
terms do not fit, choose a tool whose licence is open source after
reading it the same way. Paid cloud plans need the owner.

## Settings that matter (check names against the version's docs)

- Run behind HTTPS and sign-in; set an encryption key for stored
  credentials and back it up apart from the database, since losing it
  makes credentials unreadable. [unverified]
- Turn off public sign-up; one owner account plus role-based users.
- Credentials in the tool's store, not in node fields; scope each to
  least permission.
- Execution data: keep failed runs 30 days and successes 7, prune
  daily, so client payloads do not pile up [judgment].
- Error workflow: every workflow sends failures to one alert flow.
- Webhooks: secret token or signature check on every incoming one.
- Timeouts, retry (3 tries with back-off) and a concurrency limit per
  workflow so one loop cannot flood a client's API.
- Export workflows to git as JSON on every change; review diffs.

Trap: a workflow that holds a client's live key in a node field and
is copied to another client's folder. Credentials stay in the store.

## Choosing

- Workflow tool for glue between apps with human-readable steps; code
  for anything with business logic, tests or heavy data. Why not
  workflow tools for everything: they cannot be tested like code.
- Self-host: fits control over credentials. Not without backups.
