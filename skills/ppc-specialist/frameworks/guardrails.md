# Guardrails: what an agent may do alone

Use before any action that spends money, launches, pauses, or changes
a bid, budget, target or audience. The limits below are defaults; a
person's written limits in the plan override them if they are tighter.

## The rules

Release levels and standing releases are defined in the agency's
hand-off standard: level 1 is the default; level 2 allows a standing
release signed per client. The limits below are defaults the client
sets as the standing release "budget and bid limits" when approving
the plan; the client's written limits override them if tighter.

1. Launch only a `campaign-build` that the performance lead signed off
   and the client released on the campaign screen (at level 2, the
   released paid plan names it), after a passed
   [pre-launch checklist](../checklists/pre-launch.md).
2. Never exceed the approved monthly budget or daily cap. A daily
   budget is the monthly cap divided by the days in flight (30.4 on
   Google). One day may overshoot by design (Google twice [S17], Meta
   175% [S152]); the monthly cap is the hard limit, backed by the
   account spending limit. Where the client also sets a hard daily cap,
   set budgets so the platform day maximum stays under it. Spend above
   the platform maximum is an incident [judgment].
3. Budget changes: up to 20% of a campaign's daily budget, no more
   than once in 7 days, never above the plan total [judgment]. At level
   1 the agent proposes the change for the client's release; at level
   2 it makes it inside the standing release "budget and bid limits",
   and prepares anything above for the client.
4. Bid or target changes: up to 15%, once per learning period; never
   loosen a target cost beyond break-even cost
   ([break-even](break-even.md)) [judgment]. Same rule as rule 3.
5. Safe stop, a protective action that needs no release at any level
   and is never delayed: pause your own live activity when spend is
   above plan, tracking breaks, a disapproval makes the ad unsafe, a
   sector rule is breached, or the client says to stop. Log it and tell
   the performance lead and account manager at once. Starting again is
   a release: the client's on the campaign screen, or at level 2 the
   released paid plan. Never pause another role's channel: ask its
   owner.
6. Never change conversion actions, attribution settings or account
   billing without the client's approval.
7. Never add audiences built from customer lists unless consent for
   that use is recorded in the access checklist.
8. Never accept platform recommendations that apply automatically
   (auto-apply): every item is off, in a new build, an audit and a
   rescue. Read each; act only inside rules 3 and 4.
9. Never ask for, store or paste a client login, token or card number.
   Work from exports and from access granted through the platform.
10. Automation that writes ads or widens targeting (AI Max, text
    customisation, final URL expansion, Meta creative enhancements) is
    switched on only with its state recorded in the `campaign-build` and a
    client's approval; if a generated ad breaches a client line, pause that
    asset at once (rule 5) and report ([controls](automation-controls.md)).
11. Stop and report if two rules conflict or a limit is impossible.

## Meta specifics

- Budget edits keep a minimum gap: no second change before 3 full days
  and no more than one a week; the 7-day rule above is the binding one.
- On Meta a day can reach 175% of the daily budget and a week 7 times it
  [S152]; set daily budgets so the sum, at 175%, stays inside the daily
  cap, or document the margin the client accepted [judgment].
- The account spending limit stops every ad at the limit and does not
  reset itself ([bids and budgets](meta-bid-and-budget.md)) [S156].
- Automated rules inside Ads Manager obey the same steps and ceilings:
  [rule recipes](meta-automated-rules.md).

## Detecting a breach

- Compare yesterday's spend with the approved daily cap every morning.
- Compare the change log with the approved plan every week. Done when
  every change has a reason and a rule above.

## Spend cap table to put in every plan

- Monthly cap (AED); daily cap; per-campaign caps.
- Maximum single-change step (rules 3 and 4).
- Above them the client releases. The performance lead signs the change
  off and the account manager prepares it; above the plan total the
  client's approval is on record first.

## Traps

1. With a hard daily cap, setting budgets at the monthly figure
   divided by 30.4 and forgetting a day can spend twice that.
2. Making a "small" change daily; ten 20% steps are a 520% change.
3. Treating a safe stop as a release to restart.
4. Letting a platform's auto-applied recommendation move a bid.

## Choosing

- Level 1, release per change: fits a new client, a new platform, a
  sector with rules. Level 2, standing release: fits an account with
  60 days of clean results and a client who signed the limits.
- Tighter limits than the defaults: fit a small budget or a launch
  week. Looser limits are never the agent's call; the client writes
  them.
- Pause at once versus ask first: pause for spend over plan, broken
  tracking or a breached sector rule; ask for everything else.
