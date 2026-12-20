ROLE: WORKER

# W-ARABIC-CHECK: Arabic checked by a tool, never by a person

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

## Why

The owner: "There will never be an Arabic reviewer or reader" (LEDGER
4vi). Every Arabic line a client sees (pages, mails, posts, captions,
site copy) must be checked by an automatic tool before it is shown.

## Goal

1. Find open-source Arabic checkers on GitHub and the package
   registries (for example CAMeL Tools, LanguageTool's Arabic rules,
   Hunspell Arabic dictionaries such as Ayaspell, and others you find).
   Compare: licence (must allow commercial use), what it catches
   (spelling, grammar, gender and number agreement, diacritics,
   mixed-script and broken RTL, Latin digits where Arabic expected),
   Modern Standard and Emirati Arabic support (UAE only, 4fq), speed,
   how it installs here. Write the comparison in
   docs/plan/arabic-check.md with your pick and why.
2. Wire the pick as tools/arabic-check.mjs (a library function and a
   command: text in, findings out) plus a fixed set of our own rules
   (no other country's dialect words, Arabic punctuation, the brand
   terms list). Install it so CI can run it (npm or pip in the setup
   used by the CI workflow; say what you changed).
3. Run it over every Arabic client string in the repo (apps/web message
   files, org/*client-lines*.json, packages/*/texts) and fix the true
   findings; list false positives and tune them out.
4. A test that fails when a planted Arabic error is in a client string,
   and a check in `npm run check`.
5. Map LEDGER 4vi: set org/ledger-map/4vi-launch-terms.json grade to
   "enforced" with your test as evidence, and remove 4vi from
   org/ledger-debt.json.

## Done when

The test and the check pass; the scan's before and after counts in
docs/verification/w-arabic-check.txt; check-lines ok.

## Files

In scope: tools/arabic-check*.mjs, docs/plan/arabic-check.md, the
Arabic strings it fixes, package.json scripts, the CI setup for the
tool, the two org files in 5. Out of scope: LEDGER.md, HANDOVER.md,
docs/briefs, any code logic.

## Branch and report

Branch `claude/w-arabic-check`, from
`origin/claude/magical-wright-yhgtbn`; push there only; no pull
request. Time limit 3 hours. Report: the pick and why, counts, outputs.
