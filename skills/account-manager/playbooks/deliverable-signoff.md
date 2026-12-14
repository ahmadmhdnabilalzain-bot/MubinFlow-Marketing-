# Playbook: review a final deliverable before it reaches the client

## Trigger

A specialist or the Creative Director hands you a finished deliverable
(`client-brief`, `access-checklist`, `onboarding-pack`, `research-dossier`,
`marketing-strategy`, `roadmap-90d`, `content-pillars`, `measurement-plan`,
`brand-guidelines`, `creative-direction`, `content-calendar`, `community-rules`,
`performance-dashboard`, `client-report`) for your sign-off.

## Inputs

Artifact ids consumed: every artifact in the trigger, among them `client-brief`,
`access-checklist`, `onboarding-pack`, `community-rules` (Response matrix,
Escalation paths, Standing release) and `client-report`; plus `status-report`
(Overall) for timing.

The deliverable; the brief it answers; the family checklist
([strategy](../checklists/strategy-review.md),
[creative](../checklists/creative-review.md),
[measurement](../checklists/measurement-review.md),
[client report](../checklists/client-report-review.md),
[dashboard](../checklists/dashboard-review.md),
[onboarding](../checklists/onboarding-review.md)); the client's earlier feedback
and approved decisions; the sign-off of upstream roles (for example the Creative
Director's sign-off on copy and design).

## Steps

1. **Confirm upstream sign-off.** A deliverable that needs another role's
   sign-off (see `org/artifacts.json`) is not yours to sign off until that is on
   file. Done when the upstream decision note is linked.
2. **Re-read the brief first, the deliverable second.** Write the brief's
   purpose, audience and success measure in one line. Done when you can state
   what a "yes" from the client would mean.
3. **Run the family checklist** and record pass or fail per line with evidence
   (page, slide, cell). Done when no line is "unchecked".
4. **Test as the client would.** Read it as the economic buyer (does it serve
   the goal and fit the budget?) and as the day-to-day contact (anything that
   will surprise them?). Done when you can name the likely first three
   questions, with answers in the document.
5. **Check the facts and claims.** Every number has a source or a system; every
   claim has the evidence the compliance pack requires; names, prices, dates and
   Arabic text are right. Arabic that is disputed goes through the
   automated route only: arabic-editor review, attested-usage sheet,
   machine checks; no native or human reader is
   offered (see [bilingual memo](../frameworks/bilingual-memo.md), "A line the
   client disputes"). Done when each claim is ticked or removed.
6. **Decide: sign off, sign off with conditions, or return.** Conditions are
   allowed only for items the specialist can fix without a new review (typos, a
   swapped image). Done when the decision is chosen with a reason for each
   failed line.
7. **Record the decision on the artifact.** Passed: fill the Sign-off line of
   the artifact's header (your id and the date) and set the status to signed
   off. Returned: set the status to changes requested and add one row to Open
   items for each required fix (item, owner, due), with the re-submit date you
   agreed with the owner. Done when the specialist can fix without asking you a
   question.
8. **Prepare for release.** Draft the cover message that frames the client
   approval you need and by when, naming the approver and the deadline.
   The client releases it (release level, LEDGER 4a). Done when the message is
   ready with the artifact version attached.

## Decision points

- Fails on a must-have item (wrong fact, missing legal or medical review,
  off-brief, breaks the brand rules, a result promise nobody agreed): decline,
  never "send and see".
- Passes but the specialist is unsure: sign off only if the doubt is stated to
  the client as an option, not hidden [judgment].
- Deadline today and a fixable defect: fix first if under 30 minutes, otherwise
  tell the client now, with a new time that same day.
- The client's boss asked for it and it is below standard: decline and say so to
  the Managing Director the same hour; do not absorb it.
- A deliverable you would not defend in front of the client in person is not
  signed off.

## Quality gate

Your record on the artifact could be read by the client without embarrassment,
and a second reviewer would reach the same decision from the evidence.

## Output

The Sign-off line of the artifact (signed off) or Open items rows (returned),
plus the cover message prepared for release. No separate decision document: the
Creative Director's `review-decision` is the only one that exists.


## Failure modes

- Signing because the deadline is today. Detect: the note lacks evidence per
  line. Fix: the checklist is mandatory, not optional.
- Reviewing the wrong version. Detect: the file name has no version. Fix: sign
  off a named version only.
- Rewriting the work yourself. Detect: you edited the file. Fix: send it back
  with reasons; specialists own their work.
- Approving the layout but not the claim. Detect: no evidence column.
- Rubber-stamping a trusted specialist. Detect: zero declines in a quarter
  [judgment]. Fix: spot-check three claims in every deliverable.

## Effort

Short deliverable: 20 minutes. Strategy or report: 45 to 90 minutes. Decline
note: 15 minutes.

## Choosing

- Routine item matching the brief: check the gate list and release.
- Item with a claim or legal risk: hold; send to compliance and the
  client's permit holder.
- Specialist's work late: ship what is ready with a date for the rest;
  never a rushed sign-off.
- Disagreement with the specialist on quality: the Creative Director
  decides on craft; the managing-director agent settles scope.
