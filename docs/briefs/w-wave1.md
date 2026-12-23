ROLE: WORKER

# W-WAVE1: the fixes a paying customer needs first

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Your
unit, its paths and its items are in the message that started you. Do
the work yourself, start no sub-sessions, skip any plugin set-up prompt.
Never read `HANDOVER.md` or `LEDGER.md`: what you need is quoted here.

## How

- For each item: read the whole path the customer takes through it, check
  against today's code that it is still open, write a test that fails,
  then fix the cause. An item that is already mended or wrong: say so
  with the evidence and leave it.
- Build it complete: the screen, both languages, the empty and the
  failed state, the wiring in the live host. Something built that no
  host or screen uses is not done.
- Reading sessions are reading these packages and mend tests. Merge
  `origin/claude/dazzling-meitner-68qe52` before you start and again
  before your last push. Other units of this wave run beside you: in a
  file shared by all (`parts.ts`, `config.ts`, `settings-list.ts`,
  message files) add your few lines and touch nothing else.

## Rules that hold

- UAE only. No client sees our cost or a price made from it. No spend
  cap stops a run; every paid call is logged, a failed one too.
- Nothing goes live, nothing is posted or sent, nobody real is
  contacted, and no paid call is made: stand-ins and scripted answers.
- Client words in Arabic pass `tools/arabic-gate.mjs`; what it cannot
  judge is held in `org/client-arabic/held.json`, never shown.
- Lines at most 80 characters, files about 300, functions about 30,
  British spelling. No claim of compliance or certification.
- The repository is public: no client name, address, phone number or
  secret in any file, and no list of weaknesses in a pushed file or a
  commit message. Weaknesses go in your last message only.
- Never skip, loosen or delete a test to get green. Delete no folder you
  did not make. After a contract change run `npm run gen` at the root.

## Checks and proof

All tests of every package you touched (`npx vitest run`), its
`typecheck`, the tests of every tools file you touched
(`node --import tsx --test <file>`), `node tools/check-lines.mjs`; for
`apps/web` also `npx next build`, and look at each new screen in
Chromium, phone and computer, English and Arabic. A live run of the real
code for every item, its output in `docs/verification/wave1-<unit>.txt`:
what was proven, not what was weak.

## Report

Push to your branch, `claude/w-wave1-<unit>`, only; no pull request,
commit as you go. Time limit 120 minutes. Last message: each item with
file and test, what is left and why, the counts of the checks.
