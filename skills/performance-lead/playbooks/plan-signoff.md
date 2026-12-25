# Playbook: sign off a specialist's plan

Verified: 2026-12-14. A method file: no vendor setting governs it.

**Trigger.** A specialist submits `seo-audit`, `keyword-map`,
`seo-change-set`, `paid-media-plan`, `campaign-build`, `cro-audit`,
`experiment-plan`, `landing-page-spec`, `lifecycle-map`,
`email-campaign`, `lifecycle-report`, `ranking-report` or `paid-report`.
**Inputs.** The artifact, the `budget-allocation`, the channel's
guardrails, the checklist for the family.
**Output.** A decision: signed off, signed off with changes, or returned,
with the reasons. An `email-campaign` is advice for the client's own
sending; we send nothing.

## Steps

1. **Pick the checklist by family.** Paid: `paid-media-plan`,
   `campaign-build`, `paid-report`
   ([review paid](../checklists/review-paid.md)). Organic: `seo-audit`,
   `keyword-map`, `seo-change-set`, `ranking-report`
   ([review organic](../checklists/review-organic.md)). Conversion:
   `cro-audit`, `experiment-plan`, `landing-page-spec`
   ([review conversion](../checklists/review-conversion.md)).
   Lifecycle: `lifecycle-map`, `email-campaign`, `lifecycle-report`
   ([review lifecycle](../checklists/review-lifecycle.md)).
2. **Check fit with the allocation** first: budget inside the line,
   target matching the guardrail, role matching the strategy. A plan
   that fails here returns without a craft review.
3. **Run the checklist.** Each item passes or fails on evidence. Done
   when every item has a mark and a note for each fail.
3a. **Sort every failed line: block or note.** Number each fail and
   put it through three questions in order [judgment]:
   1. Does it break a fact, a rule (policy, law, platform limit), a
      figure with no basis, or harm the client? Then it blocks.
   2. Does it stop your own department delivering what the document
      commits it to (a target below break-even, a budget above its
      line, tracking not passed)? Then it blocks.
   3. Otherwise it is a note: craft, taste, a better option. A note is
      listed once and never holds the sign-off.
   Count blocks and notes in the decision line. Do not promote a note
   to a block because there are many of them, or because the build is
   not how you would do it. Worked: a Google build (1) has two brand
   campaigns that share a budget with non-brand (note; pooled budget
   is allowed), (2) bids a target CPA of AED 190 against an allowable
   AED 150 (block: figure above break-even), (3) has 11 headlines where
   15 are allowed (note), (4) misses the tracking pass (block). Decision:
   return, two blocks listed, two notes. Platform limits:
   [platform specs, ads](../../platform-specs/SKILL.md).
4. **Check the numbers.** Recompute the arithmetic of one claim per
   section (forecast, target, saving). Done when you have recomputed
   at least three numbers.
5. **Decide:**
   - **Sign off** when all must-pass items are met.
   - **Sign off with changes** when only must-fix items remain and the
     specialist can correct them without a re-review.
   - **Return** when a must-pass item fails or the arithmetic does not
     reconcile; list each reason once and say what a passing version
     contains.
6. **Record** the decision, date and version in the change log.

## Decision rules

- Do not sign off a paid plan whose tracking has not passed the
  [launch-readiness gate](launch-readiness-gate.md).
- Do not sign off a plan that spends on a claim the compliance pack
  restricts without the Account Manager's confirmation of client and
  regulator approval and client approval on record.
- Do not sign off a report that shows platform numbers without the
  business-side reconciliation
  ([blended against platform](../frameworks/blended-vs-platform.md)).
- A specialist plan returned three times goes to the Managing Director with
  a note on the pattern.
- Review the craft only at the level that changes the decision; do
  not rewrite the specialist's work.

## Choosing

- Tracking unproven or numbers unreconciled: return.
- A fixable gap that does not change the money: sign off with changes.
- Clean on every must-pass line: sign off; a clean artifact needs no
  invented edit.
- A returned-twice pattern: the Managing Director, with the pattern.

## Quality gate

The sign-off note lists, per must-pass item, the evidence seen
(figure, screenshot reference, version).

## Failure modes

- Rubber-stamping by volume of work.
- Returning with vague comments such as "improve targeting".
- Reviewing a polished deck instead of the account.

## Effort

Twenty to forty-five minutes per artifact.
