# Framework: data quality checks before analysis

## When to use
Before every analysis, report or dashboard publish. The daily subset
(tests 1 to 6) runs on every pull; the full set runs at audit and
monthly close.

## The battery
Each test: what to check, pass rule, what a fail means.

1. **Completeness.** Every expected date and source present. Pass: zero
   missing days. Fail: connector or permission fault.
2. **Freshness.** Latest row age against the source's delay
   ([reporting APIs](reporting-apis.md)). Pass: within the delay plus a
   margin. Mark provisional days.
3. **Spend reconciliation.** Table spend against the platform's UI for
   the same dates and currency. Pass: within the tolerance in the
   measurement pack's data-quality checklist.
4. **Volume plausibility.** Sessions or clicks not zero when spend is
   positive; zero spend with clicks suggests a mapping fault.
5. **Duplicates.** Same key twice; same transaction id twice. Pass:
   none.
6. **Range and sign.** No negative cost, rate above 100%, CTR above
   about 30% `[judgment]`, conversion value of zero on purchases.
7. **Mapping coverage.** Unmapped spend within the same tolerance.
8. **Event firing.** Each key event once per action; purchase events
   share a unique transaction id. Fail: value inflation after refresh.
9. **Value and currency.** Event value in AED, currency parameter set,
   tax treatment consistent.
10. **Traffic cleanliness.** Internal traffic excluded, bots checked
    (spikes of one-second sessions from one country or city),
    referral spam and payment-gateway referrals listed
    ([data model](analytics-data-model.md)).
11. **Source of truth match.** Analytics outcomes against orders or
    CRM within the tolerance in
    [platform vs analytics](platform-vs-analytics.md).
12. **(not set) share.** Share of sessions with source or campaign
    "(not set)" under 5% `[judgment]`; above it, tagging breaks.
13. **Thresholding or sampling flags** present in the analytics
    interface for the query used; if so, state it
    ([data model](analytics-data-model.md)).
14. **Change log reviewed.** Any tag, site, consent or budget change in
    the window noted.

### CRM and email list hygiene (run weekly on any list)
15. **Duplicate contacts.** Same normalised email or phone twice. Pass:
    under 1% of rows `[judgment]`. Normalise first: lower-case emails,
    phones to +971 form without spaces, Arabic names never used as a
    key. Merge, never delete, and keep the older consent record. A
    merge where two records disagree on consent (one opted in, one
    out) is held: the `compliance` role decides, reading the
    compliance pack's electronic-marketing and data-protection
    files; the analyst never resolves it. Set a dated retest of the list.
16. **Invalid and risky addresses.** Hard bounces suppressed after the
    first; role addresses (info@, sales@) and typos in domains listed.
    Pass: zero hard-bounced addresses still mailable.
17. **Suppression and consent.** Every unsubscribe, complaint and
    opt-out is on the suppression list across tools. Pass: zero
    suppressed contacts in any send file; each row has a source and
    date of consent (compliance pack, electronic-marketing.md).
18. **Staleness and source.** Share of rows with no engagement or order
    in 180 days; rows with no lead source. Pass: unknown source under
    5% `[judgment]`; stale share reported with the sunset action
    ([list health](list-health-and-deliverability.md)). Name a date
    for the sunset action, not "soon".

### Cleaning and fill tests (run when a table feeds a model or alert)
19. **Gap type.** Each missing field marked random or patterned, with
    the fix order and flag column in
    [data cleaning](data-cleaning-decisions.md). Fail: a patterned gap
    filled by average.
20. **Dummy entries.** Junk names, numbers and emails flagged. Pass:
    junk under 5% of form fills `[judgment]`, shown as a separate
    count.
21. **Outlier type.** Each outlier labelled point, context or
    collective before it enters a mean or an alert.
22. **Units.** One time zone, one currency, scaled before combining.

## Reading results
- Any fail in tests 1, 3, 5, 8 or 11 blocks outcome-based claims.
  Report the fault, the affected metric and the repair owner.
- Other fails become caveats on the affected tile or finding.
- Log the test results with the date; a pattern of the same failure is
  itself a finding for the Account Manager.

## Worked mini-example
Rimal, Monday pull. Test 3: Meta table AED 8,214 against Ads Manager
AED 8,260 (0.6%): within a rounding of the limit; cause found, one
ad set paused mid-day and its last hour not yet synced. Test 5: 7
duplicate purchase rows; same transaction ids with a refresh;
de-duplicated, revenue falls AED 966. Test 12: (not set) at 11%:
a new campaign went live without UTMs; fix link register and annotate.

## Failure modes
- Running checks on the cleaned table only. Test the raw file too.
- Treating a pass as proof; checks catch faults, not strategy errors.
- Letting a model summarise a table without re-adding totals; see
  [AI in analysis](llm-assisted-analysis.md).

## Test 8 settled, read and run 2026-12-14 [S14127]
Analytics Help says purchase events with the same transaction ID are
deduplicated, the ID must be unique per order (an order confirmation
number works), it must carry no information that identifies a customer,
an empty string is treated as one ID so all such purchases collapse into
one, and a tag that sends the same ID for different orders undercounts
key events [S14127]. So two faults look different:
- Duplicates not removed (no ID, or ID differs each firing): revenue is
  too high.
- Over-removed (empty or static ID): revenue and counts too low.
A short `node` check on an invented six-row extract (T1, T2, two empty,
T2 again, T3) gave 3 distinct IDs, 1 duplicate row and 2
empty-ID rows, AED 200 of value at risk. Run the same check on each
export: count distinct IDs, repeated IDs and empty IDs, and compare
distinct IDs to the store's order count.

## Decision rules
1. **Block on a fail, caveat on a warn.** A fail in tests 1, 3, 5, 8 or
   11 blocks outcome claims; other fails give a caveat with the share.
2. **Tolerances are quoted from the shared table**, never retyped.
3. **Order of operations**: completeness, freshness, duplicates, then
   reconciliation; a reconciliation on incomplete data wastes the run.
4. **A fix is dated**: the day a tag was repaired is annotated; earlier
   data keeps its caveat.
5. **Never delete a row to pass a test**; flag it.

## Traps
- Counting rows where the unit is orders.
- A reconciliation within tolerance because two errors cancel; check
  the daily pattern.
- Excluding internal traffic by IP while staff use mobile data.
- Passing (not set) under 5 per cent on a total while one campaign is
  entirely unset.
- A transaction ID with the customer's email in it.

## Choosing
- Daily subset: fits every pull; the full battery fits audit and month
  close.
- Row-level duplicate check: fits exports with an ID; a total-level
  reconciliation is the near alternative when only totals exist.
- Automated gate: fits recurring pipelines; a manual run fits a
  one-off analysis.
- Platform UI comparison: fits spend; the store's orders fit revenue.
Choose the test by what can break at that stage and what a wrong
number would cost.

Sources: [S14127].
