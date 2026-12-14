# Checklist: review a test read-out

Use when reviewing your own or another agent's result before a ship
decision. Fail any item and the result is not accepted.

## Validity

- [ ] The plan was written before launch and the test followed it:
      same metric, split, end rule.
- [ ] Sample-ratio check done with a chi-square test; p is 0.01 or
      above, or flagged and rechecked (0.001 to 0.01, provisional);
      never read below 0.001.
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

- [ ] `Decision:` is exactly one of `ship`, `do not ship`, `re-test`,
      with the reason ([rules below](#decision-field)).
- [ ] The learning is one sentence and is graded.
- [ ] The post-launch monitoring date is set.
- [ ] The dependent assets (ads, emails, other-language page) are
      listed for update.

## Void and rerun after a sample-ratio mismatch

When the sample-ratio p is below 0.001 the read-out is void: quote no
lift, no interval and no "chance to beat control", and the tool's
probability is void too. Worked case: planned 50/50, 60,000
assigned, expected 30,000 each, observed 31,440 and 28,560.
Chi-square = (1,440^2 / 30,000) x 2 = 138, far below p 0.001. A gap
of 9% in visitors with a similar count of completions is a
lost-visitor effect, not a gain; treat a headline lift (here +9.8%)
with Twyman's law.

1. Log it: "void, sample-ratio mismatch, cause pending", with the
   date, the counts and the chi-square.
2. Reconcile the logs, per arm and per day: assignments from the
   server or tool log, against sessions in analytics, against
   exposures (the variant rendered), against the event of interest.
   The first stage where the arms' ratio departs from the plan
   locates the cause.
3. Work down the cause list:
   - redirect loses visitors (slow, blocked, back-button loops);
   - the tag or consent banner live on one URL or from a later day;
   - bots or crawlers hit one arm, or internal traffic excluded in
     one arm only;
   - the variant is slower, crashes or fails on some browsers;
   - assignment and tracking in different places, or assignment
     after a step that filters people;
   - targeting, caching or traffic split changed mid-test;
   - returning users re-bucketed after a cookie reset or app update;
   - two tests on the same traffic.
4. Fix the cause. Do not reweight or drop days to make the ratio
   pass: the missing visitors are not random.
5. Rerun from zero: assign and measure in the same place (the same
   URL or server side), the same tag in both arms, a daily ratio
   check for validity only, the full planned length. Old data does
   not join the rerun.
6. Tell the performance-lead and the account manager the cost in
   days in one plain line. Public figures from a void read-out are
   not issued.

## Decision field

Every write-up carries one line, `Decision: <value>`, with exactly one
of three values, then the reason in one sentence.

1. `re-test`: the read-out is void or cannot decide. Any of: sample
   ratio p below 0.001, a tracking fault, a plan broken mid-run, or
   the end sample reached with an interval too wide to rule the
   planned effect in or out. Name what changes in the rerun.
2. `do not ship`: the read-out is valid and a guardrail breached, or
   the interval shows no lift worth the cost (its upper end is below
   the planned smallest effect). The variant is not built.
3. `ship`: the read-out is valid, the primary metric's interval clears
   the plan's threshold, and no guardrail breached.
4. Order of testing: step 1 first, then 2, then 3. A void result is
   never `ship` or `do not ship`, whatever the lift shows.
5. Flat is `do not ship` only when the sample was enough to see the
   planned effect; otherwise it is `re-test` or a low-traffic note.

Worked case: planned 50/50, 60,000 assigned, observed 31,440 and
28,560, lift +9.8%: step 1 applies (p far below 0.001), so
`Decision: re-test`, reason "sample-ratio mismatch, cause pending".
Same test after a fixed rerun, interval +2% to +9%, plan threshold
+3%: the lower end is under the threshold, so rule 3 fails and the
valid result is `re-test` with a longer run, not `ship`.
