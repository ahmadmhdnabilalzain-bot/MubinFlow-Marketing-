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

Time limit: 2 hours.

# Unit: w-meter-interactions - meter every paid Google route

## Goal
The usage gateway (`tools/lib/usage.mjs` gatedFetch, with the rules in
`tools/lib/usage-meter.mjs`) lets some paid Google calls through as
free or at the wrong price. Close both holes.

1. `isPaid` treats only `:generateContent` and kin as paid. A POST to
   `.../interactions` (the Interactions API, which
   `packages/media-gen/src/google-current-image.ts` uses for
   `gemini-nano-banana-3` via `google-common.ts` createInteraction) is
   paid too and goes through unmetered today. A worker made one such
   call on 2026-12-17 and it left no line in usage.jsonl.
2. The meter names the model from the path (`gemini-nano-banana-3`),
   but the price table (`tools/lib/usage-prices.json`, written by
   `tools/gen-usage-prices.mjs` from media-gen's tables) keeps
   `google/nano-banana-3:*`. So the cost reads "unknown", basis no-row,
   the cap uses the 0.05 USD fallback, and the call is not treated as
   an image call. Map a model name to its table row (drop a leading
   `gemini-` only when the table has the short name). Do not rename
   rows in media-gen.

## Done when
- A POST to `/v1beta/interactions` on any Google host in PAID_HOSTS
  is paid: its model is read from the body's `model` (strip
  `models/`), input tokens from `input` (text at 4 chars a token, an
  image part at the reference allowance), the image size and count
  from `generation_config.image_config`, and its actual cost from the
  answer's `usage` (`total_input_tokens`, `total_output_tokens`,
  `total_thought_tokens`, `output_tokens_by_modality`), matching
  media-gen's `usageCost`. When the answer has no usage yet (a
  background interaction), the estimate stands.
- `gemini-nano-banana-3` on `:generateContent` and on `/interactions`
  prices from the `google/nano-banana-3` rows, as an image call.
- GETs that poll an interaction, and cancels, stay free.
- Tests in a new `tools/usage-interactions.test.mjs`, each planted:
  the route unmetered, the alias removed, usage misread.
- usage-meter.mjs stays at or under 300 lines: put the new helpers in
  a new `tools/lib/usage-interactions.mjs`.

## Files
In scope: `tools/lib/usage-meter.mjs`, new
`tools/lib/usage-interactions.mjs`, new
`tools/usage-interactions.test.mjs`, `lab/claude/w-meter-interactions/`.
Out of scope: packages/media-gen, usage-prices.json rows, the relay.

## Live run
One real nano-banana-3 call through gatedFetch on the Interactions
route, in its own INT job (`writeCap`, capUsd 2), 1K, a plain made-up
still life with no people or text. Show its usage.jsonl lines: paid,
priced from the table, not "unknown". Then the same on
`:generateContent`. Expected spend under 0.20 USD.

## Note (lead, 18 Dec)
Superseded: explicit google/gemini-nano-banana-3 rows now exist in the
price table (packages/media-gen/src/prices-google-text.ts); the alias
is no longer needed for pricing.
