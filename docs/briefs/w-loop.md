ROLE: WORKER

# W-LOOP: one five-step loop for every generation (LEDGER 4ty)

Branch: claude/w-loop. Report to the lead session with send_message
(session_01CnH9worjd2ZkRvrkfhLwFb): a plan first, within 20 minutes,
naming every generation call site you found; then the final report.
Time limit: 5 hours of work, then report what is done and what is open.
Spend: USD 0 (fakes only; the live run uses the fake model command).

## The owner's rule (verbatim)

"the way i want the workflow to be prior generation is that:
1- prior any generation, the agent will go the related part of pool
2- generate on sonnet 3- review by opus 4- apply adjustment 5- final
version generated. this applies to every type of generation wether it
was media or text or whatever"

## Decisions made (do not reopen)

1. One loop, in code, `tools/lib/gen-loop.mjs`, `generate(job)`:
   - step 1 POOL: open the job's service segments from the knowledge
     pool (W-POOL, `tools/lib/knowledge-pool.mjs`, branch
     claude/w-pool; until it lands, an interface stub with the same
     signature and a TODO test that turns red once the real module
     exists). The draft call and the review call carry the same
     segments.
   - step 2 DRAFT on Sonnet: text is written by Sonnet; for media,
     Sonnet writes the full plan and prompt, and the approved media
     model renders from it (Nano Banana 3 for pictures, 4sg; the
     approved path per kind from org/pre-make.json). The pre-make
     gate (`assertPremake`) runs before any media spend.
   - step 3 REVIEW on Opus: Opus reviews the draft or the render
     against the same segments and returns a structured list of
     adjustments (each: what, where, which rule). An empty list is
     allowed only with a reason per segment checked.
   - step 4 ADJUST on Sonnet: every adjustment is applied; the loop
     records each as applied or refused-with-reason.
   - step 5 FINAL: the final version is made from the adjusted draft
     or plan (for media, the final render from the adjusted plan).
2. No skip: every delivered artefact carries a loop record (job id,
   pool segments with sha, draft model, review model, adjustments,
   final hash). A delivery step refuses an artefact without a full
   record. Model ids come from one config, `org/gen-loop.json`; the
   test fails when draft is not a Sonnet id or review not an Opus id.
3. Every generation call site routes through the loop: text seats
   (model door, claude-spawn), picture, film, voice, 3D, website
   maker, logo, social, SEO, campaign. Find them all; a scan test
   fails when a generation call is made outside `generate()`.
4. Holds stay: the 4tr pause (pre-make switch) and the 4ts judging
   hold. While 4ts holds, step 3 is held: the loop runs steps 1-2
   (drafts allowed, 4td), records "review held (4ts)" and stops; it
   never marks a draft final. When the owner lifts the hold the lead
   flips one switch in org/gen-loop.json.
5. Cost: the Opus review call goes through the same gateway and run
   budget as every seat (MF_RUN_BUDGET_USD, budgetUsd).

## Done when

- gen-loop.mjs with the five steps, org/gen-loop.json, wired at every
  generation call site.
- tools/gen-loop.test.mjs with planted faults: a skipped step is
  refused; a draft on a non-Sonnet model is refused; a review on a
  non-Opus model is refused; an unapplied adjustment blocks the
  final; an artefact without a loop record is refused at delivery; a
  generation call outside generate() is found by the scan; while the
  hold is on, nothing becomes final.
- A live scenario (4kg) with the fake model command: one text job and
  one picture job run steps 1-2, stop at "review held (4ts)"; then,
  with the hold flipped in a test config only, all five steps run and
  the record is complete. File the output in
  docs/verification/w-loop.txt.

## Files

In scope: tools/lib/gen-loop.mjs, org/gen-loop.json,
tools/gen-loop.test.mjs, the call sites' wiring lines, delivery
refusal, docs/verification/w-loop.txt. Coordinate (merge keen first,
keep both sides): W-POOL owns knowledge-pool.mjs; W-T7 owns pre-make;
W-H10 owns website-steps allowance(); W-S owns seat-cost and usage.

Out of scope: pool content, pre-make rules, any real model call, any
visual making (4tr).

## Checks

node tools/check-lines.mjs; node --test tools/gen-loop.test.mjs
tools/pre-make.test.mjs tools/model-door.test.mjs
tools/ledger-map.test.mjs; the full `node --test tools/*.test.mjs`
before and after, with counts; the packages you touch.

## Constraints

Lines at most 80 characters, files under about 300 lines, functions
under about 30. British spelling. Public repo: no client names,
figures or secrets. UAE only.
