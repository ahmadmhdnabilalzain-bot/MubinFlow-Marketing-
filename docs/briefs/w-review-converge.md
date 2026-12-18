ROLE: WORKER

# w-review-converge: the concept review reaches the maker whole and
# converges

Branch: none of your own. Work in the lead's tree on
`claude/keen-hawking-l3f8cw`; do not commit, stash or push. Report to
the lead as your final message. Time limit: 60 minutes.

The coded flow this serves: `tools/visual-flow.mjs make <order>
website-concept` (tools/lib/make-concept-run.mjs and its gates). No
side door: nothing here writes a concept by hand.

## Why

Live run 3 (lab/w-website-concept-2/*-run3*) was refused after its one
review revision. Read review-run3.md and output-run3.txt first. Three
faults, each in shared code, so each hits every client:

1. **am-17.** `judge()` in tools/lib/make-concept-run.mjs sends the
   maker `c.review.text.slice(0, 700)`: a long review reaches the maker
   cut. The maker fixed what it saw; the next review asked for the rest.
   Each review also overwrites the last one's file, so review 1 is lost.
2. **am-18.** The second review reads the whole document afresh and
   raises points it never raised before, so the rounds do not converge.
3. **am-19.** Faults that code can see reached the review instead of
   the gates: a bare action label ("Start", "Book a demo") naming no
   product; a header with no language switch; a page link outside the
   signed page list; an action that is not the product's signed action
   (Insurance Brokers shown with "Start" when its action is "Book a
   demo").

## Decisions (made; do not reopen)

- The maker gets the review's full text. If the task's few words have a
  length limit, the full review goes into the shared material (as data,
  never an instruction) and the task says where to read it. No cut.
- Each review is filed under its own name
  (`website-concept-review-1.md`, `-2.md`, ...); the record's
  `reviewFile` names the last one and a `reviewFiles` list names all.
  If the record schema is strict, add the optional list to the contract
  and regenerate (`pnpm gen`).
- The first review is told to give its complete list in one pass:
  every fault it can find, each with concept, field and the rule.
- A later review is given the earlier reviews' lists and the maker's
  `corrections`. It judges each earlier point (fixed / not fixed), and
  may raise a new point only if the revision introduced it or it breaks
  a signed fact (brief, suite record, kept brand); each new point says
  which. The prompt says so in plain words.
- Reviews that ask for changes get up to two revisions (was one); gate
  faults keep one. The maker therefore runs at most four times; adjust
  the loop bound and the comment. 4mq: a fault costs one call, never
  the run.
- New gates (am-19), in tools/lib/concept-facts.mjs or a new small file
  beside it, read from the order's signed brief and suite record, never
  from MubinFlow-only constants, so they serve any client:
  - an action label in `heroTreatment`, `layout`, `pagePicture.prompt`
    or the suite block that is a bare signed verb ("Start", "Book a
    demo", or any action verb the brief holds) must name its product
    within the same sentence, or a fault names concept and field;
  - a product shown with an action that is not its own signed action is
    a fault;
  - every approved concept's layout (or header item) names a language
    switch when the brief's languages are more than one;
  - a page named as a link that is not in the brief's page list is a
    fault (anchors on the same page are fine).
  Find where the signed brief holds pages, languages and per-product
  actions (packages/contract/src/marketing-art-website-brief.ts,
  marketing-brief-facts.ts, tools/lib/visual-flow-council.mjs
  suiteRecordOf). If a field you need is not stored, stop and report
  rather than guess. Keep the checks on words a reader would see; no
  fuzzy guessing that could fail a good concept. Prove each with a
  passing and a failing case.
- KEEP_NOTE in tools/lib/make-concept.mjs gains one sentence naming
  these four rules, so the maker meets them first time.
- Add am-17, am-18, am-19 to org/mistakes-of-agents.json in the existing
  shape (fix files and a test line naming the id).

## Out of scope

The council prompts, the bench, the kept-idea measure, the amend
command, any live run, any spend.

## Done when

- Offline tests (concept-testkit.mjs / concept-flow-kit.mjs style)
  show: a 2,000-character review reaches the maker whole; two reviews
  are filed apart; the second review's task holds the first's list and
  the scoping words; two review revisions then a refusal on the third;
  each new gate passes a good concept and fails a bad one; a test names
  each of am-17, am-18, am-19.
- These pass and you paste their last lines:
  `node --test tools/*.test.mjs`, `node tools/check-lines.mjs`,
  `pnpm gen:check` (if you touched the contract, also
  `pnpm -C packages/contract exec tsc --noEmit` and its vitest).
- Files stay under about 300 lines; functions under about 30;
  lines at most 80 characters. British spelling.

## Report

Files changed, the test counts, anything the brief got wrong.
