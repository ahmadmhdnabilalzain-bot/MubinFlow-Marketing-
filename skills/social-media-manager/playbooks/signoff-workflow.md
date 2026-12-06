# Playbook: sign-off workflow before anything is published

## Trigger

Any post, video, reply template, or paid boost. Run it per item.

## Inputs

`copy-deliverable`, `design-deliverable`, `review-decision` notes
from the Creative Director, `content-calendar`, `community-rules`.

## Chain

1. Copy and design complete: Copywriter and Graphic Designer deliver
   (`copy-deliverable`, `design-deliverable`), each signed off by the
   Creative Director.
2. You assemble the post; the `content-calendar` row shows asset
   status "final".
3. Expert review where the content needs it: doctor for medical
   content, the client's finance lead for tax or price claims, legal
   for contests. Done when a named person and date are recorded.
4. Client approval at the cadence agreed: weekly batch for routine
   posts, per post for sensitive ones.
5. Account Manager signs the monthly calendar and the community rules.
6. Creative Director signs each video brief.
7. Permits and disclosures verified: creator permit reference, paid
   partnership label planned, contest permit if a giveaway runs.

## Rules

- Approvals are recorded as a link or a quoted message with date.
  A verbal "fine" is not a record; ask for text.
- Approval covers the version shown. A change in claim, price,
  language or image voids it; a typo fix does not.
- Silence is not approval. After 48 working hours with no answer,
  chase once; then move the post to the reserve.
- Reply templates go through the same chain once, as rules; individual
  replies do not.

## Escalation

- Expert refuses a claim: the claim is out; do not rephrase to get
  around it.
- Client insists on a claim you believe breaches a rule: send to the
  Account Manager with the rule cited; do not publish.

## Quality gate

Every published post has an approvals field in `publishing-log` that
points to records.

## Failure modes

- Approval by a person without authority (an intern, not the doctor).
- Last-minute edits after approval.
