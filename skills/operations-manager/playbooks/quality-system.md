# Quality system

**Trigger:** an error reaches a client; first-pass yield falls; a new
workflow starts; the monthly review of the error log.

**Inputs:** error log, review decisions, sign-off declines, workflow
log, client complaints.

**Output:** review gates in the SOPs; an error-log summary and
corrective actions in the monthly operations figures.

## Review gates

Place a gate where an error costs far more later than now [judgment]:

1. Brief complete (before work starts).
2. Maker self-check against the checklist.
3. Peer or creative review (by the role's reviewer).
4. Claims and compliance check (by the compliance pack's rules, and a
   client expert for medical, legal or financial claims).
5. Pre-launch QA of tracking, links, speed, access (see
   [sign-off gates](sign-off-gates.md)).
6. Release (the client's authorised user at level 1; see release levels in
   [AI agents](../frameworks/ai-agent-operations.md)).

More gates is not better: each adds wait. Add a gate only with an
error pattern; remove one when its catch rate is under 2 per cent for
three months [judgment].

## Error log

One row per error: date, client, artifact id, stage found, stage
caused, type (brief, copy, design, data, build, tracking, publish),
severity (1 internal, 2 caught before client, 3 reached client, 4
public or financial harm), cost in hours, root cause, action, owner,
status. Log near misses too. Done when each error found by a client
has a cause and an action within two working days.

When two people code the same errors by cause, check
chance-corrected agreement before trusting the count:

1. Two people code the same sample of errors by cause, blind to each
   other. Done when both lists cover the same items.
2. Raw agreement = matches over items. Expected by chance = sum, over
   causes, of the two coders' shares of that cause multiplied.
   Kappa = (raw - chance) / (1 - chance). Apply by reading
   `skills/operations-manager/scripts/agreement-kappa.mjs <file>`
   (two columns of codes).
3. Read kappa, not raw agreement: below about 0.6 the cause codes are
   not yet reliable; do not rank causes or act on the ranking.
4. Fix the codes first: list the disagreeing items, merge or define
   the confusable causes, re-code a new sample. Done when a second
   kappa is on the log.

Worked example: [Burj Lane Studio](../examples/kappa-dubai-agency.md).

## Steps for corrective action

1. Contain: stop the bad item, fix or retract; tell the account
   manager if severity is 3 or 4.
2. Find the root cause with five whys, stopping where you can act
  [S39]; test the cause with data before changing the process.
3. Choose the action type: fix the SOP; add a check; change the tool;
   train; or accept the risk (with a name).
4. Set a metric and a date (see
   [continuous improvement](../frameworks/continuous-improvement.md)).
5. Verify at the date: the same error type should not recur in the
   next 20 items [judgment]. Done when logged as closed or reopened.

## Metrics

First-pass yield and rework rate by stage and cause (see
[flow metrics](../frameworks/flow-metrics.md)); escape rate (errors
found by client divided by all errors found); time to fix. Target
escape rate under 10 per cent [judgment].

## Decision points

- Repeated error from one person: check the process first (step 2),
  then coach privately.
- Repeated error from an agent: change its instructions or tests, and
  demote its autonomy until the test passes.
- Tight deadline: do not skip a gate; reduce scope or move the date.

## Failure modes

- Blame culture: errors hidden. Use blameless review [S52]: focus on
  systems, not people.
- Gate fatigue: reviewers approve without reading. Detect by review
  time under a minute on complex items.
- Checklist drift: items nobody checks. Prune quarterly.

**Effort:** thirty minutes per error; one hour monthly review.
