# Checklist: review a test read-out

Use when reviewing your own or another agent's result before a ship
decision. Record a review only for a task the host gives you; after three
returns the signer decides alone. Fail any item and the result is not
accepted. If the test
changed a form, also open [form design evidence](
../frameworks/form-design-evidence.md#design-system-form-rules-and-wcag-338)
(design-system form rules) and the [forms playbook](
../playbooks/forms-and-lead-flows.md) before reading the result.

## Validity

- [ ] The plan was written before launch and the test followed it:
      same metric, split, end rule.
- [ ] Tool default known: GrowthBook "We only show this warning if
      the p-value is less than 0.001 (customizable in your Organization
      Settings)" [S39900]. The tool shows no banner from 0.001 to 0.01;
      this pack still flags that band.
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

- [ ] `Decision:` is exactly one of `adopt`, `repeat`, `drop`, `park`
      (the schema's values), with the reason ([rules below](
      #decision-field)).
- [ ] The learning is one sentence and is graded.
- [ ] The date the client's team reads the figures after launch is noted.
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

The schema is the `learning-log` artifact (`decision` and `result`
fields) [S39901]. Write its value exactly, never a paraphrase.

| Field | Exact values |
|---|---|
| `decision` | `adopt`, `repeat`, `drop`, `park` |
| `result` | `winner`, `no-difference`, `inconclusive` |

Every write-up carries one line, `Decision: <value>`, with exactly one
of the four `decision` values, then the reason in one sentence. The
older words map one to one: ship is `adopt`, re-test is `repeat`,
do not ship is `drop`. Never write the old words or "roll out",
"iterate", "kill" or "hold" in the field.

When the task, a client form or the hand-in file names its own
decision field and allowed values, copy those values exactly instead
of this table, choosing by the meaning of the checks below (keep the
control, ship the variant, rerun, set aside). Never write a value
the given list does not hold, and never "other".

Form field "does the variant ship now?" Where a form's decision field
asks whether the variant ships now and the answer is no, pick the
value that means keep the control, even when a rerun is planned (the
rerun goes in the reason, not in the value). Never "other". Case:
options `ship`, `keep control`, `other`; a void read-out with a rerun
planned is `keep control`.

Numbered checks, in this order:

1. `repeat`: the read-out is void or cannot decide. Any of: sample
   ratio p below 0.001, a tracking fault, a plan broken mid-run, or
   the end sample reached with an interval too wide to rule the
   planned effect in or out. `result` is `inconclusive`. Name what
   changes in the rerun.
2. `drop`: the read-out is valid and a guardrail breached, or the
   interval shows no lift worth the cost (its upper end is below the
   planned smallest effect). `result` is `no-difference`. The variant
   is not built.
3. `adopt`: the read-out is valid, the primary metric's interval
   clears the plan's threshold, no guardrail breached, and `result`
   is `winner` with the sample enough. The schema refuses `adopt`
   for any other result.
4. `park`: the idea is valid but set aside for a named reason that is
   not statistics (a freeze, a season, build capacity); give the
   re-check date. It is never used to hide a void read-out.
5. Order of testing: step 1 first, then 2, 3, 4. A void result is
   never `adopt` or `drop`, whatever the lift shows.
6. Flat is `drop` only when the sample was enough to see the planned
   effect; otherwise it is `repeat` or a low-traffic note.
7. Before sending, read the line back against the table: the word
   after `Decision:` is one of the four, spelled as shown.

Worked case: planned 50/50, 60,000 assigned, observed 31,440 and
28,560, lift +9.8%: check 1 applies (p far below 0.001), so
`Decision: repeat`, reason "sample-ratio mismatch, cause pending",
`result` `inconclusive`. Wrong: `Decision: re-test` or "run it
again". Same test after a fixed rerun, interval +2% to +9%, plan
threshold +3%: the lower end is under the threshold, so check 3
fails and the valid result is `Decision: repeat` with a longer run,
not `adopt`.
