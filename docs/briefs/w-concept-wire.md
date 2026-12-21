ROLE: WORKER

# W-CONCEPT-WIRE: the concept passes run in the live flow

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why (diagnosis, lab/w-site-mubinflow/concepts-diagnosis.md)

A plain model's concepts beat ours in a blind judge. Causes still open
in the code:

1. `tools/lib/create-pass.mjs` (the client's words first, the leaders'
   standard, three hard rules) and `tools/lib/edit-pass.mjs` are used
   only by the dry run `tools/create-pass.mjs`. The council and
   `make website-concept` never call them.
2. `tools/lib/make-concept.mjs` KEEP_NOTE keeps the council's five
   verbatim, so a narrow five stays narrow.
3. The blind bar test (`tools/bar-test.mjs`: ours against a fresh
   model's, judged blind) and the leaders scan (`tools/leaders.mjs`)
   are standalone, not steps of an order.

## Owner rules (quoted)

- 4qh: "If they just words that wont be applied then they are not
  concepts anymore". A concept binds the build.
- 4qo: "quality of the idea and the craft comes first and is measured
  against the best (leaders and a fresh model), and compliance rules
  check the work after it is made instead of shaping it."
- 4vu (ruled by the lead): the creative director writes the five
  concept directions from the council record and the signed brief;
  the maker applies them; the director reviews the five against its
  own directions. One independent check stays: a seat that wrote no
  direction reads the five against the brief and the rules. Proven by
  one A/B on our own site before it replaces the current step.

## Work

1. In the order flow for website concepts: create pass, then edit
   pass, then the compliance checks, then the blind bar test against
   a fresh model's five. The bar test's verdict is recorded on the
   order; a five that loses goes back to the create pass once, with
   the judge's reasons, before it is shown to the client.
2. Remove keep-verbatim: the director's team may rewrite a concept
   that the edit pass or bar test marks narrow.
3. Director-led five (4vu) as a second path behind one flag in
   org/ (default off), with the independent seat check. Both paths
   share the same knowledge from the door (4vc): no seat gets a
   different pool from the maker.
4. Tests with a stubbed model door: the order runs the steps in that
   order; a losing five is sent back once; the flag switches path;
   maker, director and judge read the same pool prefix (compare the
   door's system text). No paid model call in tests.
5. Live proof: the lead runs it after the judging hold lifts (4vx).
   Give the exact command in your report; do not run it.

Done when the tests pass, `node --test tools/make-concept*.test.mjs
tools/visual-flow*.test.mjs tools/create-pass*.test.mjs` passes,
`node tools/check-lines.mjs` and `node tools/build-pool.mjs --check`
pass, and the flow map is regenerated (`npm run gen`).

Never LEDGER.md, HANDOVER.md, docs/briefs. No sub-sessions. Branch
`claude/w-concept-wire`; merge origin/claude/magical-wright-yhgtbn
first and before you push; push there only; no pull request. Time
limit 120 minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG with
send_message: steps wired, tests, the live command, open items.
