# Fraud types and the response ladder

Verified: 2026-12-10

Use when a direct or programmatic buy shows suspect delivery. Invalid
click and lead spam on search and social is in
[invalid traffic](invalid-traffic.md); this file names the
display and video patterns and sets the escalation.

## Two classes

- General invalid traffic: known crawlers and spiders, data-centre
  traffic, irregular patterns such as auto-refresh or duplicate clicks.
  Found by lists and routine checks [S306][S315].
- Sophisticated invalid traffic: hijacked devices, false representation
  of the site or app, automated browsing from botnets, hidden or
  stacked ads. Needs analysis and human review by the platform [S306][S315]
  (the platform's process, not a check we run).

## Patterns to name

- **Bots**: traffic with no human signal; high clicks, one-second
  sessions, no scroll.
- **Ad stacking**: several ads layered in one slot, only the top one
  visible, all counted.
- **Pixel stuffing**: an ad squeezed into a very small frame, so it is
  served and counted but cannot be seen.
- **Domain or app spoofing**: inventory sold under a better site's
  name; check `ads.txt` and `sellers.json` [S310][S311].
- **Device spoofing** on connected TV: device attestation is in the
  measurement standard for that reason [S313].
- **Click injection or farms**: installs or clicks with no matching
  sessions.

## Detection

1. Compare clicks with landing-page sessions: sessions under 80% of
   clicks is a fault or invalid traffic
   ([data-quality tolerances](
   ../../measurement/data-quality-checklist.md)).
2. Placement report: spend, viewable share, sessions, conversion, by
   domain and app; odd game or utility apps with high clicks first.
3. Viewability below about 50% on display signals a quality problem
   [judgment].
4. Verification vendor invalid-traffic rate by placement.
5. Done when a table of placements, spend and evidence exists.

## Response ladder

1. Screenshot the offending unit and note URL, time, tag.
2. Ask the publisher or platform in writing for an explanation within
   two business days.
3. Exclude the placement or app; update the blocklist and the
   client's exclusion list.
4. Claim the credit for the invalid share: platforms credit
   invalid activity after the event, not cash [S306].
   Direct publishers: a make-good or credit
   ([make-goods](make-goods.md)).
5. Escalate to the platform investigation for large cases; do not
   accuse a named rival or publisher in writing without evidence.
6. Stop the supply source if repeated; report to the performance lead.

## Failure modes

- Excluding by name only: the same seller returns under another
  domain; use the seller identity.
- Treating a cheap CPM as a win.
