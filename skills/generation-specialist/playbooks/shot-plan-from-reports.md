# Playbook: the shot plan comes from the reports

Verified: 2026-12-11

## Trigger

Before the final prompts of a client's social or ad piece are written
(for a new social client, after payment and intake). No generation is
speculative: each shot has a reason found in what the client's and
rivals' posts did.

## Inputs

The per-piece reports of the client's posts and of rivals' posts:
for a new client the study of its last 30 posts, the stored top five
of its category (`org/category-rivals.json`), `competitor-watch` and
`trend-watch`; `social-report` once the client has posted. The
`creative-brief`, the `production-plan`.

## Choosing

- A shot with a source row: planned.
- A shot with none: cut, or a test with a budget cap.
- Take the structure and the reason from a rival piece, not its picture
  (see [reverse](../frameworks/prompt-method.md)).
Near alternative: plan from taste; not allowed, since no generation is
speculative.

## Steps

1. Read the per-piece rows: for each post, the format, the first second,
   the shot types, the length, the result against the account's own
   median. Done when the top and bottom pieces of the client and of two
   rivals are listed.
2. Name what to beat, and how, per piece type: the rival's best reel
   opens on a close hand at 0.5 s and holds 9 s; ours opens on a wide at
   2 s. The how is a shot fact (open closer, cut earlier, one move less),
   not "make it better".
3. Write each planned shot with its source row: shot, reason, report
   row, what it beats. A shot with no source row is cut or marked as a
   test with a budget cap.
4. Keep ideas, not copies. Take the structure and the reason, not the
   rival's picture ([reverse](../frameworks/prompt-method.md)); a
   rival's face, product or brand mark is never a reference.
5. Check the plan against the client's own data: what the audience
   returned to, what it skipped. A shot style that failed on the client's
   own account is not repeated without a changed reason.
6. Hand the shot plan to the `production-plan` check: it is the input of
   the generation rows. If the reports are missing, ask the analyst for
   them; do not generate meanwhile.

## Decision points

- Reports disagree: take the client's own account, then the nearer rival.
- A test shot is allowed once per piece, at a stated cost cap.

## Output

A shot plan table: shot, reason, source row, what it beats, cost cap.

## Failure modes

- Generating first and finding the reason after.
- Copying a rival's picture.
- Treating one viral post as a rule.

## Effort

Half an hour per piece type.
Example: [shot plan from reports](../examples/shot-plan-from-reports.md).
