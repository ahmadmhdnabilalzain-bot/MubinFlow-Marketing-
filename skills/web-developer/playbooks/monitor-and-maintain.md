# Playbook: monitor and maintain live sites

Verified: 2026-12-14 (certificate schedule read from the Baseline
Requirements; S18922).

**Trigger**: our own site goes live (set up once), then a recurring
routine and any alert.
**Inputs**: our own site's URLs, host, owners, risk level.
**Output**: a monitoring set-up, a weekly log, and incident notes.

We never host or sign in to a client's site (4qt, 4rz): these steps
are run on our own site; for a client's site they are advice in the
chat, and the client or their host does them.

## Set up monitoring

1. **Uptime**: check the home page, the main landing page and the
   checkout or form every minute or five minutes from outside the
   host; alert by email and WhatsApp to the operations-manager. Done
   when a deliberate outage test triggers the alert.
2. **Certificate expiry**: alert at 30 and 14 days. Public certificate
   lifetimes are shrinking. The CA/Browser Forum Baseline
   Requirements (read 2026-12-14) set the maximum validity of a
   subscriber certificate at 200 days from 2026-03-15, 100 days from
   2027-03-15 and 47 days from 2029-03-15, with the domain
   validation reuse period falling to 200, 100 and 10 days on the
   same dates; automate renewal. [S114][S18922] Let's Encrypt issues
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
8. **Security events**: failed logins, webhook signature failures and
   new admin users are logged with time and source and alerted to the
   operations-manager. Done when a test failed login appears in the log.
9. **Reading logs**: start at the alert time, filter to the failing
   path, read status codes and the first error, not the last; note the
   deploy or setting change nearest before it. Quote one line as
   evidence. [judgment]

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

## Post-launch review (output format)

Written at 7 and 30 days after release, one page, saved with the
build file: release date and build version; what was measured then
and now (events, lead count, vitals in lab and field, errors); defects
found since release and their retest result; changes made and who
released them; what the data says to do next
([iterate from data](iterate-from-data.md)); lessons, one line each
(cause and rule). Facts only: an unread figure is "Not known:" and
when it will be. [judgment]

## Choosing

- Uptime check every minute: fits a revenue path (checkout, booking
  form); every five minutes fits a brochure site. Misfit: alerting a
  person on every blip; require two failures from two places.
- Certificate expiry alerts at 30 and 14 days: fit a 90-day
  certificate with automatic renewal; as lifetimes fall to 47 days
  in 2029 the same alerts must move to a few days, so write the
  renewal window into the hand-over. [judgment]
- A synthetic form test fits a form that must never silently fail;
  a lead-count alert fits a form that normally gets many.

## Incident procedure (our own site)

1. **Confirm** from two places. Done when you know it is real.
2. **Classify**: down, degraded, or wrong content.
3. **Contain**: roll back the last change if there was one in the last
   24 hours ([rollback](../frameworks/staging-and-rollback.md));
   maintenance page with HTTP 503 and `Retry-After` if the site must
   be offline; send `no-store` so it is not cached. [S147]
4. **Tell** the operations-manager immediately for revenue paths.
5. **Fix** within [auto-fix limits](../frameworks/auto-fix-limits.md).
6. **Record**: cause, timeline, prevention. Done when a note exists
   within one working day.

## Hand-over sheet: the client's first 90 minutes

We never run a client's incidents (4qt, 4rz). This sheet goes into
their zip and their own people run it; "you" below is their operator.
We only answer in the chat. Use when a revenue path breaks on a
peak day. Mitigate first, find
the cause second: roll back or switch off the last change, then
investigate. [S240] Keep a working record from the first minute; it
becomes the written follow-up. [S240] Roles, all the
client's: the person in charge decides, an operator tests and acts, one
voice tells the rest. [judgment]

Clock from T0, when they are told (example T0 = 12:30):

- **T+0 to 5 (12:35)**: acknowledge in writing; confirm from two
  places; open the log; tell the person in charge at once. Done when the first
  log line has a time.
- **T+5 to 20 (12:50)**: list every change in the last 24 h (app
  update at 11:40, theme, tags, settings). Switch the suspect app off,
  not deleted, settings kept. Done when "app off" is logged.
- **T+20 to 35 (13:05)**: test order on a phone: card, Tabby, COD, each
  region. Done when four results are logged.
- **T+35 to 60 (13:30)**: recheck order rate, mobile LCP, checkout.
  Still broken: roll the theme to the last released version, then
  test again. Done when rate and LCP are read.
- **T+60 to 90 (14:00)**: duplicate Purchase and consent check (below);
  send the status note.
- **Day end**: cause, timeline, proof, prevention, in writing.

One change at a time, each followed by a test; two changes at once
hide which one worked. Never edit a live theme without a restore
point, and a staging copy older than 7 days is not a restore point
for today's theme: duplicate the live theme first, and say why.
[judgment] Prices, banners, claims and offers are never changed by
you; a price change is the client's own release, whatever the hurry.

**Proof of fix** (all three): order rate back to the same-hour
baseline of the same weekday last week; mobile LCP under 2.5 s on a
throttled phone; exactly one Purchase per order in preview and in the
platform debug view. [S1] Until then keep the status "mitigated, not
resolved".

**Spend**: ads keep charging while checkout fails. In this invented example, at
AED 14,000 an
hour, 90 minutes is AED 21,000. The person in charge decides whether to
pause or cap the ads until proof. [judgment]

## Sale-day comms plan

- **T+5**: the person in charge: what is down, since when, what the
  operator does next.
- **T+15**: the business owner, in plain words:
  checkout affected, the 11:40 change is being reverted, next update
  at T+45.
- **Every 30 minutes**: the same people: done, found, next, next time.
- **On proof**: the same, plus whoever runs the ads: fixed, the proof
  numbers, lift the spend cap.
- **Day end**: the business owner: cause, timeline, prevention.

Rules: one voice to the business owner; no guess about cause until it is
tested; say "mitigated" when it is, "fixed" only with the three
proofs; and do not hide a consent banner or bypass it to look faster.

## Isolate a duplicate Purchase event

On a client's store their operator runs these steps; we explain them in
the chat (4rz).

1. Place a test order on the live store with the platform's test mode
   or a low-value item; open the browser network panel and filter the
   ad pixel's requests by event name `Purchase`. Count them.
2. Read the data layer: if the page pushes one `purchase`, the second
   event comes from a second sender, not a second order. [judgment]
3. For each request note the initiator (the script URL). Typical
   senders: the store's own pixel channel, a pixel hard-coded in the
   theme, an app's injected script, a tag-manager tag.
4. Check the event identifiers: a browser event and a server event
   share one `event_id` and the platform keeps one; two browser events
   with different ids are two events. [S19]
5. Switch senders off one at a time in preview, starting with the
   newest change, until the count is one.
6. Remove only the sender the last release added, by rolling that app
   back (a rollback inside the limits). Any other tag change is
   Tier 2: prepare it with a diff for the client's release. [judgment]
7. Prove: one `Purchase` per order in preview and the debug view; the
   consent banner shows and no tag fires before consent.

## Decision points

- Expired certificate: on our own site renew at once (Tier 1) and fix
  the automation.
- Hacked site (our own; a client gets this list): take it offline (503),
  preserve logs, restore from a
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
