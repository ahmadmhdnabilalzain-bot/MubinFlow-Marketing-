# Playbook: deliverability

**Advice only: not a service we sell.**

Verified: 2026-12-06

Trigger: a new sending domain, a new platform, a list import, a drop in
inbox placement, a bounce or complaint spike, or a quarterly audit.

Tool: the connect-email package checks the three records
(`checkSpf`, `checkDkim`, `checkDmarc`), parses DMARC aggregate
reports (`parseReport`, `summarise`), judges counts (`judgeRates`)
and prints the ramp plan (`rampPlan`). The agency sends no
campaign (4uf); every tool answer here is read-only.

Inputs: sending domain and platform, DNS access, list sources, last 90 days of
send data, Google Postmaster access, `access-checklist` (DNS and platform
access).

## Steps

1. Authenticate. Read the records with the connect-email check and
   [authentication records](../frameworks/dmarc-reports.md). Publish
   SPF, DKIM (2048-bit where the platform allows; 1024 is the floor)
   and DMARC, with the From domain aligned to SPF or DKIM [S1]. SPF is checked,
   and aligned, on the Return-Path domain (client-onboarding
   `setup-domain-email.md` section 3, S40303).
   Done when a test message shows pass for all three in the
   received headers, and DMARC reports (rua) arrive at a mailbox you read.
2. Meet bulk-sender rules before you reach them. Gmail treats a sender
   of 5,000 or more messages a day to Gmail as bulk, and the status is
   permanent [S1][S2]. Yahoo and Outlook.com ask the same trio of
   SPF, DKIM and DMARC with at least p=none [S3][S4]; rejection codes
   and enforcement dates are in
   [email authentication](../frameworks/email-authentication.md). Done when the
   domain passes the list in step 3 even though volume is below 5,000.
3. Set one-click unsubscribe on marketing mail: a `List-Unsubscribe`
   HTTPS URL plus `List-Unsubscribe-Post: List-Unsubscribe=One-Click`,
   both covered by the DKIM signature, with a visible link in the body
   too [S1][S5]. Done when the platform's header test shows both and the
   link returns without a redirect [S5].
4. Keep the spam rate under 0.10 per cent; never reach 0.30 per cent
   [S1]. Our stop rules sit inside those lines: see
   [stop rules](../frameworks/stop-rules.md). Gmail withdraws
   mitigation eligibility above 0.30 per cent
   until seven consecutive days below it [S2]. Read Postmaster Tools
   spam rate and compliance dashboards weekly (the domain and IP
   reputation dashboards are being retired); data lags up to 24 hours
   [S9]. Done when a named weekly check exists.
5. Honour unsubscribes at once. Mailbox providers set two days as the
   limit [S3]; Google's FAQ recommends 48 hours [S2]. The UAE working
   rule is to act at once and within 24 hours at most [judgment]; see
   the electronic marketing file of the
   [compliance](../../compliance/SKILL.md) pack. Set the platform to act
   at once; processing one is a protective action, never delayed, and
   carries the two urgent `stop-rule` escalations (performance lead,
   account manager) even when no stop rule tripped.
6. Ramp any new domain or IP by the plan in
   [volume ramp](../frameworks/volume-ramp.md): most engaged first,
   500 to 1,000 a day, about 50 per cent more a day while complaints
   stay under 0.1 and hard bounces under 2 per cent [judgment]. Done
   when the planned volume has run three sends green. No warm-up
   network.
7. Clean the list before the first send: remove hard bounces and, for
   consumer lists, addresses with no engagement in 12 months [judgment].
   Decide on role addresses (info@, sales@) by consent and source, not by
   address type: in B2B they are often the real contact, so keep those
   with recorded consent from a form or a conversation and drop
   harvested ones. Verify an
   imported list with a validation service; stop the import if over 5 per
   cent are invalid. [judgment]
8. Separate streams. Send transactional mail from a subdomain
   (`mail.`) and marketing from another (`news.`), so a marketing
   problem does not delay receipts. [judgment]
9. Keep message size under about 102 KB of HTML; Gmail clips beyond
   that and can hide the unsubscribe and tracking at the end [S39].
10. Reconcile the send log when you audit one: sent must equal the
    columns, and a residual is a finding. Read
    [send-log reconciliation](send-log-reconciliation.md).
11. Consider BIMI only after DMARC is at quarantine or reject (no
    `pct` below 100) and a logo certificate is in hand [S31210][S42]. It is
    a trust cue, not a placement fix. Rules, record and SVG:
    [email authentication](../frameworks/email-authentication.md).

## Decision points

- Spam rate above 0.10 per cent: stop sending to the least engaged
  half of the list at once, then find the cause (source, frequency,
  content) before resuming.
- DMARC to p=reject: only after reports show every legitimate sender
  passes; stage via none, then quarantine with `t=y`, then quarantine,
  then reject with `t=y`, then reject. There is no `pct` in the current
  specification [S31200] [judgment].
- Outlook.com: non-compliant bulk mail is rejected with 550 5.7.515
  [S16203]; treat a sudden Outlook drop as an authentication fault
  first.
- DMARC specification: RFC 9989 (May 2026) replaced RFC 7489; quote it,
  with RFC 9990 and 9991 for reports [S31200] [S31201]. Tags, discovery
  and the eight-query limit are in
  [email authentication](../frameworks/email-authentication.md).

## Quality gate

All three authentications pass on a live send; one-click works; spam
rate under 0.10 per cent for the last seven days; a named weekly review.

## Output

A dated deliverability note in the client file, attached to the
`lifecycle-map` or `email-campaign` sign-off.

## Failure modes

- Authenticating the platform's domain, not the client's: the From
  domain fails alignment. Check headers, not the dashboard tick.
- Mid-month platform switch with no warm-up: volume lands cold on a new
  IP and goes to junk. Warm up by engagement tier.
- Open rate used as the placement signal: it is unreliable now; use
  seed tests, Postmaster data and click or reply rates [S6].

## Effort

Half a day for a clean set-up; three to five days to recover a damaged
domain.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
