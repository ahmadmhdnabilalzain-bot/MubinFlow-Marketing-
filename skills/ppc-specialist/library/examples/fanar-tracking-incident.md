# Example: incident note for Fanar Candles (fictional)

Client: Fanar Candles, online shop. Author: `ppc-specialist`. Brief
time: Monday 18 January 2027, 08:00. For the performance lead and the
account manager. Method:
[playbook](../../playbooks/tracking-incident-and-overspend.md). Invented
figures. Monthly cap AED 124,000 (daily AED 4,000: Google 2,400, Meta
1,600); order AED 210, contribution AED 78, normal 80 orders a day.

## 1. The first hour

| Min | Step | Level | Owner |
|---|---|---|---|
| 0-10 | Read orders, spend, history, rules | alone | ppc |
| 10-15 | Rule off; pause Meta (AED 880 since 00:00) | safe stop | ppc |
| 15-25 | Prepare Meta budget back to 1,600 | prepared | lead |
| 25-40 | Decline both auto-apply tips | alone | ppc |
| 40-60 | Tell the client what broke; ask their developer to fix | ask | AM |

Meta's budget was 3,900 by Monday, raised by the rule from 1,600.
Google and the rest stay on plan. The restart is a release.

## 2. Numbers

Orders 83 + 79 + 81 = 243; 243 x 210 = AED 51,030; contribution 243 x 78
= AED 18,954. Spend AED 15,000 against AED 12,000 planned: AED 3,000
over. Blended return 3.40 against break-even 2.69 (4.25 on plan). After
ads +AED 3,954, against +AED 6,954 on plan: the weekend made money and
the overspend cost AED 3,000. Sunday orders 81: it bought nothing
visible. Meta 49 is double 24, so "6.4" is false; the true level is
about 3.15, 17% above break-even. Google normal 56 + Meta 24 = 80 =
orders before the fault.

## 3. Repair

Meta: one route with one event ID, test events, match quality, no ad set
edits, Friday to Sunday not read, the rule stays off until the signal
matches orders for a week. Google: developer restores click ID capture
for every shopper (71 of 243 orders carry one), enhanced conversions
from hashed email, data exclusion for 14 to 17 January plus delay,
import of the down window keyed to order ID after 5 days, no new
primary action.

## 4. Budget

AED 124,000 - 71,000 spent = AED 53,000 over 14 days = about AED 3,786
a day, about AED 2,271 Google and AED 1,514 Meta. Held, not raised.

## 5. Message (CFO and founder)

Cost: AED 3,000 over plan for no extra orders; the weekend still made
AED 3,954. Cause: checkout change and a budget rule; rule off, tracking
in repair. Next read Thursday against orders. No refund is promised.

## 6. Change log

Claim: Meta rule raised budget on a false signal; source: billing,
rules list, change history; action: rule off and pause 08:15 Monday,
recommendations declined; owner: ppc-specialist; told performance lead
and account manager; restart waits for release.

## Traps in this case

- **Fixing the budget before the signal.** Restoring AED 1,600 while
  the rule is still on lets it raise the budget again; rule off first.
- **Reading 6.4 as truth.** Meta counted 49 for a day when 24 orders
  were real; a platform figure that doubles overnight is read against
  orders before any decision.
- **Re-importing the gap at once.** Imports wait 5 days and key on
  order ID; an early import double-counts orders the platform already
  modelled.
- **Declining only the recommendation you dislike.** Both auto-apply
  tips go, because either can change budget or bids unseen.
- **Giving the developer an owner role.** Least privilege: the role
  that fixes the tag, no billing.

## Choosing

- **Pause or cap.** Pause the platform whose signal is false and whose
  rule raised spend; cap, not pause, a platform that is only slightly
  wrong, because a pause restarts learning. Here Meta paused, Google
  held [judgment].
- **Who tells the client.** Cost and cause first, no refund promised;
  the account manager sends it, the specialist supplies the numbers.
- **Not this playbook when** spend is on plan and only the report
  disagrees: that is a [discrepancy](../../frameworks/discrepancies.md)
  read, not an incident.
