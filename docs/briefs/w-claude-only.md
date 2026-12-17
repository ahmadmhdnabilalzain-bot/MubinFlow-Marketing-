ROLE: WORKER

# w-claude-only: Claude models for all reasoning (LEDGER 4na, 4nb)

## Goal
Owner rules 4na and 4nb: every seat that reasons, judges or decides is
a Claude model, for good. The creative director sits on Claude Opus
5.5 (`claude-opus-5-5`); there is no switch back to Neon. Google
models are used only to make pictures (Nano Banana) and films, and as
the engines that ai-visibility work measures. Build this into the
code so a Gemini text seat cannot come back unnoticed.

## Done when
1. org/runtime.json: creative-director is `claude-opus-5-5`. Run the
   generators (`npm run -s gen`) so every generated file follows.
2. tools/lib/gemini-role.mjs (the gateway refusing Google text calls):
   refuse every Google TEXT call except the ai-visibility measurement
   of engines; the creative-director and seo-specialist exceptions go
   (4mo, 4mp superseded). Picture, film and speech-to-text tools are
   not text seats: leave their routes (packages/media-gen
   google-image, google-current-image, google-film, stt) as they are,
   still under the Arabic guard (4mn).
3. Every place that picks a Gemini seat for reasoning moves to Claude:
   - the council (packages/runner/src/council-members.ts,
     tools/lib/flow-seats.mjs, packages/media-gen/src/
     council-member.ts users): the creative director's seat becomes a
     Claude Opus member; the council keeps different models where it
     needs a second opinion (Opus, Sonnet, Sonnet with web), and the
     "different models" checks (distinctness judge, other-family
     checks of 4mj and the like) change from "other family" to
     "different Claude model", Opus checking where one model checks
     another;
   - the floor gate judge (tools/floor-gate.mjs, tools/lib/
     floor-run.mjs `seatModel`/`checkedSeat`): judged by Claude Opus,
     reading the captures as images. Another unit (branch
     claude/w-no-reskin) is changing the judge's QUESTIONS and pass
     rule in packages/marketing/.../floor-judge.ts and
     packages/contract/src/marketing-floor-verdict.ts: do not edit
     those two files; make the seat Claude only through the seat
     wiring, keeping the judge's ask interface unchanged;
   - concept bench, media review, gemini-review users, viewer-av
     consumers (marketing toolhost-render-final, make-view, ig-study,
     beat-gate, viewer-frames): where a Gemini model judges or reads,
     a Claude model does it instead (frames as images to Claude).
     Grep for gemini-review, GEMINI_REVIEW_MODEL, viewer-av,
     marketingGeminiCouncilMember, gemini-4 to find them all.
4. A test (tools/claude-only.test.mjs) that fails when: org/runtime
   names any non-Claude model; any source file outside the allowed
   picture/film/stt/ai-visibility list calls the Gemini relay or a
   Google text endpoint (scan like tools/no-gemini-arabic.test.mjs
   does; reuse its scanner); the gateway lets a Google text call
   through for any role but ai-visibility. Update
   tools/no-gemini-arabic tests and the CD_CALL_SITES list to match.
5. Ledger map: 4na and 4nb enforced with the new tests as evidence in
   org/ledger-map/4lc-4mx.json; take 4na off org/ledger-debt.json;
   map 4mk, 4mo and 4mp as class "superseded" with why "4nb". The
   test tools/ledger-map.test.mjs must pass.
6. Live scenario (LEDGER 4kg), cheap: with Claude seats, run the
   council's `--rehearse` and `--preflight` for
   lab/lead-family-council4 (commands in HANDOVER.md "Latest state"
   or tools/visual-flow.mjs header), and one real floor-gate judge
   call on one concept picture already in lab/w-floor-gate (use a
   job folder under lab/w-claude-only/ with a cap of USD 1 in its
   order-file/cap.json). File the outputs in lab/w-claude-only/.

## Haiku on mechanical seats (LEDGER 4nc)
The owner added: "and i think in some areas we can even use haiku
when its a very simple mechanical task". Add to `org/runtime.json` a
list `mechanicalSeats` naming each step whose work is plainly
mechanical (reformatting, extracting fields, counting, filling a fixed
template); put `claude-haiku-5-5` (USD 0.10 in, 0.50 out per million)
on those only, with its price added where the Claude prices live.
`tools/claude-only.test.mjs` must fail when Haiku sits on any seat
not in that list, and when a listed seat reasons, judges, writes copy
the public sees, or decides. If no step in the code is plainly
mechanical, leave the list empty and say so in the report. Map 4nc as
enforced with that test as evidence, and remove the 4na, 4nb and
4nc entries from `org/ledger-debt.json` once each is enforced.

## Out of scope
The floor guidelines step (already Claude: Sonnet writes, Opus
checks); the two floor-judge files named above; prices.

## Checks
`npm run -s gen:check`, `node --test tools/*.test.mjs`, and in each
package you touch `npx vitest run` and
`NODE_OPTIONS=--max-old-space-size=6144 npx tsc --noEmit -p .`
(apps/web adds `--exclude "tests/e2e/**"`), `node tools/check-lines.mjs`,
then `node tools/flow-map.mjs` and `node tools/flow-map-html.mjs`.
Lines at most 80 characters, functions under about 30 lines, files
under about 300. British spelling. UAE only.

## Time limit, branch, report
Four hours. Branch `claude/w-claude-only`; push only there, open no
pull request. Report: every seat moved (file and old/new model), the
call sites removed, tests and their counts, and the live outputs with
their cost.
