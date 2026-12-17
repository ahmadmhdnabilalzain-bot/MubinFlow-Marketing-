ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. Time limit: 4 hours.

Read LEDGER 4lm, 4lo, 4lc, 4kg, 4fq, 4kl first. The ledger is what
the owner wants; your job is to make the code do it. Agents decide
content; code enforces order and gates. Every rule you add has a
test that fails when the rule breaks: plant the fault, record the
failure, remove it, see it pass. File proofs and a live run (real
tool, realistic case, same day) in `lab/<branch-name>/`. Paid calls
only through `tools/lib/usage.mjs`, internal job, cap given below.
Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_.

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed (apps/web: add
`--exclude "tests/e2e/**"`), `node --test tools/*.test.mjs`,
`npm run -s check:a`, `npm run -s gen:check` (fix: `npm run gen`),
`node tools/check-lines.mjs`, validate-pack for any pack changed.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, tests and planted
faults, live run output path, cost, what is left.


# w-gemini-cache: pay the cached rate wherever the bytes repeat

The Neon switch (LEDGER 4mk) has landed on
`claude/keen-hawking-l3f8cw` (21bce6071). The Gemini relay is closed
(status 423); ask the lead to open it for your live run only.

## What the lead measured (17 Dec)

- Creative director tool loop (`packages/runner/src/gemini-session.ts`):
  implicit cache works; 32%, 92% and 73% of input read from cache in
  the three runs under `lab/w-cd-gemini/run/`.
- Council Gemini seat (the largest Gemini cost): about 10% cached over
  32 calls and 443k input tokens. Each round is one call minutes after
  the last, so the implicit cache has mostly gone; round 3
  (`reviewPrompt`) starts with a different block from rounds 1-2, so
  it shares no prefix with them.
- `packages/media-gen/src/gemini-review.ts` puts the pictures after
  the task text, so a picture set never caches when the question
  differs.
- The meter (`tools/lib/usage-meter.mjs`) prices cached tokens right
  but writes no `cachedTokens` into `units` and no cached row into
  `priceRows`: a log cannot show whether caching worked. It also
  leaves out `toolUsePromptTokenCount`.

## Goals

1. Stable first. In every Gemini request the bytes that repeat (system
   text, packet, knowledge core, pictures) come before the bytes that
   change (round question, earlier answers, the concept under review).
   Council rounds 1, 2 and 3 open with the same block. A test builds
   two requests of a council run and two picture reviews and fails if
   their shared prefix is shorter than the stable part.
2. Explicit cache where a block is reused past a few minutes: the
   council packet for the whole council run, and a picture set judged
   more than once. Use the Gemini `cachedContents` API through the
   relay (the relay forwards any path under generativelanguage; check
   it, and report to the lead if it does not). Create once, pass
   `cachedContent` on each call, delete at the end of the run (also on
   failure). Read the current price page for Neon: cached-token rate
   and storage per hour; add the storage row to both price tables and
   meter the create call and the storage. Skip the explicit cache when
   the block is under the model's minimum or the run reuses it once.
3. The meter records it: `units.cachedTokens`, the cached row in
   `priceRows` when used, `toolUsePromptTokenCount` counted as input.
   Tests: a planted answer with cached tokens is priced at the cached
   rate and logged; remove the cached row from the fixture and see the
   test fail.
4. Thinking limit. Neon spent about 9,900 thinking tokens on one
   small review (lab/lead-neon/run.md): USD 0.23 against 0.02 on
   Carbon. Set a thinking budget on review, judge and gate calls,
   from one setting in org/runtime.json; a test fails if a review
   call goes out without it.
5. The meter tells the truth (owner: "i need to know the actual cost
   first properly"):
   - a write-ahead "pending" line before every paid call, closed by
     the answer line, so a killed run leaves a record;
   - a call that ends in 524, 5xx, a time-out or an abort is logged
     at its full likely cost (prompt plus the call's output limit),
     never "unknown"; Google keeps generating after the relay gives up;
   - the job cap holds against that full likely cost, so a call whose
     worst case passes the cap is refused before it is sent
     (lab/lead-neon: an estimate of 0.11 let a 0.23 call pass a 0.20
     cap);
   - a test fails if code in packages/*/src, tools or apps reaches a
     relay host or generativelanguage outside the gated wrappers, or
     if a live test reads an API key itself.
   Plant each fault, see it fail, remove it.
6. Live proof on Neon, same day: one council run for the invented
   physio clinic (as `lab/w-council` did). File its usage.jsonl and a
   short table: calls, input, cached, cost, against the 10% baseline.
   Budget: at most USD 1.50 for the run; stop and report past it.

## Out of scope

Prompt wording, seat roster, model choice, the Claude side (its SDK
caches already). Do not touch `org/runtime.json`.
