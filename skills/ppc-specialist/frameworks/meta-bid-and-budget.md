# Meta bids and budgets: strategy ladder, budget type, spend limit

Verified: 2026-12-10

Use to pick a Meta bid strategy, to choose between campaign and ad set
budgets, to read what daily and lifetime budgets really allow, and to
set an account spending limit that does not stop delivery by surprise.
Learning volumes live in [bidding](bidding.md); do not restate them.
Any projection of results a week per ad set names its cost basis: the
cost goal, an estimate, or last month's actual; give the figure on that
basis and mark which it is [judgment].

## The bid strategy ladder

Meta groups bidding in three types [S146]:

1. Highest volume (spend-based): gets the most results for the full
   budget; no cost aim. Default for a first build and for any campaign
   under about 50 results a week, where a cost aim cannot be met anyway
   [S146][judgment].
2. Highest value (spend-based): spends the budget on the highest-value
   purchases; for catalogues with unequal order values [S146].
3. Cost per result goal (goal-based): holds the average cost near a
   figure you set. Meta does not guarantee adherence [S146]. Set it at
   or under break-even CPA ([break-even](break-even.md)) [judgment].
4. ROAS goal (goal-based): needs the "maximise value of conversions"
   performance goal; not guaranteed either [S146][S148]. Meta suggests
   50 to 100 or more conversions a week for goal-based bidding [S146].
5. Bid cap (manual): a ceiling on the bid per estimated action in every
   auction. It is for people who can calculate the right bid; if the aim
   is only to control cost, Meta points to cost per result goal [S147].

Rules:

- Climb one rung at a time and only when a rung's condition is met:
  highest volume first; a cost goal once the 30-day cost per result is
  stable within about 20%; bid cap only with a tested conversion rate
  [judgment].
- Cost goal or ROAS goal on iOS 14.5 or later traffic needs an ad set
  scheduled for at least 3 full days [S148].
- Changing the bid strategy is a significant edit and resets learning
  ([bidding](bidding.md) Meta section).
- A goal that sits below what the auction will give makes delivery
  shrink. Read "learning limited" and spend before blaming the creative
  ([auction](auction.md) decision rule 5).

## What you are charged for: click, impression, other

The "when you get charged" choice says which event takes money from the
budget. Options depend on the objective, and a new ad account must first
spend a set minimum charged on impressions before other choices open
[S174]. Say it plainly to clients:

- Impression billing suits reach and awareness; many impressions do not
  mean clicks.
- Goal-based optimisation (leads, purchases) shows the ad to people
  likely to act, whatever the charge event is. Judge it on cost per
  result, never on cost per click [judgment].
- CPM and CPC are billing facts, not goals. A low CPC with no outcomes is
  a failed result ([auction](auction.md) decision rule 4).

## Daily or lifetime budget

- A daily budget is an approximate spend per day over the week from
  Sunday to Saturday. On a good day Meta may spend up to 75% more; the
  day never passes 175% of the daily budget, and the week never passes
  seven times the daily budget [S152].
- With ad set budget sharing on, up to 20% of flexible daily budget may
  move to other ad sets [S152].
- A lifetime budget is a cap for the whole run; Meta may spend more on
  days with better opportunities [S153]. Use it for a dated promotion
  with a fixed pot (White Friday, an Eid sale), and daily budgets for
  steady campaigns [judgment].
- A mid-week change prorates the rest of the week and adds up to 25% of
  the daily budget as flexibility. Example from Meta: cut from 100 to 50
  at midnight on Wednesday and the rest of that week cannot pass 212.50
  [S154]. Expect a day or two of uneven spend after any change.
- Lowering a lifetime budget: the new figure cannot fall below spend so
  far plus 10% of the last two days' spend [S155]. This is not the
  account spending limit, which is set to the cap itself [S40500].
- Scheduling: the ad is reviewed first, so a start time can pass without
  delivery; see [launch](../playbooks/launch-72h.md) [S160].

Budget in the week of Friday and Saturday: Meta's budget week runs
Sunday to Saturday [S152], and the UAE working week is Monday to Friday
with a Saturday and Sunday weekend [judgment]. Read weekly results Monday
to Sunday in reports, but expect Meta's flexibility to be spent inside
its own week.

## Campaign budget or ad set budgets

Advantage+ campaign budget (once called campaign budget optimisation)
spreads one budget across ad sets in real time and needs at least 2 ad
sets [S149].

Use campaign budget when [S151][judgment]:

- you value the ad sets the same and judge at campaign level;
- the ad sets target distinct people, not overlapping ones;
- you want fewer budgets to manage.

Use ad set budgets when [S151]:

- you must control the spend of each ad set (a restricted offer, a
  capacity-limited service, one emirate);
- the ad sets differ a lot in value or audience size, or have mixed
  goals or bid strategies.

Operating rules for campaign budget [S150]:

- Stay under 70 ad sets; above that, edits are limited.
- Do not pause and unpause ad sets by hand, and do not pause low-delivery
  ad sets; fix or remove them. Adding an ad set takes about 2 hours for
  the system to re-balance.
- Use ad set spend limits sparingly; many limits plus a cost control can
  stop delivery. If limits matter, use ad set budgets.
- Read results at campaign level, not per ad set; large audiences will
  take most of the money [S150][S149].
- Move to campaign budget from ad set budgets once there are 3 or more
  ad sets with distinct audiences [judgment].

## Minimum budget and the learning sum

- Meta says a cost per result goal needs a daily budget of at least 5
  times the goal [S155]. That is a floor to avoid under-delivery, not
  enough to leave learning.
- Learning needs daily budget times 7 divided by the goal cost to reach
  50 ([bidding](bidding.md)). Example: a goal of AED 120 needs at least
  AED 857 a day per ad set, against Meta's floor of AED 600. If the plan
  cannot fund AED 857, merge ad sets or optimise a higher event
  [judgment].

## Account spending limit

- It is a lifetime cap on what the account may spend, and it is not a
  budget [S156]. At the limit all ads pause, yet Ads Manager still lists
  them as active; only a notification says otherwise [S156].
- It does not reset itself at month end. An admin resets the amount
  spent, or removes or changes the limit; the reset takes about 15
  minutes. Some accounts may be offered an automatic reset on the 1st of
  each month [S157][S156].
- Set it to the agreed cap itself, with no margin, and diarise the
  reset [S40500]. The plus 10% rule is for lowering a lifetime budget
  only [S40501][S155], never for this limit. At each month start, check it
  first, because a missed reset stops every
  campaign ([guardrails](guardrails.md) rule 2) [judgment].
- If ads stop with budget left, check four things in order: the account
  spending limit, a Meta daily spending limit on the account, a failed
  payment, then ad review [S156][judgment].
- Accounts paid from available funds cannot set this limit [S156].

## Budget stability

- Guardrail: one budget change a week, at most 20%
  ([guardrails](guardrails.md) rule 3). The platform view: edits to
  budget and bid do not restart ad review [S158], yet each edit still
  muddies the reading.
- Do not read a budget test before 3 full days after any change, and not
  before learning ends [judgment].

## Failure modes

- Cost goal below break-even reality: spend shrinks, the client blames
  the creative. Detect: delivery falls the day after the goal is set.
- Campaign budget with one huge audience and one tiny one: the tiny one
  gets nothing. Detect: spend per ad set under 5% of the campaign.
- Spending limit left from last month. Detect: ads "active" with no
  spend and a notification in Payment settings.
- Bid cap set from a hunch. Detect: delivery near zero.
