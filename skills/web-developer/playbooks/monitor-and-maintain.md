# Playbook: monitor and maintain live sites

Verified: 2026-12-06

**Trigger**: a site goes live (set up once), then a recurring routine
and any alert.
**Inputs**: list of client sites with URLs, hosts, owners, risk level.
**Output**: a monitoring set-up, a weekly log, and incident notes.

## Set up monitoring

1. **Uptime**: check the home page, the main landing page and the
   checkout or form every minute or five minutes from outside the
   host; alert by email and WhatsApp to the operations-manager. Done
   when a deliberate outage test triggers the alert.
2. **Certificate expiry**: alert at 30 and 14 days. Public certificate
   lifetimes are shrinking: 200 days from 15 March 2026, 100 days from
   2027 and 47 days from 2029, per one secondary report of the
   industry ballot; automate renewal. [S114] Let's Encrypt issues
   90-day certificates. [S115]
3. **Domain expiry**: alert at 60 and 30 days.
4. **Errors**: server error log and a front-end error report for
   scripts; alert on a rise.
5. **Forms**: a daily synthetic submission to a test inbox, or a
   count alert when a form that usually gets leads gets none for 24
   hours (Daleel Home Care, dispatching).
6. **Tracking**: a daily count of key events against the seven-day
   average; alert at a drop over 40%. [judgment]
7. **Search Console**: crawl stats and Core Web Vitals reports.
   [S145][S146]

## Weekly routine (30 minutes per site)

1. Updates available: apply per [WordPress](wordpress-build-maintain.md)
   or [Shopify](shopify-store-setup.md) rules.
2. Broken links crawl; open each flagged link by hand before changing
   it (firewalls and login walls cause false reports).
3. Backup success and a restore sample monthly.
4. Form test and call button test.
5. Field vitals trend.
6. Security: failed logins, new admin users, file changes.
7. Log what you did and found.

## Incident procedure

1. **Confirm** from two places. Done when you know it is real.
2. **Classify**: down, degraded, or wrong content.
3. **Contain**: roll back the last change if there was one in the last
   24 hours ([rollback](../frameworks/staging-and-rollback.md));
   maintenance page with HTTP 503 and `Retry-After` if the site must
   be offline; send `no-store` so it is not cached. [S147]
4. **Tell** the operations-manager immediately for revenue paths;
   the account-manager informs the client.
5. **Fix** within [auto-fix limits](../frameworks/auto-fix-limits.md).
6. **Record**: cause, timeline, prevention. Done when a note exists
   within one working day.

## Decision points

- Expired certificate: renew at once (Tier 1, inside a mandate; else
  prepare it and tell the operations-manager) and fix the
  automation.
- Hacked site: take it offline (503), preserve logs, restore from a
  clean backup made before the intrusion, rotate every password and key,
  then patch the cause. Tell the operations-manager; the client
  decides on any notification duty (ask counsel). [judgment]
- Traffic spike from an ad: scale cache, check forms; tell the
  ppc-specialist if the site cannot hold.

## Failure modes

- Monitoring that checks only the home page.
- Alerts going to a mailbox nobody reads: test them.
- "Fixed" without finding the cause; recurrence at the next peak.

## Effort

Set-up: two hours. Care: 30 minutes weekly, plus incidents.
