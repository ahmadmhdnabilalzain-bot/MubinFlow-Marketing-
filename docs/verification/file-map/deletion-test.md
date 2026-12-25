# Deletion test: not yet passed

Everything on the unused list was deleted in a scratch copy and the
checks run there and on an untouched copy.

- Same result on both: names, defined, org, ext, seo, lines, arabic,
  visual, gate, gaps, guides, noes, gen:check, spend, cache:static,
  core, pool.
- weak: stale entries of deleted tests; passes after --shrink.
- typecheck: packages/proof-gpu and proof-scroll lose all sources,
  so they go as whole packages or not at all.
- packs, validate, package suites ran before the last two tool
  changes: same result on both then.
- Tool tests: 103 fail only on the deleted copy, in these files
  (measured before the last tool fixes and the old-pool group; not
  run again since).
  Each batch of deletions needs the rows or tests that name it to go
  too, or the file stays. Do not delete from the list without that.

- tools/rules-register.test.mjs: 9
- tools/brief-arabic.test.mjs: 5
- tools/horizonx-catalogue.test.mjs: 4
- tools/owner-sign.test.mjs: 4
- tools/pool-page.test.mjs: 4
- tools/skill-matrix.test.mjs: 4
- tools/brand-rivals.test.mjs: 3
- tools/judging-service.test.mjs: 3
- tools/lead-scripts.test.mjs: 3
- tools/option-keep.test.mjs: 3
- tools/debt-w1.test.mjs: 2
- tools/horizonx-matrix.test.mjs: 2
- tools/landed-copywriter.test.mjs: 2
- tools/landed-g1.test.mjs: 2
- tools/order-steps-replay.test.mjs: 2
- tools/pool-exam-fix.test.mjs: 2
- tools/reference-consumers.test.mjs: 2
- tools/rules-4ve.test.mjs: 2
- tools/social-rivals.test.mjs: 2
- tools/video-paths.test.mjs: 2
- tools/lib/web-browser-testkit.mjs: 2
- tools/arabic-bypass.test.mjs: 1
- tools/arabic-dict.test.mjs: 1
- tools/arabic-site-samples.test.mjs: 1
- tools/arabic-site-words.test.mjs: 1
- tools/broker-screens.test.mjs: 1
- tools/check-large-files.test.mjs: 1
- tools/device-profiles.test.mjs: 1
- tools/door-ab-scope.test.mjs: 1
- tools/entry-point-form.test.mjs: 1
- tools/five-services.test.mjs: 1
- tools/gen-loop-session-live.test.mjs: 1
- tools/horizonx-catalogue-b.test.mjs: 1
- tools/horizonx-study-d2.test.mjs: 1
- tools/horizonx-study-d3.test.mjs: 1
- tools/judged-runs.test.mjs: 1
- tools/judging-scope.test.mjs: 1
- tools/ledger-map.test.mjs: 1
- tools/line-audit-generated.test.mjs: 1
- tools/master-plan-map.test.mjs: 1
- tools/media-proofs.test.mjs: 1
- tools/owner-noes-doors.test.mjs: 1
- tools/pack-mentions.test.mjs: 1
- tools/people-bar.test.mjs: 1
- tools/references.test.mjs: 1
- tools/review-ci-suites.test.mjs: 1
- tools/rules-u01.test.mjs: 1
- tools/rules-u03.test.mjs: 1
- tools/rules-u03b.test.mjs: 1
- tools/rules-u03c.test.mjs: 1
- tools/rules-u10.test.mjs: 1
- tools/rules-u11.test.mjs: 1
- tools/seo-rivals.test.mjs: 1
- tools/social-order-next.test.mjs: 1
- tools/store-replay.test.mjs: 1
- tools/talk-act-null.test.mjs: 1
- tools/ui-bans-fixtures.test.mjs: 1
- tools/ui-bans-vendored-three.test.mjs: 1
- tools/w-door-batch.test.mjs: 1
- tools/weak-tests.test.mjs: 1
