# Status and uptime: Uptime Kuma and Gatus

Verified: 2026-12-14

Read when the agency must know that a client's site, a webhook or its
own tool is up before the client does, and when a client asks for a
status page. Nothing is adopted; a server and any paid alert channel
(SMS, voice) need the owner. The signals and alert rules are in
[ai run observability](../g12/ai-run-observability.md); this file holds
the two tools' own settings.

## Uptime Kuma

- Licence: MIT [S10364]. Self-hosted monitoring tool [S10365].
- Monitor types: HTTP(S), TCP, HTTP(S) keyword, HTTP(S) JSON query,
  WebSocket, ping, DNS record, push, Steam game server, Docker
  containers [S10365].
- Alerts: Telegram, Discord, Gotify, Slack, Pushover, email by SMTP and
  90 or more other services [S10365]. Also: multiple status pages that
  can be mapped to their own domains, a ping chart, proxy support and
  two-factor sign-in [S10365].
- Install: Docker Compose from the compose file in the repository, then
  the app listens on port 3001 on all interfaces [S10365]. Put it behind
  HTTPS and sign-in; do not leave port 3001 open to the internet.
  Network file systems such as NFS are not supported for its data
  folder; map a local directory or volume [S10365].
- Beware: the top search result "uptimekuma.co" is not the official
  site [S10365]. Install only from the repository's own guide.
- Arabic: an Arabic translation exists and the code lists Arabic
  (`ar-SY`) among its right-to-left languages, switching the interface
  direction [S10366][S10374]. Documented in code, not tested in a
  browser here. Check a status page title written in Arabic.
- Not run here: starting a server was not permitted in the work
  session, so the settings below are read from the README, not tested.

Settings that matter (names from the product; check the version):

- Interval 60 seconds for client sites, 20 for the platform's own
  health endpoint [judgment]; retries 2 before an alert, so one lost
  packet does not page.
- Keyword or JSON-query monitors for pages that return 200 with an
  error body.
- Certificate expiry notification on every HTTPS monitor, at 21 days and
  at 7 days [judgment].
- Push monitors for scheduled jobs: the job calls a URL on success; no
  call within the period is the alarm. Use for backups.
- Maintenance windows for planned work; one notification group per
  client; a status page per client with its own domain.
- Two-factor on; one admin; settings backed up with the data folder.

## Gatus

- Licence: Apache 2.0 [S10367]. Configuration is one YAML file that
  can live in git [S10368].
- Conditions are written per endpoint: `[STATUS] == 200`,
  `[RESPONSE_TIME] < 500`, `[CERTIFICATE_EXPIRATION] > 48h`
  (certificate lifetime left, units s, m, h) [S10368].
- Alerts: each alert has a failure threshold (failures in a row before
  it fires), a success threshold, a reminder interval and a
  send-on-resolved switch; providers include email, Slack, Discord,
  PagerDuty, Opsgenie, ntfy, Matrix and many more [S10368].
- Storage: memory by default, so history is lost on restart; `sqlite`
  with a path, or `postgres` with a connection URL, keeps it
  [S10368].
- Maintenance windows: start `hh:mm`, duration, time zone and days
  [S10368]; use the zone name `Asia/Dubai`.
- Built here: `go install github.com/TwiN/gatus/v5@latest` produced the
  binary. It was not started, for the same reason as above. Its
  Arabic interface support was not read.

## Which signals to watch for an AI agency

- Each client's public site and its form endpoint.
- The platform's health endpoint and its queue length.
- Webhook receivers: one request a minute with a known signature.
- Scheduled jobs (backup, restore drill) through push monitors.
- Model providers' status pages are not yours; watch your own calls'
  error rate instead.

## Trap

Monitoring from the same server that hosts the site. If it falls over,
the monitor goes with it and nobody is told. Run the monitor on a
second small server in another place, and watch the monitor itself with
a push check from outside.

## Choosing

- Uptime Kuma fits an agency that wants a screen to click through,
  per-client status pages and many alert channels in minutes. It does
  not fit configuration kept in git or review, or an agency that wants
  no admin account to protect.
- Gatus fits monitoring defined as code with explicit conditions
  (status, response time, certificate life) and review in a pull
  request. It does not fit a team that wants a graphical set-up or
  per-client public pages with domains.
- Near alternative: a paid uptime service. It fits when no second
  server exists and the owner approves the fee; why not by default: it
  costs money and the checks run from the vendor's places.
