# Test plan (`experiment-plan`)

- Client: Rimal Roastery (fictional)
- Version: v1, 2026-12-06
- Author: `cro-specialist`
- Status: signed off
- Built from: `cro-audit` v1, `optimisation-plan` v4
- Sign-off: `performance-lead`, 2026-12-07
- Release: Layla (founder), 2026-12-08, level 1

Follows the [experiment-plan template](../templates/experiment-plan.md).

## 1. Identity

- Test: RR-07 "Delivery promise above the buy button".
- Owner: `cro-specialist`. Start: Monday of week 1; planned end:
  after three whole weeks.
- Linked finding: audit F3, product page best sellers.

## 2. Hypothesis

Because 41 of 60 survey answers on the product page ask when the beans will
arrive and recordings show scrolling to the footer for delivery terms (B),
showing "Roasted to order, delivered in 1 to 3 days in Dubai and Abu Dhabi, 2 to
4 elsewhere; free delivery over AED 150" under the price for all mobile and
desktop visitors will raise product page to purchase rate from 2.4% by about 25%
relative, because it removes the delivery-time doubt at the point of decision.
Delivery cost surprises are the leading stated reason for abandonment in
Baymard's survey [S6].

Worth: each extra purchase adds AED 53.59 of contribution before
advertising (the fixture's contribution per order). A rise from 2.4% to
3.0% on 11,000 sessions a week is 66 more orders, about AED 3,500 a
week of contribution.

Why 25%: the finding is large and the change is visible. A smaller
effect would not be detectable at this traffic; see section 5.

## 3. Design

- Control: current product page. Variant: a delivery line under the
  price and a one-line returns link; no other change.
- Not changing: price, images, button, reviews and their position.
- Unit: visitor (cookie); the same visitor sees the same arm.
- Included: all visitors to the five best-selling product pages,
  English and Arabic, all devices; excluded: staff, bots, visitors
  with a subscription in basket.
- Split: 50/50. Method: client-side change with a no-flicker snippet;
  tool chosen with the client (see [tools](../tools.md)).

## 4. Metrics

- Primary: purchases per product page session (event `purchase`,
  attributed to the landing product page session).
- Guardrails: revenue per session (must not fall by more than 3%);
  return and cancellation rate after 14 days (must not rise by
  more than 1 point); LCP on mobile (no worse than +0.2 s).
- Secondary (diagnostic only): add-to-basket rate, delivery link clicks.

## 5. Sample and duration

- Baseline: 2.4% (last 8 weeks, same pages, same traffic mix).
- MDE: +25% relative, from 2.4% to 3.0%.
- Alpha 0.05 two-sided, power 80%.
- Sample size per arm, from the formula in
  [test statistics](../frameworks/test-statistics.md):
  (1.96 + 0.8416)^2 x [0.024 x 0.976 + 0.030 x 0.970] / 0.006^2 =
  7.849 x 0.05252 / 0.000036 = about 11,452 sessions per arm.
- Eligible traffic: 11,000 sessions a week on the five pages, 5,500
  per arm.
- Weeks: 11,452 / 5,500 = 2.1, rounded up to 3 whole weeks (at least
  two full weekly cycles).
- For comparison, a +15% MDE needs about 30,440 per arm and 5.5
  weeks. A +10% MDE would need about 66,900 per arm: not possible.
- Verdict: run, with the 25% MDE; accept that smaller effects will be
  missed and that a flat result means "no effect of 25% or more".

## 6. Decision rules

- Stopping rule: stop after 3 whole weeks and at least 11,452 sessions
  per arm; one read at the end. Early stop only for guardrail harm.
- No peeking: the result chart is not read before the end date;
  day 3 and day 10 checks are limited to SRM and guardrails.
- Sample-ratio check: chi-square on arm sizes, by the measurement
  pack's rule: p below 0.001, do not read the result; 0.001 to 0.01,
  flag it, find the cause, recheck and read only as provisional; 0.01
  or above, carry on [S21].
- Win: primary lift with the interval lower bound above zero and all
  guardrails ok: ship to all pages. Lose or flat: keep control; note
  the learning. Inconclusive with a positive trend: do not ship on
  trend; run on all product pages for a further 3 weeks only if the
  guardrails are healthy.
- Segments (Arabic against English, mobile against desktop): read as
  leads.

## 7. Quality assurance

- Variant checked on iPhone and Android, both languages, delivery line
  right-aligned in Arabic; `purchase` event fires in both arms.
- Cash on delivery orders count as purchases; refusals at the door are
  tracked in the 14-day return guardrail.

## 8. Read-out (filled after the test)

To be completed after the run; the structure is: arm sizes and SRM
result, primary result with interval, guardrails, decision, one-line
learning in the log.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| No Eid, sale or Ramadan in the window; sends held equal | Layla | week 0 |
| Confirm delivery times: 1-3 days Dubai, Abu Dhabi | Omar | week 0 |
| Client approval of the delivery wording on file | Layla | week 0 |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | builds the variant, split and events | week 0 |
| `marketing-analyst` | confirms events; runs the sample-ratio check | day 3 |
| `ppc-specialist` | holds campaign changes on the five pages | weeks 1-3 |
| `crm-email-specialist` | keeps sends equal across arms | weeks 1-3 |
