ROLE: WORKER

# E1R3 fix: operations-manager

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-operations-manager.

Scripts go in `skills/operations-manager/scripts/` (new folder), each
with a test beside it. Every worked example is a new invented UAE
agency or client, with figures not already in the pack. The pack's
facts are sound; what is missing is method the agent skips under
time pressure, so each fix is a step with a "Done when" test.

## Fixes

F1. Capacity: correct the load for estimating bias, then say what
near-full load does to waiting.
Method (`playbooks/capacity-planning.md`, new step after step 3; add
the Router words "can we take this client", "load plan", "is the
team over" to the capacity line in `SKILL.md`):
1. Build the overrun ratio per task type from finished work (actual
   hours over estimated hours); take the mean and the 85th
   percentile. Done when both ratios and their n are written.
2. Corrected demand = planned hours x each ratio. Load = corrected
   demand over available hours, shown three ways: as estimated, on
   the mean ratio, at the 85th percentile. Gap in hours at each.
3. Fix the bias, not only the dates: name the task types that
   overrun, re-estimate them from the log, and put a monthly check
   of estimate against actual in the change log. Done when one named
   type has a new standard estimate and a read date.
4. Say the queue effect in one sentence: waiting grows steeply as
   load nears 100 per cent (for a settling queue, the wait factor is
   rho / (1 - rho)); at or above 100 per cent the backlog grows
   without limit. So the plan target stays at 80 per cent.
5. Script `scripts/capacity-check.mjs`: takes available hours,
   planned hours and the list of estimate and actual pairs; prints
   ratios, three loads, gaps, the wait factor where load is under
   100 per cent, and the word "growing" where it is not.
Example: an invented Abu Dhabi design team over a four-week peak,
with estimates that run long on one task type; show the script's
output and the cover options priced as in the pack. Phrase for the
test: `estimating-bias check`.

F2. Agreement between two people who coded the same errors: correct
for chance before trusting the count.
Method (`playbooks/quality-system.md`, new step in "Error log", and
`frameworks/continuous-improvement.md`, section "Root cause before
fix"; new Router line: "two people coded the causes", "agreement
between coders", "kappa" -> quality-system, then continuous-
improvement):
1. Two people code the same sample of errors by cause, blind to each
   other. Done when both lists cover the same items.
2. Raw agreement = matches over items. Expected by chance = sum, over
   causes, of the two coders' shares of that cause multiplied.
   Kappa = (raw - chance) / (1 - chance).
3. Read kappa, not raw agreement: below about 0.6 the cause codes
   are not yet reliable; do not rank causes or act on the ranking.
4. Fix the codes first: list the disagreeing items, merge or
   define the confusable causes, re-code a new sample. Done when a
   second kappa is on the log.
5. Script `scripts/agreement-kappa.mjs <file>`: two columns of codes;
   prints raw agreement, chance agreement, kappa and the verdict.
Example: an invented Dubai agency, two reviewers, about forty rework
items, six cause codes, where raw agreement looks comfortable and
kappa is low because two codes dominate. Phrase: `chance-corrected
agreement`.

F3. Price the out-of-scope hours as a figure, not only a share.
Method (`playbooks/scope-and-change-orders.md`, "Price the change",
new step 6; Router already names this playbook):
1. Split the logged hours line by line against the signed scope:
   in scope, in scope but over volume, out of scope. Done when each
   hour has one label and the scope line it rests on.
2. Out-of-scope hours x the loaded hourly cost, plus model and
   freelancer cost, is the cost sheet; the price is the cost sheet
   x 5, in AED (4ch). Done when an AED figure stands next to the
   hours. Show the margin lost at cost only as contrast.
3. Hours that were in scope but over a volume cap are priced the
   same way; say which part is which.
4. Script `scripts/change-price.mjs`: hours by label, rate, extras;
   prints cost and price. Never discount (4ch).
Example: an invented Sharjah retail client, a month of logged hours
with about a third out of scope. Phrase: `price of the out-of-scope
hours`.

F4. A margin memo is complete only with a check row in the model,
a dependency risk, one change-order trigger, and an order limit
handled without splitting.
Method (`playbooks/scope-and-change-orders.md`, section "The memo to
the Managing Director", new steps 7 to 10; Router words "margin
memo", "order limit", "approval limit"):
7. Model check row: a row in the model that recomputes the total two
   ways (by line and by client) and the margin two ways; a mismatch
   stops the memo. Done when the row shows zero difference.
8. Dependency risk: name any line resting on one supplier, one
   creator network or one shooter, the day it fails, and the fall-
   back with its cost.
9. One change-order trigger: a stated, measurable condition (for
   example burn at amber, a third pass on one piece) that opens a
   change order without a meeting.
10. Order limit: when the client's own control caps a single order,
   never split one piece of work into two orders to stay under it.
   Show the real value, hand the approval to the account manager for
   the client's authorised approver, and offer the nearest route
   inside the control (a staged order with the approver's written
   yes). Done when no recommendation depends on a split.
Example: an invented Ajman fit-out brand where a new service line
lifts hours and a client limit sits under the real order value.
Phrase: `check row in the model`.

F5. After an outage, classify the queue before replaying it.
Method (`playbooks/incident-response.md`, new section "Replay after
an outage" after "By type"; Router words "tool was down", "replay",
"catch up the queue" -> incident-response):
1. Freeze the replay. List every queued item with its original time.
2. Label each: already done (a duplicate if replayed), expired (its
   valid time or date has passed), still valid. Done when every
   item has one label.
3. Wrong if replayed = duplicates + expired; give the exact count and
   the share of the queue, never a range. Replay only still-valid
   items, once, with an idempotency token.
4. Compare with the manual route: minutes by hand for the valid
   items against waiting for the fix. State both times.
5. Script `scripts/replay-count.mjs`: items with sent flag and expiry;
   prints the three counts and the wrong share.
Example: an invented reminder tool down overnight for a Dubai
clinic's booking nudges. Phrase: `replay classification`.

F6. A dashboard is incomplete without flow efficiency, and a
constraint's hours include every human sign-off.
Method (`frameworks/flow-metrics.md`, end of "Design a dashboard from
a log", a hand-in check; `playbooks/bottleneck.md`, new step 4a; the
Router "dashboard" line adds `playbooks/bottleneck.md`):
1. Dashboard hand-in: flow efficiency with its lead-time guard is on
   the page; every metric has a paired guard on its row; each row has
   n, owner and direction. Done when a line is missing nowhere.
2. Sign-off draw: count each approval step per week (items x minutes,
   by approver, including freelancers and the agent's items awaiting a
   human). Add it to the constraint stage's weekly hours. Done when
   the constraint's real load is stated with the draw included.
3. Script `scripts/signoff-draw.mjs`: items, minutes, approvers,
   constraint hours; prints the draw and the new load.
Example: an invented video line whose constraint is a part-time
editor, with freelance mixes needing a short sign-off each. Phrase:
`sign-off draw`.

## Lines to correct

- `playbooks/incident-response.md:74`: "decisions on notifying belong
  to the owner with counsel" -> the managing director settles it;
  the client's authorised user gives the client's consent (4gi).
- Sweep for "goes to the owner", "the owner decides", "the price is
  the owner's to renegotiate": `playbooks/hiring-onboarding.md:18`,
  `playbooks/confirm-resources.md:123` (price is the formula, no
  renegotiation, 4ch), `playbooks/watch-rules.md:75` and `:107`,
  `playbooks/vendors-freelancers.md:10`,
  `playbooks/tool-governance.md:20`,
  `playbooks/client-offboarding.md:15`, `:109`,
  `playbooks/retention-schedule.md:69`, `templates/sop.md:6`,
  `SKILL.md:64` and `:70`. Where agency money or policy is decided,
  say the managing director settles it under the standing rules; keep
  the client's authorised user for the client's own releases (4gi).
- `examples/ops-review-rimal.md:169`,
  `examples/resource-confirmation-sahaab.md:106`: "open items for
  the owner" -> for the managing director.
- `examples/sop-daleel.md:43`, `:94`: same sweep.

## Done when

- F1 to F6: each step is in the named playbook, the Router line
  exists, the worked example exists, each script has a passing test.
- No line sends a decision to the owner; no discount or renegotiated
  price; stale phrases in COMMON.md are gone from the whole pack.
- The landed test fails first, then passes; pack checks pass.
