# Acceptance sampling: AQL, plans and lot rules for a batch of assets

Read when a batch (200 stills, 40 localised cut-downs, 1,200 product
cards) is to be accepted or sent back on a sample, and someone asks
"what AQL" or "is 20 enough". It adds the plan, the rule and the risk to
[sampling power](../../frameworks/sampling-power.md), which gives the
detection arithmetic, and [sample in bulk](../../playbooks/sample-in-bulk.md),
which gives the steps. Verified: 2026-12-14.

Tags: [S#] source; [judgment] pack rule; [run here] executed on this host
(Node, `scripts/oc-plan.mjs`); [unverified] not read.

## What was read, run and not read

- Read: the NIST Engineering Statistics Handbook, section 6.2, on lot
  acceptance sampling plans [S7500][S7501][S7502].
- Run here: `scripts/oc-plan.mjs` computes the exact hypergeometric
  chance of accepting a lot for any plan, and searches for a plan from two
  points. Every figure below marked [run here] came from it.
- Read 2026-12-14: NIST on the MIL-STD-105D scheme: normal, tightened and
  reduced plans plus switching rules, an inspection level and a code
  letter; ISO 2859 is its 1974 adoption [S21000]. The page gives no
  switching counts.
- Read 2026-12-14: MIL-STD-105E Tables I, II-A, II-B, II-C and VIII from
  the 1989 scan [S37700]. The plans for every lot size at AQL 0.010 to
  6.5, normal, tightened and reduced, are in
  [inspection tables](../../frameworks/inspection-tables.md); the
  switching rules and Table VIII are in [switching](
  ../../frameworks/inspection-switching.md).
- Not read: ISO 2859-1 (the paid standard; its page refused this reader).
  A reviewer who must say "ISO 2859-1 level II" in a client paper needs
  the standard: needs the owner. Say "MIL-STD-105E" or "the published
  scheme" instead. The script below finds a plan from the two risks
  instead of the table [S7501].

## 1. The words

- A plan is two numbers (n, c): inspect n items, accept the lot when the
  faulty items found are c or fewer [S7501].
- AQL: the faulty share the buyer will live with, the "good" lot. The plan
  should accept such a lot nearly always: producer's risk, 5 per cent by
  convention (accept at least 95 in 100) [S7501][judgment].
- LQ (the handbook's LTPD): the faulty share the buyer will not accept,
  the "bad" lot. The plan should accept it rarely: consumer's risk, 10 per
  cent by convention [S7501][judgment].
- OC curve: the chance of accepting a lot against its true faulty share.
  A plan is its curve, not its two numbers.
- Faulty means a class, not a feeling: count critical, major and minor
  items against separate plans ([severity][sev]).
  One plan for "any fault" lets a critical hide inside a tolerant minor
  limit.

## 2. The method

Rule: choose the two points, then solve for the plan, then read the curve.

1. Name the unit (an asset, a frame, a line of copy) and the class. Done
   when "one faulty" has a written test.
2. Name AQL and LQ from the cost of a miss, not from habit. Starting point
   for a marketing batch [judgment]: critical class, AQL 0 allowed
   (c = 0) and LQ 5 per cent; major, AQL 1 and LQ 8 per cent; minor, AQL 4
   and LQ 15 per cent.
3. Take n and c from the table below or the inspection tables. For
   another point, ask the host to run `scripts/oc-plan.mjs` (you have
   no command line). Done when n and c are written.
4. Draw the sample at random across the lot's causes, never the easy ones
   ([sample in bulk](../../playbooks/sample-in-bulk.md)).
5. Count, apply c, write the rule that was used and the interval of the
   result.

Plans found [run here], producer's risk 5 per cent and consumer's 10:

| Lot | AQL | LQ | Plan |
|---|---|---|---|
| 100 | 2 per cent | 10 per cent | n 44, accept up to 2 |
| 200 | 2 per cent | 15 per cent | n 33, accept up to 2 |
| 500 | 1 per cent | 8 per cent | n 63, accept up to 2 |
| 2,000 | 1 per cent | 5 per cent | n 130, accept up to 3 |

A critical class with no fault allowed (c = 0), LQ 5 per cent, lot 500:
n 43 [run here]; that is the smallest sample that meets both risks.

Reading the 500 plan [run here]: a lot 1 per cent faulty is accepted 98.4
times in 100; 3 per cent, 71 in 100; 5 per cent, 37 in 100; 8 per cent,
9.6 in 100; 10 per cent, 3 in 100.

Depart when: the lot is under about 30 (inspect every item; a plan that
needs n equal to the lot is a census); the fault class is critical and a
single one is unbearable (c = 0 and a 100 per cent pass on the critical
list, not a sample); the faults come in clusters, when the rule below
applies; the cost of an inspection is far above the cost of a miss, when
a smaller plan with a stated risk is the honest choice.

Trap: "a sample of 20 and a pass". Plan (20, 0) on a lot of 500 [run
here] accepts a lot that is 5 per cent faulty 35 times in 100 and one 10
per cent faulty 12 times in 100. It is a plan with a wide hole, not a
check.

## 3. Lot rules that keep the plan honest

- Accept means "no more faults than c in the sample". It never means "the
  lot is clean". Write "accepted under plan (63, 2); a lot above 8 per
  cent faulty passes under 1 time in 10" [judgment].
- Rejected lot: do not re-sample until it passes. Return it, or screen
  100 per cent and re-present it. A second draw taken only after a failure
  breaks the risks the plan promised [judgment].
- Switching rules (the normal, tightened and reduced plans of the
  published scheme [S21000]; the trigger counts and the reduced-inspection
  limit table are in [switching](../../frameworks/inspection-switching.md)
  [S36000][S37700], the plans in [tables](
  ../../frameworks/inspection-tables.md)): after two rejects in a short
  run, tighten (larger n or smaller c) until the supplier shows a run of passes
  [judgment]. For an agency: a maker with two returns in a month is
  sampled harder the next month.
- Double sampling gives a doubtful lot a second look: accept at once when
  faults found are at most a1, reject when at least r1, otherwise draw a
  second sample and decide on the total [S7502]. It saves effort when most
  lots are plainly good or plainly bad.
- Clusters beat the plan: the plan assumes faults fall at random. Two
  faults of one code in the sample mean the cause, not the count, decides:
  inspect every asset of that code ([defect root cause](defect-root-cause.md)).

## 4. Choosing

- **A lot of 100 to 2,000 like items, a fault that can be named and
  counted, a maker who delivers again:** plan from AQL and LQ, as above.
  Fits the weekly product-card or still batch.
- **A lot under 30, or any critical class:** inspect every item; a plan
  adds a risk and saves little. Fits a hero set, a legal line list, price
  tags.
- **A run where faults are known to cluster (one prompt, one template):**
  stratify by cause, sample each cause, then use the plan inside each
  stratum; a lot-wide plan is wrong because the draw is not random across
  causes.
- **A one-off with no history:** a plan from two points is still fine; a
  table "level II" rule adds a ritual, not protection [judgment].
- Rejected here: quoting a clean sample as "95 per cent confident the lot
  is good". That figure bounds the faulty share from above (rule of three
  in [sampling power](../../frameworks/sampling-power.md)); it does not
  certify the rest.

[sev]: ../../frameworks/severity-and-the-budget.md
