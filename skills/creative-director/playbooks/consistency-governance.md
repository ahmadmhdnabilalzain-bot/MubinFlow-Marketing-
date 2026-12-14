# Playbook: keep assets consistent across channels

## Trigger

A quarterly audit; a new channel launch; a new maker joining; a
client complaint about "looking different everywhere"; an agency
handover.

## Inputs

`brand-guidelines`, the live asset set (last 90 days per channel),
the approval log, and the `agency-scorecard` (Delivery section: first-
time approval rate; Accounts section: account health) to see where
inconsistency costs rounds.

## Steps

1. **Sample.** Pull the last 20 assets per channel, plus profile
   pages, the website and one print or pack item. Done when the
   sample has at least 60 items across at least three channels.
2. **Score each asset** on six checks: logo use, colour, type,
   imagery style, voice, and language parity (Arabic and English
   equal in quality). One point each; maximum six.
3. **Aggregate.** Per channel: average score and the commonest
   failure. Healthy: average at least 5 of 6 and no channel under 4
   [judgment].
4. **Find root causes.** For each commonest failure ask: unclear
   rule, missing template, or no review? Done when the cause is
   named.
5. **Fix at source.** Update the guidelines or the templates; do not
   chase single assets. Retire off-brand assets that are still live.
6. **Set governance.** Define who may create what without review
   (templates in guardrails), what needs review, and what needs the
   client's approval. Write it as a one-page table.
7. **Install the loop.** Monthly spot check of ten assets; a quarterly
   full audit; a change log for the guidelines.
8. **Report** a one-page audit with before-and-after scores to the
   account manager.

## Decision points

- Many assets fail the same rule: the rule is wrong or unclear; change
  the rule.
- A channel needs a variant: add it as a documented variant, not an
  exception.
- A client team makes off-brand assets: provide locked templates and a
  clear review turnaround; blocking without alternatives fails.
- Legacy assets with the old logo: retire at a set date, not all at
  once, unless the old mark is a legal risk.

## Quality gate

Audit scores, root causes and the fix are written; the governance
table is agreed with the account manager.

## Output

An audit note kept with `brand-guidelines` updates, and a
`review-decision` for each retired asset.

## Failure modes

- Audit that lists faults without root causes. Detect: no fix at
  source.
- Rules so tight the team bypasses them. Detect: shadow templates on
  social tools.
- Arabic versions neglected. Detect: language parity scores below
  English by 1 point or more.

## Effort

Half a day a quarter per client.

## Choosing

- Quarterly audit of the last 90 days per channel: fits any brand with
  more than one maker. Near alternative, a yearly review: why not, drift
  is found after it has cost a year of equity.
- Asset sort by fame and uniqueness: fits the audit; keep, invest,
  avoid, test [S10][S40].
- Template with locked layers: fits a team of makers; guidelines alone
  drift.
- Agency handover audit: fits a client changing agency; list every
  asset and its status.
- Score the delivery (first-pass approval, rounds): fits the agency
  scorecard.

## More traps

- An audit with no action list.
- A guideline change not communicated to the makers.
- A new channel launched with the old master crop.
