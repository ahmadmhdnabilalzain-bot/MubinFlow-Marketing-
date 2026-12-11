# Playbook: tracking broke and the budget ran away

Verified: 2026-12-11

## Trigger

Platform results and the shop's orders stop agreeing (a platform count
twice or half the orders), or spend passes the daily cap with no matching
rise in orders. Often both start on the same day, after a site or checkout
change. Worked example:
[Najma incident](../examples/najma-tracking-incident.md).

## Order of work

Stop the loss, protect the learning, repair the signal at its source,
reconcile to the orders, then tell the client the cost. Never reverse it:
a repaired tag under a runaway budget still burns cash.

## The first hour

1. Minute 0 to 10, alone: read the three counts that cannot be argued
   with: orders in the shop database, spend by campaign and day, and the
   change history (who changed what, when). Done when you can say which
   campaign spent over its cap and which edit did it.
2. Minute 10 to 15, alone, a safe stop: pause only the campaign that is
   over its limit. A stop rule in [guardrails](../frameworks/guardrails.md)
   has tripped (spend above 130% of the daily cap on Google). Log it and
   tell the performance lead and account manager at once. Leave Meta and
   Search on plan: they did not overspend. Starting again is a release.
3. Minute 15 to 25, prepared: write the corrected daily budget back to
   the plan figure for the paused campaign, ready for release. Do not
   edit it live: the restart is the person's release.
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

Worked from the example (302 orders, AED 168, contribution AED 61):

| Line | Sum | Result |
|---|---|---|
| Revenue Friday to Sunday | 302 x 168 | AED 50,736 |
| Contribution | 302 x 61 | AED 18,422 |
| Spend | 3,000 + 3,000 + 10,700 + 3 x 2,000 | AED 22,700 |
| Planned spend | 3 x 5,000 | AED 15,000 |
| Overspend | 10,700 - 3,000 | AED 7,700 |
| Blended return | 50,736 / 22,700 | 2.23 |
| Break-even return | 168 / 61 | 2.75 |
| Return on plan | 50,736 / 15,000 | 3.38 |
| Result after ads | 18,422 - 22,700 | -AED 4,278 |
| Result on plan | 18,422 - 15,000 | +AED 3,422 |

Demand test for the overspend: orders on the overspend day were 101 against
a normal 100. The extra AED 7,700 bought no visible gain, so the loss is
the whole overspend.

Platform counts:
- Meta 71 purchases a day is about double 35: a browser pixel and a server
  plugin both fire with no shared event ID. The number is false, and "6" is
  no basis to double the budget. Rebuilt from the normal 35 a day, return
  is 35 x 168 / 2,000 = 2.94, 7% above break-even: fine, not great.
- Platforms already claimed more than the shop sold before the fault
  (74 Google + 35 Meta = 109 against 100 orders). Never add platform
  counts; read each platform against orders only.
- Google fell from 74 to about 19 because the checkout drops the click ID
  for shoppers who are not logged in (96 of 302 orders carry one). The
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
"catch up". Example: AED 152,000 - 57,700 spent = AED 94,300 over the 21
days from 11 to 31 January = about AED 4,490 a day. Keep the 3 to 2
split: about AED 2,690 Google, AED 1,800 Meta. Restart the paused campaign
at its plan budget only on release.

## What you say about a refund

Do not promise one. Credits cover invalid clicks, not the client's own
edit made by a person with an admin seat. The account manager may ask the
rep, with the facts, and sets the client's expectation at none.

## Message in three lines (CFO and founder)

1. Loss: about AED 7,700 over plan on Sunday; spend cost AED 4,278 more
   than the orders earned over the weekend.
2. Cause and state: a checkout change broke the signals and a budget
   edit multiplied spend; the budget is back, tracking is being repaired.
3. Next read: Thursday, against orders; no money is promised back.

## Change log entry

Claim (what was reported), source (database, billing, history), action
(pause, decline, exclusion), owner, time to the minute, and who released.

## Failure modes

- Switching off the whole account: loses the campaigns that were fine.
- Raising budgets or creating a new conversion action to "restart".
- Asking for the login, or taking the developer's word that tags are fine.
- Reading the weekend as evidence about the campaigns.
