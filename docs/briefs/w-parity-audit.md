ROLE: WORKER

Standards: docs/standards/judge-standards.md

# W-PARITY-AUDIT: find every rival technique we still cannot make

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why (owner rule, LEDGER 4vy, quoted)

"there is no single design of a website, for example, that Horizon X
can do and we can't ... the same applies to the social media content
... there isn't a single type of video that the biggest content
creation agencies can do and we can't." A gap closes only when the
technique is built, an order reaches it, and a test plus a free proof
show it. Building comes first; judging comes after green.

## Your slice

Your kickoff names the capability maps you own, from
docs/plan/cap-map/*.md. These maps were written days ago. Many rows
marked MISSING or PARTIAL have been built since then. Others have
not.

## Steps

1. For every technique your maps mark MISSING, PARTIAL or gap, find
   out the truth today. Search the code (packages/, tools/lib/,
   skills/), org/web-blocks.json, the catalogues and
   org/rival-gaps/<service>.json. Give each technique one verdict:
   - BUILT: name the file, the order path that reaches it and the
     test.
   - BUILT-UNREACHED: the code exists but no order can place it.
   - MISSING.
   - BARRED: a UI ban, a ledger rule or owner exclusion forbids it.
     Quote the rule id.
   - DEFERRED: LEDGER 4wa (Arabic), 4wf (4K), 4wh (trained character,
     enlarge, new frames, relight), 4wd (no edit-any-time app),
     4wb (no self-serve generator).
2. Write docs/plan/parity/<your-slice>.md with one table:
   id | technique | verdict | evidence | build unit (for MISSING and
   BUILT-UNREACHED: a unit of about 2 to 3 hours, with the files it
   would touch, the order path, the test and the free proof).
   Group the units so their file sets do not overlap.
3. Track every MISSING and BUILT-UNREACHED technique as a row in
   org/rival-gaps/<service>.json, unless a row already covers it.
   Use status "open", aspect "capability", unit "parity-<unit name>",
   and copy an existing row's fields. Run node tools/rival-gaps-index.mjs
   and the rival-gaps tests.
4. Then build the smallest units yourself, in order, until your time
   runs out. Each needs a test that fails without it, an order path,
   and a free local proof filed in docs/verification/. Close their rows
   with the proof. Workers never call visuals good (4tr).

## Rules

No paid or judged runs. No real orders (4wg). Never weaken a test,
threshold, budget or UI ban. UAE only, British spelling. No rival
name or look inside the product: rival names stay in org/rival-gaps
and docs/plan only. Knowledge enters the pool only through
node tools/pool.mjs ingest. Lines are at most 80 characters.
Run check-lines, pool ingest-check, the rival-gaps tests and the tests
you touch. Merge origin/claude/magical-wright-yhgtbn before your final
push. Push only to the branch in your kickoff, and open no pull
request. Time limit: 150 minutes. Report to the lead with
send_message, giving the verdict counts, the units you built, and the
units left with their specs.
