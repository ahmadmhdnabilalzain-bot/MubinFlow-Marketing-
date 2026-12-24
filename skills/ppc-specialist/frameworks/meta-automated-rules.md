# Meta automated rules: recipes with safeguards

Verified: 2026-12-10

Use when a client or plan asks for rules inside Meta Ads Manager that
pause, notify or change budgets. Rules act in the client's name, so they
sit inside the signed limits in [guardrails](guardrails.md) and are
logged like scripts ([API and automation](api-automation.md)).

## What a rule is

A rule checks campaigns, ad sets or ads on conditions you set and then
notifies you or changes something. You choose the trigger, the action
and the objects it covers, and Meta still expects you to watch results
[S162]. Meta keeps pages on the conditions and the limits of rules; read
them in the account before relying on a rule type, since limits change
[S162][unverified].

## Rules for every rule

1. Notify first. Run each new rule as "notify only" for a full week; read
   what it would have done; then switch the action on [judgment].
2. A floor of evidence: no rule judges an object that has spent less
   than 3 times the target cost or has fewer conversions than the
   [bidding](bidding.md) volume for its window; never inside learning.
3. Ceilings in the rule itself: a budget rule may raise a budget by at
   most 20%, at most once in 7 days, and never above the plan's cap for
   that campaign ([guardrails](guardrails.md) rules 2 and 3).
4. A rule may pause and notify at any level; one that raises spend or
   restarts anything needs the client's standing release "budget and bid
   limits"; above it the client releases [judgment].
5. Name each rule with the date, owner and reason; log changes made by
   it in the change log the next morning.
6. One rule per job; two rules on the same object can fight (one pauses,
   one raises).
7. Switch off or revisit rules in a peak week (Ramadan, White Friday),
   when cost and conversion lag move together [judgment].
8. Never use a rule to dodge a policy or an edit freeze: a rule that
   edits targeting or creative resets learning ([bidding](bidding.md)).

## Recipes

Amounts in AED; replace with the plan's target and cap.

### A. Cost ceiling pause (safe stop)

- Applies to: ads, not campaigns.
- Condition: cost per result above 1.5 times the target for the last 7
  days, and spend above 3 times the target, and the ad out of learning.
- Action: pause and notify.
- Check: a rule never pauses the last active ad in an ad set; it notifies
  and the agent adds the replacement first
  ([Andromeda](../playbooks/meta-andromeda.md): replace, then retire).
- Example: target AED 120, so spend above AED 360 and cost above AED 180.

### B. Sustained return, budget up

- Applies to: campaigns on ad set or campaign budgets.
- Condition: return on ad spend above the break-even target plus 20% for
  7 days and at least the learning volume in conversions
  ([break-even](break-even.md)).
- Action: raise the daily budget by 15%, once in 7 days, to a ceiling in
  the plan; notify.
- The 20% to 30% steps every 3 to 5 days seen in some courses are not
  used here; the guardrail is one step a week.

### C. Spend alarm

- Condition: spend today above 90% of the daily cap before 6pm UAE time.
- Action: notify only; a pause follows only by the safe-stop rule.

### D. No-delivery alarm

- Condition: zero spend for a day on a live ad set, or no impressions for
  six hours in the daytime.
- Action: notify; check the account spending limit, payment and ad
  review first ([bids and budgets](meta-bid-and-budget.md)).

### E. Scheduled pause

- Condition: a time or date.
- Action: turn off an offer campaign at the deadline stated in the ad,
  so the ad never outlives its true deadline [judgment]. Pair with a
  matching "turn on" only if the client has released the start.

### F. Quality drop notify

- Condition: cost per qualified lead from the client's sheet, not the
  platform, above 1.3 times the target for 5 days.
- Action: this needs data outside Meta, so use a report and an agent's
  read, not a rule.

## Failure modes

- A pause rule firing on day two of a new ad. Detect: the rule has no
  spend or conversion floor.
- A budget rule and a person both raising. Detect: the change log shows
  two raises in a week.
- A rule left on after the client's deadline moved. Detect: the monthly
  review of rules finds an orphan.
- Platform conversions used for a rule when the client's record
  disagrees by more than the tolerance: act on notify, not on pause.
