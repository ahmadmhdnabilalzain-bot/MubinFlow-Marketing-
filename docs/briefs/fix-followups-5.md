ROLE: WORKER

# FIX-FOLLOWUPS-5: test hygiene and the full check

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
For each item, write a test that fails before the fix, then make it
pass. File the output of each item in
docs/verification/fix-followups-5.txt.

1. Spend ledger. A full `npx vitest run` in packages/runner appends
   mocked calls to the repo's real spend/<today>.jsonl. Known writers
   are the tests INT-floor-seat floor-check and C-0001-J001
   access-checklist; find any others. Every test must write spend to a
   temporary folder through MF_SPEND_ROOT, the way
   tests/council-metering-timing.test.ts does. Proof: after a full
   suite, `git status --short spend` prints nothing.
2. Runner timing. tests/council-metering-timing.test.ts passes on its
   own in 16 s, but fails in the full runner suite. Find the cause:
   is it load, a shared state, or the pool cache? Fix that cause. Do
   not raise the timeout.
3. The full check. `npm run check` sits for more than 10 minutes in
   tools/check-ui-bans.mjs with no output. Find out why (profile it).
   Make it finish in reasonable time and print progress, and make sure
   it still catches every ban it catches today. Then run the whole
   `npm run check` to the end and file its output, whether it passes
   or fails, with each failure named.
4. tools/knowledge-pool.test.mjs, test 'map is built from the
   sources, not from a copy of them', fails on
   skills/external/_bridge. Find whether the test or the map is wrong,
   and fix the one that is wrong.
5. ffprobe and ffmpeg paths. fix-followups-3b made video-tools call
   them by absolute path. Do the same in packages edit,
   delivery-profiles, studio, piece-make, finish and mockup-studio,
   with one shared resolver where one exists.

Scope: the files these items name, plus their tests and fixtures. Not
in scope: LEDGER.md, HANDOVER.md, org/rival-gaps, org/judging-hold.json,
skills/ content, and any studio rendered-suite media (another worker
owns tests/rendered.test.ts).

Rules: UAE only (4fq). British spelling. No claim of compliance. No
spend.

Merge origin/claude/magical-wright-yhgtbn first, and again before you
push. Branch `claude/fix-followups-5`; push there only. Open no pull
request and start no sub-sessions. Time limit: 120 minutes.

Report to session_01MHFn2qZfGw49HcEZ9PSRiG with send_message. For
each item give the test, the fix and the result, then the package
counts and the full check's output.
