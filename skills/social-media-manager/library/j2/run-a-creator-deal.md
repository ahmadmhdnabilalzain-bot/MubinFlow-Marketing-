# Playbook: run a creator deal from brief to report

Verified: 2026-12-14

Follows the pack's [creator
collaboration](../../playbooks/creator-collaboration.md) playbook and adds
money and ad access.

## Trigger

A campaign job names creators; budget approved in the split.

## Steps

1. Take the job and metric from the [KPI tree](kpi-tree.md). Done when one
   primary metric and a guardrail are written.
2. Score and vet candidates ([creator
   scoring](../../frameworks/creator-scoring.md)). Done when each has a permit
   number or an exemption on file.
3. Get three quotes and test them with [rate cards](rate-cards.md). Done when
   the middle quote sets the band.
4. Draft terms from [creator contracts](creator-contracts.md); price usage and
   ad access apart. Done when the client's lawyer has signed off.
5. Brief the creator with two distinctive assets
   ([assets](distinctive-assets.md)) and the claims list.
6. Review the draft, publish on approval, log the label.
7. Request the ad code or Spark authorisation after 48 hours
   ([steps](partnership-ads-steps.md)); log its end date.
8. Read at 7 and 28 days and report with [creator return](creator-roi.md):
   range, total cost, no earned media headline. Run `scripts/creator-roi.mjs
   roi`.

## Quality gate

Permit on file; contract signed; usage and ad access priced and dated; claims
cleared; label on; total cost in the report; range across creators shown.
