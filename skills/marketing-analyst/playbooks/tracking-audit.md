# Playbook: audit tracking

One-line answer to "who runs the test order?": the agent's script, in a
headless browser, with no person judging the result; the thank-you page
refresh must not fire `purchase` again (see the validation protocol).

## Trigger
New account, numbers that disagree beyond tolerance, a sudden step
change, a site rebuild, a consent banner change, or quarterly.

## Inputs
`measurement-plan` (what should exist), `qa-report` and
`campaign-build`, `landing-page-build`, `email-campaign` (what the web
developer, PPC and CRM specialists shipped),
read access to analytics, tag
manager and ad platforms, the live site, test devices.

## Steps
1. **Inventory what exists.** List analytics properties, tags,
   conversion actions, pixels, call tracking, CRM sources. Done when
   each is mapped to a plan item or marked orphan. Any property or site
   for another country is listed as out of scope and passed on to the
   Account Manager; it is not audited.
2. **Check collection on the live site, by script.** A headless-browser
   or tag-debug script walks the key journey at a phone and a desktop
   size. For every event write the test as a runnable check: load the
   page, perform the action, read the data layer or network call,
   assert name, parameters, value, currency and fires-once. Done when
   every plan event has a scripted pass or fail (table below).
3. **Check consent behaviour.** Test with consent denied and granted;
   confirm the tags respect each state. Done when behaviour matches
   the plan, run by script in both states. See
   [consent effects](../frameworks/consent-and-privacy.md).
4. **Check configuration.** Session timeout, referral exclusions,
   cross-domain, internal-traffic filter, key events, retention,
   currency, time zone, linked ad accounts. Done when each setting is
   recorded against the plan.
5. **Run the data-quality battery** in
   [data quality checks](../frameworks/data-quality-checks.md) on the
   last 28 days. Done when each test has a result.
6. **Reconcile to a source of truth.** Compare orders, bookings or CRM
   leads to analytics for the same dates. Done when the gap is a
   number with a likely cause.
7. **Grade and prioritise.** Each finding: severity (blocks decisions,
   biases decisions, cosmetic), effort, owner. Done when the repair
   list is ordered by severity then effort.
8. **Report** to the Account Manager; copy the Performance Lead when
   spend is affected.

## Decision points
- **Block or proceed.** If outcome tracking is missing or double
  counted, mark all conversion-based analysis "indicative only" until
  fixed. If only cosmetic faults exist, proceed.
- **Gap sizing.** An analytics-to-orders gap inside the tolerance is
  normal; outside it, find the cause before reporting any CPA.
- **Do not "fix" history.** Never edit past data to look right;
  annotate the change date and report before and after separately.

## Quality gate
Each finding has evidence (screenshot or debug log reference), not
opinion. No step waits for a person judging a result. The repair
list has owners.

## Output
An audit note in the `measurement-plan` build list section, or a
standalone audit attached to the next `performance-report`.

## Failure modes
- Testing only the happy path. Include a failed form, a returning user,
  a WhatsApp click and a cross-domain hop.
- Auditing in your own browser with extensions that block tags.
- Trusting the tag manager preview alone; confirm in the property's own
  debug view too.

## Validation protocol: prove each event fires once, with the AED value
The agent writes and runs these scripts; the evidence is a debug-log
reference or screenshot, and no step waits for a person (4cx, 4er).
Where the agent cannot read the property's debug view, the script reads
the data layer and network calls instead and the gap is logged.

| Event | Trigger | Script check | Expected | Result |
|---|---|---|---|---|
| `purchase` | thank-you | once; refresh adds none | 1 call, AED | pass |
| `add_to_cart` | button click | assert items and value | 1 call | fail |

1. **Name the test order**: an order or booking the script places in
   the payment gateway's test mode and marks in the order system, so it
   can be excluded afterwards. With no test mode, the script stops before
   payment and records purchase as not proven; any real payment is the
   client's to make.
2. **Run the journey** by script with consent granted: view, add to cart, begin
   checkout, pay, land on the thank-you page, then refresh it.
3. **In the tag manager preview and the property's debug view**, expect
   each key event once, with the currency set to AED, the value equal
   to the order value (VAT treatment as in the plan) and a unique
   transaction id. The refresh must not fire `purchase` again.
4. **Run it again with consent denied** and confirm what the plan says
   (no tags, or cookieless pings only).
5. **Next day**, a script finds the test order in the reports and in
   the order system; ids, values and the Gulf date must match. A
   second script compares event counts with the order list.
6. **Record** pass or fail per event with the evidence, then pass the
   fails to the Account Manager as a repair list. Tag changes are the
   client's to release (release level, LEDGER 4a).
7. Offline and chat: script a request to the tracking number's test
   line and a click-to-chat link carrying a source code; each must
   reach the reception log or CRM with its source.
8. **Residual risk:** scripts miss visual and device oddities. Write
   it in the audit note's gaps list with its likely size; no person
   is asked to judge it.

## Effort
Two to four hours per property.

## Configuration reference for step 4 (vendor pages read 2026-12-14)
Settings the audit records, with what the vendor says each does. Check
the live admin screen as well; defaults and menus move.
- **Session timeout.** A session ends after 30 minutes of inactivity by
  default and has no maximum length; the timeout and the engaged-session
  timer can be changed per web stream [S12421]. The session id is the
  start timestamp in seconds; a session outside the tool is the user id
  joined to it [S12421]. Trap: a changed timeout shifts session counts
  from that date; annotate it.
- **Data retention.** User-level data and key events keep 2 or 14
  months; age, gender and interest data keep 2 months whatever you set;
  longer periods (26 to 50 months) exist for paid 360 properties only;
  reducing the period deletes older data at the next monthly run
  [S12420]. Rule: set 14 months on day one, since raising it later does
  not recover data already deleted; long explorations fail past it.
- **Internal traffic.** A rule marks events by IP with a `traffic_type`
  value; the data filter then excludes them. Up to 10 data filters per
  property; an applied exclude filter is permanent, the data is never
  processed or in BigQuery; web only, not apps [S12424]. Rule: test the
  filter in testing state first; run the audit's own test order from an
  office IP only if the order is also removed by id.
- **Referral exclusions.** Listed domains get `ignore_referrer=true`,
  for payment processors and email-link round trips. A returning user
  first attributed to the excluded domain stays attributed to it
  under last non-direct click [S12423]. Own-domain and configured
  cross-domain traffic is not counted as a referral automatically
  [S12423].
- **Cross-domain.** The same G- tag id on every page of every domain in
  the stream; domains listed in the stream; links and forms carry the
  `_gl` parameter. Subdomains with different cookie domains show
  self-referrals [S12425]. Test: click through to the payment domain
  and back, and compare the user id and session id before and after.
- **DebugView.** Add `debug_mode: true` to the config or to single
  events and watch events in real time for one device or all [S12422].
  Trap: DebugView shows collection, not processing; a value can be
  collected and still lost in reports (thresholds, filters, consent).

## Methods
1. **Three-view reconciliation.** One test order read in the data layer,
   in DebugView and in the next-day report. A mismatch between views
   locates the fault: layer to debug is a tag fault; debug to report is
   a setting or consent fault.
2. **Self-referral screen.** In the last 28 days list sessions whose
   source is the shop's own domain, a payment host or a mail host;
   anything above a few per cent of sessions points at cross-domain or
   exclusion gaps `[judgment]`.
3. **Direct-share watch.** A rise in direct traffic with a fall in
   referral after a release often means lost referrer or lost
   cross-domain; compare weeks around the release.
4. **Retention check before any history request.** Confirm the
   property's retention before promising a 24-month trend.
5. **Channel-rule check.** List the 28-day sessions by session
   default channel group, then by source and medium inside
   Unassigned, Cross-network and Paid Shopping. Each source and
   medium pair is read against the rules in measurement's [GA4
   default channel group](../../measurement/SKILL.md) file; a pair
   that lands in the wrong channel gets a tag fix or a custom group.
   Done when every pair above 1 per cent of sessions has the rule that
   placed it. Worked: a lead-generation campaign named `eid-workshop-
   shop-leads` with medium `cpc` reads as Paid Shopping because the
   name matches the shop rule; rename it to `eid-leads-search`.
6. **Upload-route check.** For each offline or CRM conversion going
   to Google Ads, confirm the route (the Data Manager API for any build
   since 15 June 2026), the identifier kept (`gclid` beside hashed
   user data), a transaction id on every event and the consent field.
   Done when a test conversion shows in the conversion action's
   diagnostics. Rules in measurement's [Google Ads conversion
   upload](../../measurement/SKILL.md) file.

## Traps
- Applying an internal-traffic exclude filter to live data untested.
- Treating a change of session timeout as a change in demand.
- Adding a referral exclusion and expecting history to heal.
- Reading DebugView as proof the report will show it.
- Auditing a property for another country: out of scope.

## Choosing
- Scripted browser run: fits every event and fires-once check; does not
  fit what only a signed-in admin screen shows.
- Admin-screen review: fits settings; does not fit behaviour.
- DebugView: fits live collection faults; does not fit processing
  faults (use the next-day report).
- Export query: fits reconciling counts to the order system; does not
  fit consent behaviour, which needs the two-state script.
Choose by where the suspected fault lives: page, tag, setting or report.

Sources: [S12420], [S12421], [S12422], [S12423], [S12424], [S12425].
