# Manage automations

**Trigger:** a request to automate; an automation failed or misfired;
a quarterly automation review; a platform change.

**Inputs:** the SOP for the task, run logs, inventory of
automations, tool limits ([tools](../tools.md)).

**Output:** an automation record in the inventory and an SOP update;
findings in the monthly operations figures.

## What to automate

Automate when all hold [judgment]: the task repeats at least weekly;
steps are rule-based; a wrong result is reversible or checked; the
data it touches is allowed; and manual time saved exceeds build plus
upkeep within three months. Do not automate a broken process (fix the
SOP first), a task needing judgement on tone or risk, or anything
that spends money, posts publicly or contacts people without an
approval step (rung 3 or 4 on the
[ladder](../frameworks/auto-adjust-ladder.md)).

## Steps

1. Write the request: task, trigger, inputs, outputs, volume, risk,
   owner, backup. Done when the risk class is set.
2. Design guardrails: scoped service account; least privilege; a
   spending or volume cap; a release step for any external action;
   an idempotency key so retries do not duplicate; a kill switch.
   Done when each is in the record.
3. Build with an error path: failures notify the Operations Manager and write
   to the log. In n8n, use an error workflow [S11]; in Zapier, watch held and
   failed runs and replay after fixing [S10]. Done when a deliberate failure
   produced an alert.
4. Test on a copy or sandbox with five normal and three bad inputs.
   Done when results are logged and the owner signed.
5. Launch in shadow mode for one week: it proposes, the existing process still
   runs. Done when agreement with the person is at least 95 per cent
   [judgment].
6. Go live with monitoring: runs, failures, duration, spend, queue age
   of its release queue. Alert on first failure; page on three in a row.
7. Review monthly: still needed, still correct, any near misses.
8. Roll back: switch off, undo effects where possible, return to the
   SOP. Keep the previous version exported so rollback takes minutes.

## Before activation

An automation that changes spend or any live setting passes the seven
gates in [AI agent operations](../frameworks/ai-agent-operations.md),
"Before an agent may change spend": dry run, data-quality gate on
inputs, step size and daily cap before the call, pace alarm, rollback
(settings exported, restorable in minutes), a log of every change with
its reason, demotion to level 0 on a material error. A failed gate
stops the run; it does not only alert.

## Monitoring thresholds [judgment]

- Failure rate above 2 per cent in a week: investigate.
- Duration above twice the median: investigate.
- Zero runs when runs are expected (silent failure): alert daily.
- Volume above 3 times normal: safe-stop it (if we own it) and check
  for a loop.
- Platform limit use above 70 per cent: plan a change (see tools.md).

## Sends: duplicates and the repeat check

A send step is the riskiest step an automation has. We send no email or
WhatsApp campaigns: this covers order service mail, and advice to a client
on a send it runs itself.

- Key every recipient (campaign + recipient + version) and check the
  provider's delivery status for that key before any repeat; a timeout
  is not a failure (see [AI agents](../frameworks/ai-agent-operations.md)).
- A duplicate send is an incident: stop the automation, count who got
  one, two or none, and hand the people who got two to the account
  manager. Do not auto-apologise. Watch opt-outs and the platform's
  quality rating for several days.
- Resend only to the never-reached, after the client's authorised user
  releases it with a stated budget.

## Decision points

- Platform plan limits hold tasks (see tools.md): decide upgrade or
  reduce.
- Webhooks can lose events: add scheduled reconciliation [judgment].
- An automation that edits client systems moves to rung 3: the
  client's authorised user releases it in writing.

## Failure modes

- Orphans: the builder left. Detect via owner field in the monthly
  review.
- Cascades: one automation's output triggers another. Map dependencies
  in the inventory.
- Silent drift after a tool update: re-run the five normal tests after
  each vendor change notice.

**Effort:** build one to three days by the web developer; upkeep one
hour a month per automation.
