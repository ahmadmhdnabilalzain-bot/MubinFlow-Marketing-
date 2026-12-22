# What a client's comment does (LEDGER 4zh)

## Where comments came in before this

- Social month: `recordSocialAct` files a `comment` act;
  `social-order.ts` `takeAct` revises the piece (two rounds).
- Website: `apps/web/src/server/job-delivery.ts` `askChange`.
- Wording: `apps/web/src/server/client-docs.ts` `askChange`.
- Lessons: contract `marketing-lesson.ts`; host `toolhost-lesson.ts`,
  `orchestrator-lesson.ts`, `result-lessons*.ts`;
  `org/mistakes-of-agents.json` for faults mended in code.
- Memory of an order: `social-order` record, pieces and their sidecars.
  Nothing carried a client's wish from one order to the next.

## The one path now

```
comment ──> filed (client-comments, free, never lost)
        ──> A  piece revised by the existing revise path
        ──> reading agent (tools/lib/comment-reading.mjs)
              ├─ about this piece only ─> stays with the revision
              ├─ standing wish ──┐
              ├─ fact about them ┼─> B client-wishes (per client)
              ├─ question ───────┼─> answered beside the piece
              └─ our fault ──────┴─> C marketing-lesson (proposed)
code (sanitise) keeps only allowed keys; words that would widen what
the app may do are dropped and recorded as refused
```

## B: where a standing wish is read

- Writers, repairs, senior seat: `briefForAll` adds `standingWishes`
  and confirmed facts (social wiring, runner agents).
- Website concepts and wording: `order-context.mjs` `wishContext`.
- Refusal: `wish-checks.mjs` in the writing step (two repairs, then the
  order stops), in the senior door, and in `preview-preflight.mjs`.
- Client's list: `/client/learnt` (remove a line, confirm a fact).

## C: where a lesson is read

- `judgeNotes(records, service)`: the senior seat's brief as `watchFor`,
  most repeated first, five at most.
- Website makers and judges: `lesson-context.mjs` in the order context.
- Operations: the quality page lists what still needs code.
- A lesson changes no rule, price, limit or check.

## The campaign's direction (once an order, before design)

`social-direction.ts` `directionSettled`: three ideas, client taps one
or writes their own; the order's reminder, then after the window the
recommended one, said plainly. The choice reaches writers as
`campaignDirection`.

## Failure

- Reading fails: retried on later ticks, after three it goes to the
  senior queue (`comment-unread`). The revision is never held up.
- A judge's answer that cannot be read refuses the piece.
