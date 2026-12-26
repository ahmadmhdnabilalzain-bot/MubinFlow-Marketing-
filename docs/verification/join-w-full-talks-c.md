# Join note: claude/w-full-talks-c into core

## Take with care

- `tools/media-review.mjs`: only the media-review hunk of 59e1eb679
  (claude/w-work-returned) is applied here. `picture-judge.mjs` writes
  its review through `writeReview`. That branch's own picture-judge and
  picture-remake changes (`remake(ctx, points)`) are not on this branch.
  Its later head 67e384121 changes the record to
  `{ verdict, answer, findings }`; keep its shape at the join.
- `tools/lib/strict-answer.mjs` is cc461d6e9 alone, cherry-picked.
- `tools/lib/may-lift.mjs` is copied on other branches; this one wins.
  `mayLift` answers false for everything until a second seat agrees.
- `tools/lib/talk-ruling.mjs` is split: `talk-held.mjs` (holds, tries,
  release) and `talk-against.mjs` (what a talk says of a document). The
  old names are still exported from `talk-ruling.mjs`.
- claude/w-outcomes (4702907e15) has joined `talk-ruling.mjs` since; it
  owns `carryOut`.

## Not done on this branch

- The second seat, the levelled word net, the whole-review reading and
  the `defect`, `custom` and `rival` kinds.
- The one fresh reading of a rule finding, and its row.
- The places `org/talk-lifts.json` marks `unmarked`.
- `ruling()` and `again()` through the engine's take-back door.
