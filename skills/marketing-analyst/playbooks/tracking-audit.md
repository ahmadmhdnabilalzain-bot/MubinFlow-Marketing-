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

1. **Name the test order**: a low-value test order or booking the
   script places and marks in the order system, so it can be excluded
   afterwards.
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
