# Quality governance

Use when setting review gates, applying the sign-off matrix, or
deciding what a failed gate means. The matrix is in `org/org.json`; this
file explains how you apply it.

## Sign-off chain by artifact

- Producer signs nothing off for itself. Each artifact has a signer.
- You sign: `budget-allocation` (from Performance Lead), `account-plan`
  (reporting stage), `ops-review` and `sop` (from Operations Manager).
- Major strategies: Account Manager signs first, then you.
- Creative Director signs copy, design and video briefs.
- No artifact reaches a client without the signer named in its row.

## What counts as a major strategy

Sign off if any one holds: first strategy for a new client; media budget
above AED 30,000 a month; a change of channel mix above 30%; any claim
in a regulated sector (health, finance, tax, legal, property); any
brand-reputation risk; any plan that relies on automation acting without
a human in the loop. [judgment]

## Sign-off gate for `sop` and `ops-review`

- `sop`: approve only if it names its trigger, owner, steps with
  completion conditions, the quality check and a review date; it has
  been run once by someone other than its author; and no step lets an
  agent publish, spend or send without the release rule in
  [decision rights](decision-rights.md). Return if any is missing.
- `ops-review`: approve only if it shows flow, bottlenecks and workload
  by role with numbers and dates, each bottleneck has an owner and
  action, and the workload figures match the time data in the
  `agency-scorecard`. Decide in three working days. [judgment]

## Four gates

1. **Brief gate**: goal, audience, constraint and measure are written
   down. Fail: return to the Account Manager within one day.
2. **Evidence gate**: each number carries a source or is marked as an
   assumption; baselines exist. Fail: return to the Strategist.
3. **Risk gate**: legal, platform-policy, brand and data risks are
   listed with an owner. Fail: add them; do not approve around them.
4. **Economics gate**: forecast results and cost give the client a
   believable payback and the agency its floor margin.

## How to review a major strategy fast

Read in this order, and stop at the first failure: the goal and its
measure; the baseline; the budget against the goal's cost ceiling; the
three biggest assumptions; the first 30 days of action. A strategy that
cannot name its three biggest assumptions has not been thought through.

## Decline, return or approve

- **Approve**: all four gates pass. Note any condition and who watches it.
- **Approve with changes**: one gate has a small defect that can be fixed
  without a new draft. List the changes and the date.
- **Return**: a gate fails at the root. Say which gate and what the
  resubmission must show. Never send back with "make it better".

## Quality signals from the field

Track these monthly: share of deliverables approved first time; number of
client-reported errors; time from brief to approval; claims corrected
after publication. A first-time approval rate below 70% points to
unclear briefs before it points to weak producers. [judgment]

## Failure modes

- Rubber-stamping: you approve in under five minutes. Detect by logging
  the time and the count of changes you asked for; zero changes across
  ten reviews is a signal.
- Gate shopping: a team routes work to the lenient signer. Detect by
  looking at who signs what by artifact type.
- Late gates: review happens after the client has seen a draft. Detect
  by comparing the client-visible date with the sign-off date.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
