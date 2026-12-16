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


# Unit: the creative director runs on Gemini 4 Carbon (LEDGER 4ly)

## Why
Read LEDGER 4ly, 4db, 4lp. The creative director judges pictures and
pages, so the owner wants it on Google's strongest model,
`gemini-4-carbon` (`skills/gemini/platform-map.md`). Today the runner
only drives Claude (`packages/runner/src/sdk-session.ts`), and
`org/runtime.json` puts the role on Sonnet.

## Do
1. `marketingGeminiSession(...)`: a second `ModelSession`
   (`packages/runner/src/types.ts`) over the Google relay
   (`packages/media-gen/src/relay.ts`, base
   `https://mf-gemini-relay.mubinflow.workers.dev`; the proxy adds the
   key). Same contract as sdkSession: the same system prompt, the
   step's tool subset as Gemini function declarations (from
   `SessionTool.inputSchema`; expand `$ref` if Gemini needs it), every
   call through `dispatch` (unlisted tool refused), `ToolReply.images`
   sent back as inline image parts so it really sees pictures, limits
   (turns, seconds, cost) honoured, events emitted, cost from the
   price table (`packages/media-gen/src/prices-google-text.ts`) and
   every call metered under the job (`tools/lib/usage.mjs` /
   the media-gen meter; same rules as other Google calls).
2. The runner picks the session by the role's model: `claude-*` ->
   sdkSession, `gemini-*` -> the Gemini session. `org/runtime.json`
   creative-director -> `gemini-4-carbon`; `npm run gen` so the agent
   file shows it. A test fails if the role names another model.
   `packages/runner/src/budget.ts` prices gemini-4-carbon from the
   table, not as Claude's top price.
3. Council (`lab/w-council/run.mts` and any default member list in
   code): the creative director's seat is the Gemini member on
   gemini-4-carbon with the website core (do not change council
   logic itself; w-council owns it — only the member list). Replace
   the Haiku seat with a Sonnet seat (4db: no cheap model passes on
   client work); add a test that a council member list with a Haiku
   seat is refused, if the council has a members check, else report.
4. Do not touch the intake chat, the chart files or pack text.

5. Caching (LEDGER 4ma): keep the system prompt and tool list
   byte-identical across turns and runs of a step, put the shared
   client material (brand source, business read, signed brief) in
   that stable prefix, and use Gemini's context caching through the
   relay where it is available (implicit or explicit); record cached
   tokens in the end event. Prove a second run reads from the cache.

## Proofs
Planted faults: role back to Sonnet; an unlisted tool call accepted;
images dropped from a tool reply; cost not metered.

## Live run
Through the real runner, the creative director (on gemini-4-carbon)
gets one picture from the repo (e.g. a concept picture already in
`lab/` or `site-v3/`) via a tool reply and a question only its pack
answers about it; it must use knowledge_search, cite the file, and
describe what is really in the picture. File the events, the answer
and the metered usage in `lab/w-cd-gemini/`. Cap 1.00 USD.
