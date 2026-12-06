# Example: experiment-plan for Rimal Roastery

Fictional client and data. Follows the
[experiment-plan template](../templates/experiment-plan.md).

## 1. Identity

- Test: RR-07 "Delivery promise above the buy button".
- Owner: CRO Specialist. Reviewer: performance-lead. Start: Monday of
  week 1; planned end: after three whole weeks.
- Linked finding: audit F3, product page best sellers.

## 2. Hypothesis

Because 41 of 60 survey answers on the product page ask when the beans
will arrive and recordings show scrolling to the footer for delivery
terms (B), showing "Roasted to order, delivered in 1 to 3 days across
the UAE; free delivery over AED 150" under the price for all mobile and
desktop visitors will raise product page to purchase rate from 2.4% by
about 25% relative, because it removes the delivery-time doubt at the
point of decision. Delivery cost surprises are the leading stated
reason for abandonment in Baymard's survey [S6].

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
  p1 = 0.024, p2 = 0.030, mean 0.027;
  (1.96 x sqrt(2 x 0.027 x 0.973) + 0.84 x sqrt(0.024 x 0.976 +
  0.030 x 0.970))^2 / 0.006^2 = about 11,450 sessions per arm.
- Eligible traffic: 11,000 sessions a week on the five pages, 5,500
  per arm.
- Weeks: 11,450 / 5,500 = 2.1, rounded up to 3 whole weeks (at least
  two full weekly cycles).
- For comparison, a +15% MDE needs about 30,400 per arm and 5.5
  weeks. A +10% MDE would need about 67,000 per arm: not possible.
- Verdict: run, with the 25% MDE; accept that smaller effects will be
  missed and that a flat result means "no effect of 25% or more".

## 6. Decision rules

- Stopping rule: stop after 3 whole weeks and at least 11,450 sessions
  per arm; one read at the end. Early stop only for guardrail harm.
- No peeking: the result chart is not read before the end date;
  day 3 and day 10 checks are limited to SRM and guardrails.
- Sample-ratio check: chi-square on arm sizes; investigate at p below
  0.001 and do not read the result until resolved [S21].
- Win: primary lift with the interval lower bound above zero and all
  guardrails ok: ship to all pages. Lose or flat: keep control; note
  the learning. Inconclusive with a positive trend: do not ship on
  trend; run on all product pages for a further 3 weeks only if the
  guardrails are healthy.
- Segments (Arabic against English, mobile against desktop): read as
  leads.

## 7. Risks and QA

- QA: variant on iPhone and Android, both languages, delivery line
  right-aligned in Arabic; `purchase` event fires in both arms.
- Calendar: no Eid or sale in the three weeks; Ramadan not in window;
  email campaigns paused for the product pages or held equal in both
  arms (Klaviyo sends are random by recipient, not by arm).
- Claims: delivery promise confirmed with Omar (operations): 1 to 3
  days applies to Dubai and Abu Dhabi; the line says "1 to 3 days in
  Dubai and Abu Dhabi, 2 to 4 elsewhere".
- Cash on delivery orders are counted as purchases; refusals at the
  door are tracked in the 14-day return guardrail.

## 8. Read-out (filled after the test)

To be completed after the run; the structure is: arm sizes and SRM
result, primary result with interval, guardrails, decision, one-line
learning in the log.
