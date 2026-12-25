# Playbook: audit measurement and automation for planted faults

Verified: 2026-12-14 (vendor pages re-read today: [S18240], [S18239],
[S18237], [S18202], [S18201], [S18203]). **Trigger.** An account is handed
over, a new
bidding strategy is proposed, or a conversion total looks too high.
**Inputs.** Conversion actions and their counts, attribution settings,
the change log, the automation proposal.
**Output.** A fault list and a decision on each automation: accept
with a test, a cap and an owner; or constrain; or refuse.

## What the method rests on

A conversion counted by two tags is counted twice, and platforms
de-duplicate server and browser events only when both carry the same
event id, or external_id with fbp [S18240]. Attribution settings
change what is counted without changing what happened: Google keeps
data-driven and last click only [S18239], and Meta results under
different attribution models do not compare [S18237]. Google judges
Smart Bidding over 30 conversions, 50 for Target ROAS [S18202], and
a significant edit restarts Meta learning, which ends after about 50
results [S18201].

## Steps

1. **List every conversion action** with its source, window and
   whether it is primary. Done when each is on one line.
2. **Hunt the double count.** Two actions for one event; browser and
   server events without a shared id; a thank-you page loaded twice.
   Compare the platform total with the business-side count; a ratio
   above the measurement pack's tolerance starts the hunt.
3. **Check the attribution setting** against the decision it informs;
   one source of truth is named for the report.
4. **Read the proposed automation** against three needs: a test
   (holdout or time-boxed), a cap (no budget step above 20 per cent, a
   floor and ceiling) and an owner by agent id
   ([automation governance](../frameworks/automation-governance.md)).
5. **Decide each change:** accept with all three; constrain when one
   is missing; refuse when tracking is untrustworthy.
6. **Log** the decision and the reversal rule in the change log.

## Decision rules

- No automation is accepted without a test, a cap and an owner.
- A change inside the learning window waits.
- Releasing a budget change above the guardrails is the client's
  (release level, LEDGER 4a).

## Choosing

- Strategy status Learning: wait up to 7 days; change nothing else
  [S15717][S18203].
- Status Limited by budget with a healthy marginal return: raise budget in
  a step of up to 20 per cent in 7 days; if weak: narrow scope.
- Status Limited by bid limits: loosen the cap by one step and read.
- Automated recommendation to switch type: accept only with a written test
  and a stop rule; see the automation file.
- Client demanding manual control "for safety": offer guardrails instead
  of manual bidding.

## More traps

- Accepting every platform recommendation to lift an optimisation score.
- Leaving a strategy misconfigured on a shared budget.

## Failure modes

- Trusting the platform total; accepting automation "to see what
  happens"; an owner named as "the team".

## Effort

One to two hours an account.
