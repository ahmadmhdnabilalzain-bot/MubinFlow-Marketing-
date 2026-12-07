# Phase 2: reviews that converge

ROLE: WORKER

Branch `claude/p2-reviews`. Time limit 180 minutes.
`docs/briefs/p-common.md` binds you (how you work, checks, rules,
report). Report to the lead (the session named in your kickoff
message).

Read first: `docs/briefs/p-common.md` and what it names;
`LEDGER.md` 4ab, 4al, 4an; `protocol/operating-protocol.md` (how
a reviewer and a signer act today); the contract's envelope (a
review, an approval, open items); the engine's next steps and
status machine (`packages/engine/src/marketing/`: what follows a
review that asks for a change); the tool host's `review_record`
and `signoff_decide`; two reviewers' checklists (for instance
`skills/operations-manager/checklists/review-recommendation.md`
and `skills/marketing-analyst/checklists/review-recommendation.md`).

## Why

In the first run with real models, six department heads reviewed
one document. Their points were good, and each round every one of
them found something new: the document was sent back three times
and was still not signed, each round costing seven agent runs. A
real agency converges because reviewers say what blocks and what
is advice, hold themselves to their own earlier points, and the
person who signs decides. The product has one verdict that blocks
(`change`), no memory of a reviewer's earlier points, and no rule
that ends the rounds.

## Goal

A document with several reviewers reaches a signature in a
bounded number of rounds without losing a single real fault.

## Decisions already made

1. **A point is data.** A review carries points, each with an id,
   the words, the checklist line or rule it rests on, and a kind:
   `blocking` (the document must not be signed until it is
   answered) or `note` (advice; never holds the document). The
   verdict follows from the points: any open blocking point is
   `change`; none is `agree`. The words of a review stay, bounded
   as today.
2. **What may block.** A fault of fact (the document says what its
   sources do not), a broken rule (something the host or the
   protocol refuses), a figure with no basis, harm to the client,
   or the reviewer's own department unable to deliver what the
   document commits it to. Completeness, order, wording and
   anything a later document settles are notes. The protocol says
   so in these words, and each reviewer's checklist marks which of
   its lines may block.
3. **A reviewer answers for its own points.** From the second
   round, a reviewer first closes each of its earlier blocking
   points as `fixed`, `not fixed` (still blocking) or `withdrawn`.
   It may open a new blocking point only for a fault the revision
   itself brought in, or a fault of fact or rule; the host
   refuses a new blocking point in a later round that names no
   such ground. New notes are always allowed.
4. **The maker answers every blocking point** in the new version:
   a table of point id and what was done, or why not; the host
   refuses a resubmission that leaves an open blocking point
   unanswered.
5. **The signer decides after two returns.** When a document has
   been returned twice, the next step goes to the signer, not to
   the reviewers: the signer reads the open points and the
   maker's answers and either signs, recording each open point as
   an open item with an owner and a date, or returns it once more
   with its own points. A third return by the signer raises an
   escalation to the signer's own lead (the operator for the
   managing director). The engine counts returns and gives the
   step; nothing here lets a signer sign over a point the host
   itself enforces (a rule the host refuses is never waived).
6. **Reviewers who agreed are not asked again** unless the new
   version changes a part their point or their department's
   commitment touches; say how the host tells (the sections a
   version changed against the sections a reviewer's points
   named), and when in doubt ask them.
7. **Nothing real is lost.** Every point, its kind, who closed it
   and how, is kept on the document and shown on the run's page.
8. **Proof, scripted**: six reviewers, each scripted to raise one
   blocking point and two notes in round one, and one new note in
   every later round: the document is signed after the second
   version, the notes are kept as open items, and no reviewer who
   agreed is run again for an untouched part. A second case: a
   reviewer keeps one point `not fixed` twice: the signer gets
   the step and returns it with that point. A third: a new
   blocking point with no ground in round two is refused by the
   host with the reason.
9. Every existing walk and test follows the new rule; the
   document shapes, the protocol and the generated agent files
   are regenerated.

## Out of scope

The content of any checklist beyond marking which lines may
block; the client's own approval; `HANDOVER.md`, `LEDGER.md`.
