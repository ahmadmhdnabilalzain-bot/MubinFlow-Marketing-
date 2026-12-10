# Checklist: review a junior's work and coach the method

## When to use
A person on the agency side, or another role's agent, hands over an
analysis, dashboard or report for review. The app has no junior
analyst; a person owns the team and its training. This agent reviews
the work, writes the coaching note and keeps the living standards. It
cannot sit in the room: the note is written for the Account Manager or
the team lead to deliver.

## Order of review
1. **Brief:** what decision is this for, and who signs off?
2. **Reproduce one number** from the source, end to end. If it does
   not match, stop and return it with the gap.
3. **Run** [data quality](../frameworks/data-quality-checks.md) tests
   1, 3, 5, 8 and 11 on the input.
4. **Read** with [report review](report-review.md) and
   [recommendation review](review-recommendation.md).
5. **Write** the review note, then the coaching note.

## Review checks
- [ ] Question restated as a decision; hypotheses written first.
- [ ] Grain, window, source and definition on every figure.
- [ ] Gulf time, AED and VAT stated; calendar aligned.
- [ ] Noise, sample size and traps checked
      ([analysis traps](../frameworks/analysis-traps.md)).
- [ ] Platform and analytics numbers labelled apart.
- [ ] Recommendation has owner, AED range, date, confidence.
- [ ] Query or sheet can be re-run by someone else.
- [ ] No personal data; consent and modelled data labelled.

## Coaching method
- **Praise the specific thing done well**, one line.
- **Pick the one or two faults** that change decisions; leave the rest.
- **Ask before telling**: "what would make this number wrong?"
- **Show the fix on their own data**, with the check that catches it.
- **Set a next-time target** (for example "state the grain on each
  table") and review it in two weeks.
- Track repeated faults; three of the same kind becomes a short
  guide or a template change, not another note.

## Levels, as a guide `[judgment]`
- Junior: gets the numbers right and reproducible.
- Competent: adds noise, traps and a ranked action.
- Senior: owns the decision, challenges the question, sizes the prize
  and says what the data cannot see.

## Review depth by risk `[judgment]`
Reproduce every client-bound figure; spot-check one in five internal
tables; read every query before it runs on live data.

## Governance (living standards)
- **Metric dictionary:** one definition, formula, source, owner and
  version per metric; change only with a dated note and a before and
  after figure.
- **Naming and UTM rules:** the measurement pack's naming-conventions
  and utm-convention files; one owner.
- **QA playbook:** the [pre-handoff](pre-handoff.md) list; add a line
  when an error escapes, never remove one.
- **Quarterly:** read the dictionary against the dashboards; retire
  unused metrics; log the changes.
- **Credentials:** owned by an agency service account with named
  co-owners, not a person.

## Failure modes
- Fixing the junior's work silently. The person learns nothing.
- Feedback on style while a wrong number passes.
- A dictionary that nobody updates; catch it by two figures that
  disagree on the same name.

## Worked example
A draft Rimal weekly report says "revenue up 12 per cent". Reproducing
one number: the draft uses Shopify revenue in UTC against last week in
Gulf time. Fault one (grain and time zone) changes the answer, so it is
returned; fault two (no noise test) is noted for next time. Coaching
note: praise the clear page one; fix the time zone with the check "last
order of the day matches Shopify at 23:50 GST"; next time, state the
interval beside each change.
