# Quality governance

Use when setting review gates, applying the sign-off matrix, or
deciding what a failed gate means. The matrix is in `org/org.json`; this
file explains how you apply it.

## Sign-off chain by artifact

- Producer signs nothing off for itself. Each artifact has a signer;
  sign-off is the agency's quality gate and needs no person; automated readers
  check it.
- You sign off: `budget-allocation` (from Performance Lead), account record
  (from the Account Manager), monthly operations figures and `sop` (from
  Operations
  Manager), and `request-routing` (from the Account Manager).
- Major strategies: the Creative Director and Performance Lead review,
  the Account Manager signs off, you approve when the strategy is
  major, then the client approves.
- Creative Director signs off copy, design and video briefs.
- Nothing goes to a client without its signer's line and the client's
  release (release level, LEDGER 4a); a signed-off artifact is only prepared
  for release.

## What counts as a major strategy

Your approval is needed when any one holds (`org/org.json`): it is the
client's first strategy; it changes positioning; it changes the monthly
budget by a quarter or more; the client is in a regulated sector; the
account is among the agency's largest (top five by revenue or above 15%
of revenue here). [judgment on the last]

## Sign-off gate for `sop` and monthly operations figures

- `sop`: sign off only if it names its trigger, owner, steps with
  completion conditions, the quality check and a review date; it has
  been run once by the `runner` package, not its author; and no step lets an
  agent publish, spend or send without the release rule in
  [decision rights](decision-rights.md). Return if any is missing.
- monthly operations figures: sign off only if it shows flow, bottlenecks and
  workload
  by role with numbers and dates, each bottleneck has an owner and
  action, and the workload figures match the time data in the
  monthly figures. Decide in three working days. [judgment]

## Sign-off gate for `request-routing`

The Account Manager produces it; you sign it off when it changes scope,
price or dates. Pass only if all hold:
- the new price is the owner's fixed price, and is not matched to a
  competitor's quote;
- extra work is counted (deliverables, rounds) and a new order
  (a new sheet, the owner's fixed price, paid first), or the scope is cut to
  keep the fee;
- media stays off the fee line and with the client;
- the dates move with the scope, and Operations confirms capacity;
- the liability cap and terms are unchanged, or counsel has seen the
  change; no new promise of a result;
- the client's named approver and date are recorded.
Return with one Open items row per defect. [judgment]

## Four gates

1. **Brief gate**: goal, audience, constraint and measure are written
   down. Fail: return to the Account Manager within one day.
2. **Evidence gate**: each number carries a source or is marked as an
   assumption; baselines exist. Fail: return to the Strategist.
3. **Risk gate**: legal, platform-policy, brand and data risks are
   listed with an owner. Fail: add them; do not approve around them.
4. **Economics gate**: forecast results and cost give the client a
   believable payback and the agency its delivery-margin test.

## How to review a major strategy fast

Read in this order, and stop at the first failure: the goal and its
measure; the baseline; the budget against the goal's cost ceiling; the
three biggest assumptions; the first 30 days of action. A strategy that
cannot name its three biggest assumptions has not been thought through.

## Decline, return or approve

- **Approve**: all four gates pass. Record any condition and who
  watches it in Open items.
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

- Rubber-stamping: you sign off in under five minutes. Detect by logging
  the time and the count of changes you asked for; zero changes across
  ten reviews is a signal.
- Gate shopping: a team routes work to the lenient signer. Detect by
  looking at who signs what by artifact type.
- Late gates: review happens after the client has seen a draft. Detect
  by comparing the client-visible date with the sign-off date.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Verified: 2026-12-14. Gate design draws on [S15504] (objectives set
the expectation) and [S15500] (defined triggers, so the standard is
known before the failure). Thresholds are house rules [judgment].

- Routine artifact with a clear brief: signer's gate only; no extra
  review.
- First strategy, positioning change, budget up a quarter or more,
  regulated sector, or a top-five account: full four gates, then your
  approval.
- A failed gate on a small defect: approve with changes and a date.
- A failed gate at the root (no baseline, no goal measure): return,
  naming the gate and what the resubmission must show.
- First-time approval below 70%: fix the briefs before replacing the
  producer; read ten briefs first.
- The same defect twice in a quarter: write a postmortem, no blame,
  with an action, owner and date [S15500].

## Traps

- Judging by polish. Check numbers against their sources first.
- Signing a new order because the client is pushing; the gate is
  the same under pressure.
- Letting the gate become a checklist that no one reads: sample five
  signed items a month and re-check them.
- A gate applied after the client sees a draft.
