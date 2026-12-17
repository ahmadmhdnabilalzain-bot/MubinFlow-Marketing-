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


# w-arabic: Arabic quality without a human reader

Read also LEDGER 4me (both parts) and 4mb.

The owner will not supply a native Arabic reviewer. Make the agents
own it, in code:

- A function `marketingArabicApproved(...)` (engine or marketing,
  your call) that runs on a fixed Arabic text with its English
  source: the engine checks (`marketingCheckArabicText`, the
  bilingual comparison in packages/engine/src/marketing/
  arabic-compare.ts), then the arabic-editor agent (skills/
  arabic-editor) reviews it, then a second reviewer on the other
  model family (gemini-4-carbon if the editor seat is Claude, and the
  reverse) reviews it. Each review returns pass or a list of faults
  with the line; faults go back to the writer (at most 2 rounds,
  then held). The record (texts, reviewers, models, verdicts, date)
  is filed beside the text.
- Tools first (owner, LEDGER 4me): before the agents, run real
  checkers locally, no text sent out: Hunspell with the Ayaspell
  Arabic dictionary (hunspell-ar), LanguageTool with its Arabic
  module as a local server, and CAMeL Tools (pip camel-tools) for
  morphology. Install them in this container and in a setup note for
  the environment (lab/<branch>/setup.md, the exact commands). Vet
  each on a small known-good and known-bad MSA set you build (at
  least 20 lines each, typical faults: hamza, ta marbuta, agreement,
  Gulf dialect words in MSA text, English punctuation); report each
  tool's catch rate and false alarms; keep only the tools that earn
  it, and say which you dropped and why. A tool finding is a fault
  the reviewers must clear or explain line by line.
- `marketingSetupGuide` serves Arabic only when its record passes;
  otherwise it serves English with a plain Arabic line that the
  Arabic guide is being prepared. Same gate for the plain
  "what is still wrong" sentences.
- Run it live on the four guides that exist (Cloudflare, GoDaddy,
  Tasjeel, AEserver) and on `apps/web/src/messages/ar.json` strings
  for the checkout and client job pages; fix what it finds; file the
  records. Live chat replies: engine checks only, before sending.
- Remove every "needs native review" note it settles; leave none
  that says a human must read it.
- Tests and planted faults: unreviewed Arabic not served; a failing
  second review blocks; a fault list goes back to the writer; record
  missing means not served.
- Add `org/ledger-map/4me.json` (same shape as
  `org/ledger-map/4lt-order-pay.json`) pointing at the tests and lab
  proofs.

## Order and overlap

w-wire-delivery round 3 is changing the hosting seam
(packages/domain-connect/src/hosting-next.ts), the client job page
and apps/web messages. Build the tools layer and the gate first
(new files), then the gate inside `marketingSetupGuide`
(packages/domain-connect/src/guide.ts). Do the ar.json strings last,
after merging keen-hawking again once the lead tells you round 3 has
landed. w-adjust-guide later builds guides through your gate.

## Budget

No cap (LEDGER 4md); internal job, metered through usage.mjs; report
the spend. Branch: claude/w-arabic.
