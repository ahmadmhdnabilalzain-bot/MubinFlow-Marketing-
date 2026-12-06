# Playbook: audit tracking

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
   each is mapped to a plan item or marked orphan.
2. **Check collection on the live site.** With a tag debug tool, walk
   the key journey on mobile and desktop. Confirm each event fires
   once, with parameters and value. Done when every plan event has a
   pass or fail.
3. **Check consent behaviour.** Test with consent denied and granted;
   confirm the tags respect each state. Done when behaviour matches
   the plan. See [consent effects](../frameworks/consent-and-privacy.md).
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
opinion. The repair list has owners.

## Output
An audit note in the `measurement-plan` build list section, or a
standalone audit attached to the next `performance-report`.

## Failure modes
- Testing only the happy path. Include a failed form, a returning user,
  a WhatsApp click and a cross-domain hop.
- Auditing in your own browser with extensions that block tags.
- Trusting the tag manager preview alone; confirm in the property's own
  debug view too.

## Effort
Two to four hours per property.
