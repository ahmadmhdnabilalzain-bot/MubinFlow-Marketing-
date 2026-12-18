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
Before reporting, run `node --test tools/reference-consumers.test.mjs`:
any new tool or export that makes or judges with a model must call
`ensureReferences` / `marketingEnsureReferences` first and be listed in
`org/reference-consumers.json` (LEDGER 4ny).

# Unit: w-agent-mistakes (full worker session)

## Goal
Owner rule (LEDGER 4pt): every mistake an agent makes is fixed in
code, so it cannot happen again, and the fix is proven by a test.
Build the register that enforces this and fix the mistakes already
seen live on the mubinflow-ae-site intake.

## Done when
1. `org/agent-mistakes.json`: a list of `{id, seen (date), order,
   agent, what (one line, no client names), fix (file paths),
   test (test file path and test name)}`. A test
   (`tools/agent-mistakes.test.mjs`) fails when an entry lacks a fix
   or test, when the named test file does not exist, or when the
   file does not mention the entry's id. Plant both faults, see
   them fail, remove them.
2. Fixed and registered, each with a test that fails on the old
   behaviour:
   a. am-1 Upload claims out of step with the record. The intake
      agent said "the 32-pixel PNG favicon doesn't read" when the
      record had it read=true, and "all seven" screenshots when 8
      were sent and read. Fix: the agent is given the exact list of
      this turn's files with their read status from the record
      (count and names), and its reply is checked after the call:
      a reply that states a different count, or says a file did not
      read/open when the record says it did (or the reverse), is
      refused and asked again once with the facts named; a second
      failure is a coded refusal, never shown to the client.
   b. am-2 The agent wrote "placeholder copy and pictures" into the
      deliverable list when the client had said only that they lack
      copy and photos. Fix: a list item that promises placeholders
      is refused unless the client's own words in the chat ask for
      placeholders (website set; check the other intake sets that
      take a deliverable list too).
   c. am-3 The agent kept "the Marketing Start links to your
      existing Marketing site" because the client said so, with no
      check. Not an agent fault; register it as a note-only entry
      kind "client-correction" with no fix needed, and make the
      test accept that kind only with a `why` field.
3. Live run (4kg): a short real intake on a fictional UAE business
   in `lab/w-agent-mistakes/` that uploads 3 files (one that cannot
   be read) and shows the agent's reply naming exactly the record's
   facts. File the output and cost.

## Scope
In: org/agent-mistakes.json (new), tools/agent-mistakes.test.mjs
(new), packages/marketing intake-chat*.ts and tests (the reply check
can sit in a new intake-chat-facts.ts), packages/contract only if a
type needs a field. Out: LEDGER.md, HANDOVER.md, jobs/, org/intake
content beyond what (b) needs. Time limit: 3 hours.
