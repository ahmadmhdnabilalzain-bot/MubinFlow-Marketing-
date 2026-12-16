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


# w-adjust-guide: adjustments through the chat; guides built by agents

Read also LEDGER 4lo (adjustments after the build), 4lq (the intake
agent converses freely, a reviewer gate checks it) and 4mb with its
addenda (one guide per provider, built from that provider's help
pages, checked before it is sent, kept for the next client).

## Goal 1: adjustments through the chat

Today a client asks for a change on a job-page form (apps/web client
job page `askChange` -> `marketingAskAdjustment` in
packages/marketing/src/marketing/services/job-launch.ts, then
job-delivery.ts starts a web-developer make step). The owner's flow
has the client ask in the chat, the way they asked for everything
else, and an agent make the change.

- After the build is shown to the client, the chat (intake-chat*
  services) can take an adjustment: the chat agent turns what the
  client says into one adjustment request, says it back, and records
  it with `marketingAskAdjustment` only when the client confirms.
  Code enforces: only on a job whose build exists and is not yet
  finally approved; within the rounds the order allows; one request
  per confirmed message. The form may stay, but routes through the
  same function.
- The recorded request starts the web-developer make step (already
  in job-delivery.ts); the reviewer step that follows a make step in
  the step loop checks it; the changed build goes back to the client.
  Prove that chain end to end in a test.
- Done when: a test drives chat text -> confirmed request -> round
  recorded -> make step started -> review step; refused cases (no
  build, approved already, rounds used up, unconfirmed) each tested
  with a planted fault.

## Goal 2: a guide for a provider that has none

`marketingSetupGuide` (packages/domain-connect/src/guide.ts) refuses
"guide needed for <provider>" when a provider has no checked guide.
`guide-build` exists only as a CLI (cli-guide.ts,
`marketingDraftGuide`) and saves an unchecked draft.

- Add a flow function `marketingNeedGuide(...)`: when the refusal
  happens for a client's provider, it opens a guide task on the job:
  an agent (web-developer) finds and reads the provider's own help
  pages through tools/web.mjs-equivalent reads, drafts the guide
  (English and Arabic, every step tied to a cited help-page URL, a
  picture slot per step), and a second agent (qa-reviewer or the
  role the roster names for checking) checks every step against the
  cited page. Only a checked guide is saved as checked and then
  served by `marketingSetupGuide`; a failed check goes back to the
  drafter (loop, at most 2 rounds, then held for the operator).
- No generic guide ever goes to a client. Nothing invented: a step
  without a cited page is refused by code.
- Until the guide is checked, the client sees a plain sentence that
  their guide is being prepared, never a general guide.
- Done when: tests cover open-task-on-refusal, draft-without-cite
  refused, unchecked not served, checked served, the 2-round loop;
  each with a planted fault. Live run: build the guide for one real
  UAE registrar from the TDRA accredited list that has none (for
  example a .ae registrar with a public help page on DNS records),
  through the flow, both agents real.

## Goal 3: Arabic quality without a human reader (LEDGER 4me)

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

## Out of scope

The hosting seam in packages/domain-connect/src/hosting-next.ts and
the job page's guide display belong to w-wire-delivery round 3,
which lands first; merge keen-hawking before you start and build on
it. Do not touch the council, the chart (tools/flow-map*), or
domain-connect's signing.

## Budget

Live paid calls: no cap (LEDGER 4md); internal job, metered through
usage.mjs; report the spend.
Branch: claude/w-adjust-guide.
