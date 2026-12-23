ROLE: WORKER

# W-DOOR-AB: today's door against a lean door, judged blind (4vh)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

Every call today carries the service's whole rules segment plus the
owner's whole ledger (about 85,000 to 115,000 tokens of rules and
bans; `node tools/pool.mjs audit --full`, check 8), while the agent's
own knowledge packs arrive as ids only (tools/lib/model-door.mjs, the
"Your knowledge packs" tail) and craft reaches it only as up to 12
retrieved passages. The question this unit answers with evidence:
does a lean door that carries the role's own pack text and less
rule text make better work, with no more rule faults?

## The two arms

- Arm A: today's door, unchanged (`assemble` in model-door.mjs).
- Arm B: a lean door, built in a NEW file tools/lib/lean-door.mjs,
  stable parts first so the cache still works:
  1. the service's rules that need judgement, whole; rules a code
     gate already enforces (`checkOutput` and the gates it calls) are
     named in one line each instead of carried whole. Write the list
     of "gated, named only" rules into lab/door-ab/gated.json and say
     how each is enforced, so a reviewer can check none is dropped;
  2. the role's own SKILL.md and the playbook of the step, whole;
  3. the order's brief; 4. the retrieved passages (same retriever,
     same query as arm A); 5. the task.
  Same maker model (Sonnet) in both arms, same task text.

## The briefs (ten, six services)

The owner gave four public UAE business websites. Their addresses
are in the lead's message that started your session; they are not
written in this file (4vh). Read each site's public pages with
`node tools/web.mjs read <url>` (or tools/render-text.mjs when it
renders only in a browser). From what the sites say, write ten short
briefs spread over the six services (website, logo-and-identity,
social-content, social-campaigns, seo-geo, ugc-photo-video), at least
one per service, each with the business, audience, goal and one
concrete task whose answer is TEXT (copy, a plan, a page outline, a
content calendar, an SEO change list, a shot list, a naming and
identity rationale). No picture or film is made (4tr). Keep the
briefs, both arms' answers and the judge's notes in
lab/private/door-ab/ (git-ignored). In pushed files call the
businesses site A, B, C, D only, and quote none of their text.

## The judge

A blind pairwise Opus judge per brief: the two answers in random
order, labelled 1 and 2, with the brief; it says which is stronger
for this client and why in three lines, and lists any rule fault it
sees. The judge carries the same service knowledge as the maker
(LEDGER 4vc: the shared prefix). The code gates (`checkOutput`) count
rule faults in both arms. Run under the judging hold's scope
`door-ab`: add `door-ab` to the known scopes in
tools/lib/judging-hold.mjs and org/judging-hold.json the same way
4va added `pool-exam`, with a test that `door-ab` opens only inside
`withScope("door-ab", ...)` and nothing else opens.

## Done when

- `node tools/door-ab.mjs run` makes 20 maker calls and 10 judge
  calls through the door (seat calls, no Anthropic API: 4us), each on
  the spend log with job `INT-door-ab`.
- docs/verification/w-door-ab.txt (pushed, anonymised) gives per
  brief: service, winner (A or B), rule faults per arm, prefix tokens
  per arm, cache read and write, cost and seconds per arm; then the
  totals: B's win rate, faults per arm, mean tokens and cost per arm.
- Tests (node --test) for lean-door.mjs: stable prefix identical
  across two calls of one role; every rule of the service appears
  either whole or in gated.json; the scope test above.
- A ledger-map record for 4vh in org/ledger-map/ (the same shape as
  the 4va record) so tools/ledger-map.test.mjs passes.
- check-lines ok; `node --test tools/ledger-map.test.mjs
  tools/judging-hold*.test.mjs tools/model-door.test.mjs` pass.
- Budget: stop and report if the estimated spend passes USD 30.

## Files

In scope: new tools/door-ab.mjs, new tools/lib/lean-door.mjs, their
tests, tools/lib/judging-hold.mjs and org/judging-hold.json (scope
only), a new org/ledger-map record for 4vh, lab/private/door-ab/,
docs/verification/w-door-ab.txt. Out of scope: tools/lib/model-door.mjs
(read only), LEDGER.md, HANDOVER.md, docs/briefs, every pack.

## Branch and report

Branch `claude/w-door-ab`, from `origin/claude/magical-wright-yhgtbn`;
push there only; no pull request. Time limit 90 minutes. Report: the
totals table, B's win rate, faults per arm, and the three clearest
judge reasons (anonymised).
