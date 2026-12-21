ROLE: WORKER

# FIX-MERGE-FILM: green the merged film and logo-kit tests

The integration branch merged parity-film-long, parity-film-b,
parity-logo-kit-wire, w-card-fix and others. Each passed alone; after
the merge these fail (run in this order to see them):

- tools/social-genfilm-finish.test.mjs (real cases, grade distance,
  loudness, music bed) and tools/social-genfilm-record.test.mjs
  (cases ran; record beside each shot; no prompt in records). The
  record cases find no `p1.record.json`. Likely cause: parity-film-long
  made makeGenFilm need a spend cap (`d.budget`) and film-b's case
  ports have none, so the film is refused before records are written.
  Confirm before fixing; also check the merged run() in
  tools/lib/social-genfilm.mjs keeps both features (long record and
  spend refusal; retakes, finish and records).
- tools/logo-kit.test.mjs tests 34, 35, 36, 38 (cards in both
  languages, full kit with signage, stamp refused until cleared, dark
  ground). Find out whether it is a timeout under load or a real
  break, and fix the cause. Do not raise a timeout unless a run on an
  idle machine proves the work itself is slower and right.
- tools/reframe.test.mjs and tools/captions-wiring.test.mjs need
  OpenCV and the captions Python packages: find the pinned
  requirements file(s), make the deploy install them (the deploy
  runbook docs/plan/deploy-runbook.md and any Dockerfile or
  render.yaml build step), and make the tests say clearly which
  package is missing rather than failing on undefined.

Rules: do not weaken or delete an assertion to pass; fix code or test
fixtures. No paid calls, no real orders. Lines at most 80 characters.

Done when: all of these pass together:
`node --test tools/social-genfilm*.test.mjs tools/social-film*.test.mjs
tools/logo-kit.test.mjs tools/reframe.test.mjs
tools/captions-wiring.test.mjs tools/ledger-scope.test.mjs`
plus `node tools/check-lines.mjs`.

Branch `claude/fix-merge-film`; push there only; no pull request.
Time limit 45 minutes. Report: cause of each failure, the fix, the
test output.
