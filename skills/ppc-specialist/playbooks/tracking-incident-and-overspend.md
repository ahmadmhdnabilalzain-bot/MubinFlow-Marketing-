# Playbook: tracking broke and the budget ran away

Verified: 2026-12-11

## Trigger

Platform results and the shop's orders stop agreeing (a platform count
twice or half the orders), or spend passes the daily cap with no matching
rise in orders. Often both start on the same day, after a site or checkout
change. Worked example:
[Fanar incident](../library/examples/fanar-tracking-incident.md).

## Order of work

Stop the loss, protect the learning, repair the signal at its source,
reconcile to the orders, then tell the client the cost. Never reverse it:
a repaired tag under a runaway budget still burns cash.

## The first hour

1. Minute 0 to 10, alone: read the three counts that cannot be argued
   with: orders in the shop database, spend by campaign and day, and the
   change history (who changed what, when). Done when you can say which
   campaign spent over its cap and which edit or rule did it. Method:
   a budget that moved with no person's edit is an automated rule:
   read the rules list as well as the change history.
2. Minute 10 to 15, alone, a safe stop: pause only the campaign that is
   over its limit. The safe stop in [guardrails](../frameworks/guardrails.md)
   applies: spend is above plan (above the platform's daily maximum,
   175% on Meta or twice on Google, it is an incident). Log
   it and tell the performance lead and account manager at once. Leave
   the campaigns that did not overspend on plan. Turn off the automated
   rule that raised the budget: the rule, not the whole account.
   Starting again is a release.
3. Minute 15 to 25, prepared: write the corrected daily budget back to
   the plan figure for the paused campaign, ready for release. Do not
   edit it live: the restart is the client's release.
4. Minute 25 to 40, alone: decline both auto-apply recommendations
   ("fix conversion tracking" and "raise budgets"). Read each first: the
   first edits goals you have not checked; the second spends more on a
   signal you have just shown is false. Turn auto-apply off for both.
5. Minute 40 to 60: ask the client for a least-privilege role for the
   developer (standard or read-only in the ad accounts and the tag
   manager), never an agency login and never the client's password. The
   agent never asks for or takes a login; the account manager sends the
   request.

## Which numbers to trust

Trust, in this order: orders in the database; spend from the billing
statement; contribution = orders x contribution per order. Do not trust
platform conversions until they match the orders within about 10%.

Worked from the example (243 orders, AED 210, contribution AED 78):

| Line | Sum | Result |
|---|---|---|
| Revenue Friday to Sunday | 243 x 210 | AED 51,030 |
| Contribution | 243 x 78 | AED 18,954 |
| Spend | 3 x 2,400 + 1,600 + 2,300 + 3,900 | AED 15,000 |
| Planned spend | 3 x 4,000 | AED 12,000 |
| Overspend | (2,300 - 1,600) + (3,900 - 1,600) | AED 3,000 |
| Blended return | 51,030 / 15,000 | 3.40 |
| Break-even return | 210 / 78 | 2.69 |
| Return on plan | 51,030 / 12,000 | 4.25 |
| Result after ads | 18,954 - 15,000 | +AED 3,954 |
| Result on plan | 18,954 - 12,000 | +AED 6,954 |

Method: orders x price, orders x contribution, spend from billing, then
the same on plan. Here the weekend still made money, so the message is
not "a loss": it is AED 3,000 spent for nothing visible (6,954 less
3,954). Say which it is before the CFO does.

Demand test for the overspend: orders on the overspend day (Sunday) were
81 against a normal 80. The extra AED 3,000 bought no visible gain.

Platform counts:
- Meta 49 purchases a day is about double a normal 24: a browser pixel and
  a server plugin both fire with no shared event ID. The number is false,
  and "6.4" (49 x 210 / 1,600) is no basis to raise the budget; the rule
  that did so read it. Rebuilt from the normal 24 a day, return is 24 x
  210 / 1,600 = 3.15, 17% above break-even: fine.
- Before the fault the platforms summed to the orders (56 + 24 = 80).
  Never add platform counts; read each platform against orders only.
- Google fell from 56 to about 15 because the checkout drops the click ID
  for shoppers who are not logged in (71 of 243 orders carry one). The
  campaigns are not worse; they are blind, and bids fall with the signal.

## Repair, in order

Meta:
1. One event route only: keep the server route or the browser pixel, not
   both, or send both with the same event ID so Meta keeps one [S8].
2. Run Test Events on a real order: one purchase, event ID shown on both,
   deduplicated. Check event match quality afterwards.
3. Make no ad set edits. Do not read Friday to Sunday for any decision.

Google:
1. The developer restores click ID capture at checkout for every shopper,
   not only logged-in ones. Test with an order from a fresh browser.
2. Turn on enhanced conversions from hashed email, which is on every order
   [S34].
3. Set a Smart Bidding data exclusion for the outage dates, plus the
   conversion delay: exclusions apply to clicks, so exclude at least 90%
   of the clicks with problems [S832][S833]. Do not remove it later.
4. Import the down window only, keyed to order ID, so the fixed tag does not
   count an order twice. Do it for reporting, at least 5 days after the
   exclusion was applied [S833]. Imports do not replace the exclusion.
5. No new primary conversion action; no change of goal or attribution
   without release. A new action starts a new learning from nothing.
6. Expect bids to dip for a few days; keep the budget near history, not
   higher, until the orders match.

## What is left alone, and why

Search and Meta campaigns on plan; creative; audiences; target ROAS,
until the data exclusion has stabilised (Google says a few days, and one to
two conversion cycles when a week or more of clicks was hit) [S833].
Every extra change makes the cause harder to name.

## The new daily budget

Remaining budget over the days left, held at or below, never raised to
"catch up". Example: AED 124,000 - 71,000 spent = AED 53,000 over the 14
days from 18 to 31 January = about AED 3,786 a day. Keep the 3 to 2
split: about AED 2,271 Google, AED 1,514 Meta. Restart the paused campaign
at its plan budget only on release. Method: month cap less month to
date, over the days left, split in the plan's ratio.

## What you say about a refund

Do not promise one. Credits cover invalid clicks, not the client's own
edit or rule made by a person with an admin seat. A written question to
the platform with the facts may go; nobody calls a rep. The client's
expectation is set at none.

## Message in three lines (CFO and founder)

1. Cost: AED 3,000 over plan for no extra orders; the weekend still
   made AED 3,954 after ads, AED 3,000 less than on plan.
2. Cause and state: a checkout change broke the signals and a budget
   rule multiplied spend; the rule is off, tracking is being repaired.
3. Next read: Thursday, against orders; no money is promised back.

## Change log entry

Claim (what was reported), source (database, billing, history), action
(pause, decline, exclusion), owner, time to the minute, and who released.

## Failure modes

- Switching off the whole account: loses the campaigns that were fine.
- Raising budgets or creating a new conversion action to "restart".
- Asking for the login, or taking the developer's word that tags are fine.
- Reading the weekend as evidence about the campaigns.
