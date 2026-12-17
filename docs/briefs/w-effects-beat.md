ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. No sub-sessions.

Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_. Paid model calls only through `tools/lib/claude-ask.mjs`
or `tools/lib/usage.mjs`, Claude only (LEDGER 4na), no Gemini text.
Every rule you add has a test that fails when the rule breaks: plant
the fault, see it fail, remove it, see it pass, and say so in the
report. File a live run (real tool, realistic case, today) in
`lab/<your-branch-name>/` (LEDGER 4kg).

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed, `node --test
tools/*.test.mjs`, `npm run -s check:a`, `npm run -s gen:check` (fix:
`npm run gen`), `node tools/check-lines.mjs`.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, checks and planted
faults, live run output path, cost, what is left.


Time limit: 6 hours.

# Unit: our own effects beat the best providers (LEDGER 4ng, 4nh)

## Why
The owner likes https://horizonx.so/ (a paid library of UI kits,
WebGL shaders, 3D carousels, textures) and wants no website design
provider anywhere to be better than us (4nh). No subscription: we
build our own (4ng), never copying or re-skinning (4mt), and the
references are the floor, not the ceiling (4mw).

## Do
1. Rivals in code: `org/design-rivals.json` lists rival providers
   with the pages that show their best work: horizonx.so first, then
   at least five more you research (award-winning studios and effect
   or template libraries; name each page's URL and what it shows).
   Study each with `tools/capture.mjs` (`--video` for motion), filed
   under `lab/w-effects-beat/rivals/`.
2. Our effects library, written by us, in `packages/site-shaders`
   (extend it; keep its static fallback, reduced-motion stop and
   frame budget rules): at least these, each configurable from brand
   colours and exportable into a client site: a live plasma/energy
   orb, a soft 3D blob or metal sphere, a glass/chromatic sphere, a
   curved 3D card gallery that bends at the edges, a tunnel/fold
   slider, chromatic blur at gallery edges, film-thumbnail cards.
   Each has a demo page and a still fallback. WebGL or three.js only
   (GSAP is banned). Phone frame rate and weight are measured.
3. The beat check: for each effect, capture ours and the rival's
   nearest piece, and judge them with the floor judge
   (`packages/marketing/src/marketing/services/floor-judge.ts`,
   Claude Opus, uncapped per 4nd). Record per pair: scores, the
   judge's reasons. A test fails when an effect has no judged pair,
   or when ours does not score above the rival's (`org/` record of
   verdicts). Where we lose, improve and judge again until we win,
   or report the gap with the reason.
4. Wire 4ng: add horizonx.so to MARKETING_FLOOR_SITES with no sector
   (the contract allows a general site; if it does not, add that in
   the contract with a test), and a test that fails if it is dropped.
   Do not start the study run of the floor for it.
5. Map 4ng and 4nh as enforced in `org/ledger-map/4lc-4mx.json`
   with your test files, and drop them from `org/ledger-debt.json`.

## Out of scope
floor-guide*.ts (another worker), packages/domain-connect, rules
units' files. The web-developer pack may gain one section naming the
library; nothing else in packs.

## Done when
Every effect has a demo, a fallback and a judged win over its rival
(or a reported gap), the tests fail on planted faults, checks pass.
Report the scores table.
