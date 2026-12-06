# Playbook: report and optimise

Verified: 2026-12-06

Trigger: weekly flow read, monthly report, campaign read, or bad
results. Read [metrics after MPP](../frameworks/metrics-after-mpp.md)
before any number goes in a report.

Inputs: `optimisation-plan` (weekly decisions across channels),
`measurement-plan`, `experiment-plan` (test design from the CRO
specialist), platform and CRM exports.

## Steps

1. Weekly (15 minutes): deliverability (spam rate, bounces, complaints
   from Postmaster [S9]); flow revenue per recipient; list growth and
   unsubscribes; WhatsApp quality rating and tier. Done when anomalies
   are noted with a cause or "unknown".
2. Monthly: produce the `lifecycle-report` with
   [its playbook](lifecycle-report.md). One page: sendable list size
   and change; revenue or pipeline from email, WhatsApp, SMS; flow
   versus campaign split; the three best and worst messages; one
   decision requested. Done when every number carries its definition.
3. Compare to a baseline: holdout (5 to 10 per cent of a flow's entrants
   see nothing) or prior period of the client's own. Vendor benchmarks
   differ by sample and definition [S25]; use them to sanity-check,
   never as targets.
4. Diagnose bad results in this order:
   1. Delivery: authentication, spam rate, blocklists, bounce spike.
   2. Audience: wrong segment, stale list, consent change.
   3. Offer and timing: clash with a competitor or holiday.
   4. Message: subject, first screen, call to action.
   5. Destination: landing page speed, stock, form errors.
   6. Measurement: tracking broken, attribution window changed.
   Done when each layer is ruled in or out with evidence.
5. Choose the next test with the largest expected effect first: offer,
   then segment, then timing, then subject, then design.
6. Log decisions: what changed, why, what to read, when.

## Decision points

- Revenue per recipient falls and opens rise: suspect Apple proxy.
- Clicks high, sales low: check destination before blaming email.
- One flow carries the month: protect it; test with 20 per cent traffic.

## Quality gate

Each claim has a number, a definition and a comparison; one action is
requested.

## Output

`lifecycle-report` (monthly); updates to the `lifecycle-map`.

## Failure modes

- Attribution by last click credits email for brand demand; use a
  holdout.
- Reporting percentages on small bases without the count.

## Effort

Weekly 15 minutes; monthly half a day.
