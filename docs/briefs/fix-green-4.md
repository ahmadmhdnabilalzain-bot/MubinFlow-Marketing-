ROLE: WORKER

# FIX-GREEN-4 (part A or B): tools tests red after the night merges

Read `docs/briefs/attachments/lean-rules.md` first. The full tools
suite (`node --test tools/*.test.mjs`) has failures in the files of
your part, all from units merged tonight. For each: find the cause and
fix it in code or data. Never weaken a test; if a test is wrong, stop
and report why. Run each file alone before and after.

Part A:
- tools/gen-loop-flow-live.test.mjs "chat under the hold: live reply,
  Sonnet, segments, no review"
- tools/gen-loop-scan.test.mjs "every call site of the repository is
  in a list" (new live scripts: classify each by what it is)
- tools/pre-make.test.mjs "planted: only tests open the gate in code
  (4tr)" (live scripts web-assemble-live, seat-sees-website-live and
  any newer ones)
- tools/order-context.test.mjs 4px
- tools/no-person-waits.test.mjs 4qp
- tools/no-email-marketing.test.mjs "the campaign sender is wired to
  no order kind or runner step"
- `npm run spend`: 14 usage lines in lab/reach/social-video have no
  spend line. Run `node tools/spend.mjs backfill` as the tool means it
  and check the result.

Part B:
- tools/pack-services.test.mjs 4on (both tests; "no entry:
  web-blocks"; the web-blocks pack must have its entry)
- tools/period-model.test.mjs 4nr
- tools/site-rounds.test.mjs 4iv/4iw "each lab/cap-* has a reference
  pair"
- tools/smoothstep-edges.test.mjs "no shader in packages/*/src has
  reversed literal edges" (fix the shader, not the test)
- tools/video-paths.test.mjs 4ot "every place that cuts frames is
  listed"
- tools/web-blocks.test.mjs "every web-b folder and listed package has
  valid descriptors"
- ui-bans (`npm run ui-bans`): 662 new findings, all under lab/
  (lab/cap-map 614, lab/w-site-blocks 48). Lead ruling: lab/ holds
  rival studies and proof pages, not client output, so these folders
  are scanned as lab-study, the way the tool already treats study
  folders. Client output paths stay scanned and the baseline still
  may only shrink. If the tool has no lab-study class, add one with a
  test that a client path is still scanned.

Out of scope: tools/flow-map*, gen-studio, knowledge-pool and
ledger-map tests (FIX-GREEN-2), rules-*.test.mjs (FIX-GREEN-3 and the
W-DEBT workers), LEDGER.md, HANDOVER.md, org/rival-gaps.

Checks: each file of your part passes alone and in the full suite;
`node tools/check-lines.mjs`; `node tools/pool.mjs ingest-check`.
Branch: claude/fix-green-4a or claude/fix-green-4b, from
origin/claude/magical-wright-yhgtbn; merge it again before you push.
Push there only; no pull request; no sub-sessions. Time limit 90
minutes. Report to session_01MHFn2qZfGw49HcEZ9PSRiG with
send_message: each item with its test output.
