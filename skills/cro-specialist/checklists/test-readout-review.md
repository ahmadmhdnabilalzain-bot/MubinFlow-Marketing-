# Checklist: review a test read-out

Use when reviewing your own or another agent's result before a ship
decision. Fail any item and the result is not accepted.

## Validity

- [ ] The plan was written before launch and the test followed it:
      same metric, split, end rule.
- [ ] Sample-ratio check done with a chi-square test and the
      threshold from the plan; passed.
- [ ] No peeking-driven stop: the end date or sample was reached, or
      the stop was for guardrail harm and is logged.
- [ ] Ran at least two full weekly cycles.
- [ ] No overlapping tests on the same traffic; no campaign, price or
      site change in the window, or it is recorded.
- [ ] Event counts in each arm match the analytics export within 5%.
- [ ] Bots and internal traffic are excluded.

## Reading

- [ ] Result is stated with an interval, not only a p-value.
- [ ] The primary metric alone decides the winner.
- [ ] Guardrails (lead quality or revenue, speed, errors) did not
      breach their thresholds.
- [ ] A lift much larger than the plan expected was re-checked for
      tracking error (Twyman's law).
- [ ] Segment results are called leads, not findings.
- [ ] The language split was read separately where the page serves
      Arabic and English.

## Decision

- [ ] Ship, do not ship or iterate is stated with the reason.
- [ ] The learning is one sentence and is graded.
- [ ] The post-launch monitoring date is set.
- [ ] The dependent assets (ads, emails, other-language page) are
      listed for update.
