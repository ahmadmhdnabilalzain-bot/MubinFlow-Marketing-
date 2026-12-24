# Test plan (`experiment-plan`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-06
- Author: `cro-specialist`
- Status: signed off
- Built from: `cro-audit` v1, `optimisation-plan` v4,
  `measurement-plan` v2, `performance-report` v3
- Sign-off: `performance-lead`, 2026-12-07
- Client approval: Layla (founder), 2026-12-08, written approval of
  the delivery wording filed in the client folder
- Release: Layla (founder), 2027-01-08, level 1

## Test
- Test id and name: RR-07, "Delivery promise above the buy button".
- Owner: `cro-specialist`; planned start 2027-01-11, planned end
  2027-02-01.
- Linked finding: F3 in the Rimal `cro-audit`, evidence grade B (41 of
  60 survey answers ask when the beans arrive).

## Hypothesis
- Statement: because 41 of 60 survey answers on the product page ask
  when the beans will arrive and recordings show scrolling to the
  footer for delivery terms, showing "Roasted to order, delivered in 1
  to 3 days in Dubai and Abu Dhabi, 2 to 4 elsewhere; free delivery
  over AED 150" under the price for all visitors will raise product
  page to purchase rate from 2.4% by about 25% relative, because it
  removes the delivery-time doubt at the point of decision. Delivery
  cost surprises are the leading stated reason for abandonment in
  Baymard's survey [S6].
- Why this size: the finding is large and the change is visible; a
  smaller effect would not be detectable at this traffic.
- Worth: each extra purchase adds AED 53.59 of contribution before
  advertising. A rise from 2.4% to 3.0% on 11,000 sessions a week is
  66 more orders, about AED 3,500 a week of contribution.

## Design
- Variants: control is the current product page; the variant adds a
  delivery line under the price and a one-line returns link; mock-up in
  the client folder.
- Unchanged: price, images, button, reviews and their position.
- Unit of randomisation: visitor.
- Why this unit: a visitor may return before buying, and must see the
  same variant each time (cookie).
- Traffic included: all visitors to the five best-selling product
  pages, English and Arabic, all devices, all sources.
- Traffic excluded: staff, bots, visitors with a subscription in the
  basket.
- Split: 50/50, no uneven split.
- Tool and method: client-side change with a no-flicker snippet; tool
  chosen with the client (see [tools](../tools.md)).
- Holds: `ppc-specialist` keeps campaign targeting and budgets on the
  five pages unchanged, 2027-01-11 to 2027-02-01;
  the client keeps its own Klaviyo sends equal across arms (random by
  recipient, not by arm; we send none), 2027-01-11 to 2027-02-01.

## Metrics
- Primary metric: purchases per product page session, event `purchase`
  from `measurement-plan` v2, attributed to the landing session; cash on
  delivery orders count as purchases.
- Guardrails: revenue per session (must not fall by more than 3%);
  return and cancellation rate after 14 days, with refusals at the
  door (must not rise by more than 1 point); LCP on mobile (no worse
  than +0.2 s).
- Secondary metrics: add-to-basket rate, delivery link clicks.

## Sample and duration
- Baseline: 2.4% (last 8 weeks, same pages, same traffic mix), from
  `performance-report` v3.
- Minimum detectable effect: +25% relative, from 2.4% to 3.0%, the
  smallest change worth the work at this traffic.
- Significance and power: 5% two-sided, 80%.
- Sample per variant, with the measurement pack's formula:
  (1.96 + 0.8416)^2 x [0.024 x 0.976 + 0.030 x 0.970] / 0.006^2 =
  7.849 x 0.05252 / 0.000036 = about 11,452 sessions per variant.
- Eligible traffic and weeks: 11,000 sessions a week on the five pages,
  5,500 per variant; 11,452 / 5,500 = 2.1, rounded up to 3 whole weeks
  (at least two full weekly cycles). For comparison, +15% needs about
  30,440 per variant (5.5 weeks) and +10% about 66,900: not possible.
- Feasibility: run, with the 25% MDE; smaller effects will be missed and
  a flat result means "no effect of 25% or more".

## Decision rules
- Stopping rule: stop after 3 whole weeks and at least 11,452 sessions
  per variant; one read at the end; early stop only for guardrail harm.
- No peeking: the result is not read before 2027-02-01; the day 3 and
  day 10 checks cover sample ratio and guardrails only.
- Sample-ratio check: chi-square on variant sizes, by the measurement
  pack's rule: p below 0.001, do not read the result; 0.001 to 0.01,
  flag it, find the cause, recheck and read only as provisional; 0.01
  or above, carry on [S21]; run by `marketing-analyst`.
- Win, lose, inconclusive: a win is a primary lift with the interval
  lower bound above zero and all guardrails fine, shipped to all pages;
  lose or flat keeps the control and logs the learning; inconclusive
  with a positive trend is not shipped on trend, and runs three more
  weeks only if guardrails are healthy and the calendar allows: Ramadan
  (about 2027-02-08) ends this window.
- Segments: Arabic against English and mobile against desktop are read
  as leads, not results.
- Calendar: Ramadan starts about 2027-02-08 [judgment, an estimate];
  the window ends before it.

## Quality assurance
- Variant checked on iPhone and Android in both languages, with the
  delivery line right-aligned in Arabic.
- Events fire in both arms: `purchase` checked on a test order in each.
- Consent: events fire only after consent, as in `measurement-plan`
  v2; checked with consent refused (no event) and accepted (event).

## Read-out
- Not known: counts, interval and sample-ratio outcome; found at the
  end date, 2027-02-01.
- Not known: decision and ship date; set at the read-out review by
  `performance-lead` on 2027-02-02.
- Not known: the one-sentence learning; filed in the learning log after
  the decision.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| No Eid or sale in the window | Layla (founder) | 2027-01-08 |
| Confirm delivery times in the copy | Omar (operations) | 2027-01-08 |
| Ramadan start date confirmed before day 21 | `cro-specialist` | 2027-01-22 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | builds the variant, split and events | 2027-01-08 |
| `ppc-specialist` | holds campaign changes on the five pages | 2027-02-01 |
| `crm-email-specialist` | notes the client's own send dates | 2027-02-01 |
| `marketing-analyst` | confirms events; runs sample-ratio check | 2027-01-14 |
