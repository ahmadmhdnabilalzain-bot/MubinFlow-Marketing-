# Task 5: the clean-up, prepared

The owner: "the clean up should cover everything. I dont a single useless
line of code or file in repo"; "you have to prove to me after the clean up
that none of what i asked for is still in code." Their rules stand in
`docs/handover/2026-12-26-decisions.md`, "Clean-up": read them first.

KEPT, never touched: the app screens of Insurance Brokers and Projects, the
study of the 53 websites, `spend/`, LEDGER.md, the chat history, `skills/`
until the owner says so, the makers' guides (`docs/benchmarks/makers`, 5dy),
reference pictures of the judges, evidence that a ledger rule or a test
names.

Your message names your half. You LIST; on your branch you may delete what
your list holds, but nothing reaches main before the lead has read the list.

- Half A, files: `claude/w-clean-lab` 4413a3a9 and `claude/w-clean-docs`
  fee5435a were prepared on 26 December. Bring them over the present code
  (never `w-clear-out`). Check every path again: does a program, a test, a
  build or a kept paper read it? Then the files that came since: old
  reports, runs, trials, screens, briefs of finished work, guides of old
  accounts, one-off scripts, patches, empty folders.
- Half B, code: every file no program, test or command reaches; every export
  nobody imports; functions, settings, messages, styles, routes, ledger-map
  rows and package scripts nobody uses; dependencies nobody imports. Known
  candidates: `docs/briefs/next-lead/3-left.md`, "Task 5". Use what is in
  the repository or a command run without installing it into the project.
  Read each find before it goes on the list: a thing started by name (a
  route, a command, a worker job, a dynamic import) is used.

Both: the list is one file a line, `path | why it is useless | what was
searched | size`, grouped by folder. Fingerprints are taken before deleting.
A test refuses each thing by folder, word and fingerprint, and one check
fails when something unused comes back. Counts and size before and after.
After deleting, on your branch: typecheck, web build, `npm run check:a`,
the tests that read lists or the tree (`2-proof.md` section 3): all green.
