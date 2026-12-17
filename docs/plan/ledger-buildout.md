# Ledger build-out: turning every debt rule into a check

Source: `org/ledger-debt.json` (174 ids, frozen by
`tools/ledger-map.test.mjs`, LEDGER 4mx). Each unit below owns a
file set that no other unit touches. Each adds one new test file
`tools/rules-uNN.test.mjs` for ids with no test yet, and moves its
ids from the debt list to "enforced" in `org/ledger-map/` in the
same commit (the debt list shrinks; the frozen count in the test is
lowered to match). A rule is enforced only when a test fails if it
is broken (LEDGER 4kg: also a live scenario run, filed in `lab/`).

Total estimate: 222.5 hours of worker time over 12 units.
Units U01 to U11 are due 2026-12-20; U12 is due 2026-12-18.

Estimates: text only 1.5 h, partial 1 h, missing or conflict 2 h
per id. Rules of conduct for the lead (reporting style, spelling,
branch clean-up) are held by a commit hook, a lint of pushed text or
a tool wrapper, as each plan says.

| Unit | Ids | Hours | Files | Due |
|---|---|---|---|---|
| U01 | 24 | 26 | 30 | 12-20 |
| U02 | 3 | 4 | 4 | 12-20 |
| U03 | 27 | 29 | 50 | 12-20 |
| U04 | 8 | 10 | 8 | 12-20 |
| U05 | 14 | 20 | 7 | 12-20 |
| U06 | 13 | 19 | 9 | 12-20 |
| U07 | 15 | 20 | 10 | 12-20 |
| U08 | 15 | 20.5 | 17 | 12-20 |
| U09 | 13 | 18.5 | 14 | 12-20 |
| U10 | 12 | 18.5 | 9 | 12-20 |
| U11 | 26 | 29 | 28 | 12-20 |
| U12 | 4 | 8 | 1 | 12-18 |

## U01

Estimate: 26 h. Ids: 24. Grades: T text only,
P partial, M missing, C conflict.

1a(T), 1b(P), 3f(P), 3j(P), 3m(P), 4e(P), 4ah(P), 4aw(P), 4bx(P), 4gh(T),
4gi(P), 4gj(P), 4gk(P), 4gl(P), 4gm(P), 4hf(C), 4je(P), 4ke(P), 4ky(P),
4ld(P), 4lj(P), 4lk(P), 4ll(P), 4lp(P)

Files this unit owns (and no other unit touches):

`tools/rules-u01.test.mjs`, `org/org.json`, `org/lifecycle/onboarding.json`,
  `tools/check-org.mjs`, `tools/lifecycle.test.mjs`,
  `tools/validate-pack.mjs`, `org/packs.json`, `tools/check-org.test.mjs`,
  `packages/engine/tests/marketing/major.test.ts`,
  `packages/engine/tests/marketing/kpi-tree.test.ts`,
  `packages/contract/tests/marketing-envelope.test.ts`,
  `tools/build-agents.test.mjs`, `tools/gen-studio.test.mjs`, `package.json`,
  `packages/intake-reader/tests/read.test.ts`,
  `packages/marketing/tests/marketing/services/intake-licence.test.ts`,
  `packages/ig-study/tests/study-limit.test.ts`,
  `tools/landed-quality-reviewer.test.mjs`, `org/services.json`,
  `apps/web/tests/connect.test.ts`, `org/lifecycle/production.json`,
  `packages/engine/src/marketing/points.ts`,
  `packages/runner/tests/runner.test.ts`, `tools/website-flow.test.mjs`,
  `org/step-record.json`,
  `packages/contract/tests/marketing-art-website-concept.test.ts`,
  `packages/marketing/tests/marketing/services/lesson-concept.test.ts`,
  `tools/concept-breadth.test.mjs`, `tools/concept-bench.test.mjs`,
  `tools/website-guide-roles.test.mjs`
The check for each id is in the companion file, under U01.

## U02

Estimate: 4 h. Ids: 3. Grades: T text only,
P partial, M missing, C conflict.

3c(T), 3g(P), 3k(T)

Files this unit owns (and no other unit touches):

`tools/rules-u02.test.mjs`, `tools/lib/sources.mjs`,
  `tools/lib/citations.mjs`, `tools/validate-pack.test.mjs`
The check for each id is in the companion file, under U02.

## U03

Estimate: 29 h. Ids: 27. Grades: T text only,
P partial, M missing, C conflict.

3n(T), 4c(P), 4i(P), 4ar(P), 4d(P), 4l(P), 4n(P), 4q(P), 4s(P), 4t(T),
4v(P), 4x(P), 4ae(P), 4bv(P), 4af(T), 4ag(T), 4aj(P), 4by(P), 4cc(P),
4ef-c(P), 4en(P), 4eo(P), 4et(P), 4ev(P), 4gt(P), 4gw(P), 4gx(P)

Files this unit owns (and no other unit touches):

`tools/rules-u03.test.mjs`,
  `packages/contract/src/marketing-product-ids.ts`,
  `packages/engine/tests/marketing/scope.test.ts`,
  `packages/contract/tests/marketing-product-media.test.ts`,
  `packages/connect-linkedin/tests/publish.test.ts`,
  `packages/engine/src/marketing/right-size.ts`,
  `packages/engine/tests/marketing/right-size.test.ts`,
  `packages/contract/src/marketing-product-media.ts`,
  `packages/media-gen/tests/settings.test.ts`,
  `packages/reader-panel/tests/blind.test.ts`, `tools/media-proofs.test.mjs`,
  `packages/contract/tests/marketing-product-billing.test.ts`,
  `packages/engine/tests/marketing/round2.test.ts`,
  `packages/engine/tests/marketing/proof-outward.test.ts`,
  `packages/contract/src/marketing-product-connection.ts`,
  `packages/connect-meta/tests/ads-hard.test.ts`,
  `packages/connect-google/tests/gads-build.test.ts`,
  `packages/connect-linkedin/tests/ads-read.test.ts`,
  `packages/connect-tiktok/tests/ads-read.test.ts`,
  `packages/contract/tests/marketing-tools.test.ts`,
  `packages/contract/tests/marketing-art-competitor-watch.test.ts`,
  `org/lifecycle/strategy.json`,
  `packages/contract/tests/marketing-taste-score-sheet.test.ts`,
  `tools/lib/evals.mjs`, `packages/eval-run/package.json`,
  `packages/contract/tests/marketing-product-kept.test.ts`,
  `packages/media-gen/tests/retain.test.ts`,
  `packages/contract/tests/marketing-product-ids.test.ts`,
  `packages/contract/src/marketing-art-review-decision-release.ts`,
  `packages/contract/tests/marketing-art-review-decision.test.ts`,
  `tools/lib/practical-tests.mjs`, `tools/practical-tests.test.mjs`,
  `packages/studio/tests/core/settle.test.ts`,
  `packages/studio/tests/families/finish/optics.test.ts`,
  `packages/studio/tests/families/finish/grade.test.ts`,
  `packages/edit/tests/blender.test.ts`,
  `packages/edit-remote/tests/remote.test.ts`,
  `packages/media-studio/tests/shot-runpod.test.ts`,
  `packages/runner/tests/packs.test.ts`, `org/external-skills.json`,
  `tools/check-external-skills.mjs`,
  `packages/marketing/tests/marketing/audit-tamper.test.ts`,
  `tools/skill-matrix.test.mjs`, `packages/web-read/tests/read.test.ts`,
  `org/external-deny.json`, `packages/web-capture/tests/capture.test.ts`,
  `tools/check-external-skills.test.mjs`,
  `tools/landed-blender-mastery.test.mjs`, `tools/landed-f3.test.mjs`,
  `tools/landed-f1.test.mjs`
The check for each id is in the companion file, under U03.

## U04

Estimate: 10 h. Ids: 8. Grades: T text only,
P partial, M missing, C conflict.

4aq(T), 4bb(P), 4bc(P), 4he(T), 4hl(P), 4bd(P), 4bj(T), 4bk(T)

Files this unit owns (and no other unit touches):

`tools/rules-u04.test.mjs`, `.github/workflows/check.yml`,
  `tools/rivals.test.mjs`, `tools/lib/rivals.mjs`,
  `packages/field-library/tests/library.test.ts`, `org/category-rivals.json`,
  `packages/media-gen/tests/higgsfield.test.ts`,
  `packages/marketing/tests/marketing/services/mk-first-shot.test.ts`
The check for each id is in the companion file, under U04.

## U05

Estimate: 20 h. Ids: 14. Grades: T text only,
P partial, M missing, C conflict.

4bu(P), 4bw(T), 4cg(T), 4ci(P), 4cm(T), 4cn(T), 4co(T), 4cp(T), 4cq(T),
4cr(T), 4cs(T), 4ct(T), 4cv(T), 4cy(T)

Files this unit owns (and no other unit touches):

`packages/public-provider/tests/provider.test.ts`,
  `packages/public-provider/src/endpoints.ts`, `tools/rules-u05.test.mjs`,
  `packages/marketing/tests/marketing/services/lesson-loop.test.ts`,
  `packages/package-plan/tests/plan.test.ts`,
  `packages/social-chain/tests/make.test.ts`,
  `packages/contract/src/marketing-product-signup.ts`
The check for each id is in the companion file, under U05.

## U06

Estimate: 19 h. Ids: 13. Grades: T text only,
P partial, M missing, C conflict.

4cz(T), 4dd(T), 4dg(T), 4di(T), 4dm(T), 4dp(T), 4dq(T), 4dr(P), 4ed(T),
4ee(T), 4eg(T), 4eh(T), 4ei(T)

Files this unit owns (and no other unit touches):

`tools/rules-u06.test.mjs`, `tools/landed-g1.test.mjs`,
  `tools/landed-copywriter.test.mjs`,
  `tools/landed-creative-director.test.mjs`,
  `packages/marketing/tests/marketing/services/mt1-meeting.test.ts`,
  `packages/marketing/tests/marketing/services/p19-consult.test.ts`,
  `packages/marketing/tests/marketing/services/rounds-meter.test.ts`,
  `skills/business-kit-designer/library`,
  `packages/package-plan/tests/live.test.ts`
The check for each id is in the companion file, under U06.

## U07

Estimate: 20 h. Ids: 15. Grades: T text only,
P partial, M missing, C conflict.

4ej(P), 4ek(T), 4el(P), 4iq(P), 4em(T), 4eu(T), 4ex(T), 4ez(P), 4gd(P),
4fc(T), 4fd(T), 4fe(T), 4fg(T), 4fh(T), 4fi(T)

Files this unit owns (and no other unit touches):

`packages/vector-kit/tests/wordmark.test.ts`, `tools/rules-u07.test.mjs`,
  `tools/site-bar-check.test.mjs`, `packages/site-check/src/bar/index.mjs`,
  `tools/site-bar-check-page.test.mjs`,
  `packages/media-gen/tests/first-shot.test.ts`,
  `packages/social-chain/tests/chain.test.ts`,
  `packages/social-chain/tests/stops.test.ts`,
  `packages/e2e-agency/tests/agency.test.ts`, `tools/landed-fix-0.test.mjs`
The check for each id is in the companion file, under U07.

## U08

Estimate: 20.5 h. Ids: 15. Grades: T text only,
P partial, M missing, C conflict.

4fk(T), 4fl(T), 4fn(T), 4fo(T), 4fq(P), 4fr(T), 4fs(P), 4ft(P), 4fv(T),
4fx(P), 4hg(P), 4fy(T), 4fz(P), 4ga(M), 4gc(M)

Files this unit owns (and no other unit touches):

`tools/rules-u08.test.mjs`, `tools/landed-g4.test.mjs`,
  `tools/landed-h5.test.mjs`, `tools/landed-blender-b3.test.mjs`,
  `apps/web/src/app/client`, `apps/web/src/app/operator`,
  `apps/web/src/app/sign-up`, `apps/web/tests/sign-in-code.test.ts`,
  `apps/web/tests/auth.test.ts`,
  `packages/engine/tests/marketing/silence.test.ts`,
  `packages/marketing/tests/marketing/services/release-silence.test.ts`,
  `packages/spec-cost/tests/spec-cost.test.ts`,
  `packages/engine/tests/marketing/cost-parts.test.ts`, `org/runtime.json`,
  `tools/lib/completeness.mjs`,
  `skills/quality-reviewer/scripts/creator-price.test.mjs`,
  `skills/quality-reviewer/scripts/creator-price.mjs`
The check for each id is in the companion file, under U08.

## U09

Estimate: 18.5 h. Ids: 13. Grades: T text only,
P partial, M missing, C conflict.

4gb(M), 4ge(T), 4gn(T), 4go(M), 4gq(P), 4gr(C), 4gs(P), 4hb(P), 4hn(P),
4hr(P), 4ht(T), 4hw(T), 4hu(T)

Files this unit owns (and no other unit touches):

`tools/rules-u09.test.mjs`, `tools/landed-t1.test.mjs`,
  `tools/landed-scheduling-bundles.test.mjs`,
  `packages/piece-post/tests/post.test.ts`, `tools/landed-web-w4.test.mjs`,
  `tools/landed-web-w5.test.mjs`,
  `skills/ppc-specialist/scripts/platform-flag.mjs`,
  `skills/ppc-specialist/scripts/check-meta-build.test.mjs`,
  `org/release-policy/never.json`,
  `packages/engine/src/marketing/flags-routes.ts`,
  `packages/contract/src/marketing-art-service-plan.ts`,
  `packages/engine/src/marketing/spend-watch.ts`,
  `packages/connect-meta/src/dm-ops.ts`, `tools/lib/build-role.mjs`
The check for each id is in the companion file, under U09.

## U10

Estimate: 18.5 h. Ids: 12. Grades: T text only,
P partial, M missing, C conflict.

4hv(T), 4ic(T), 4ja(P), 4jd(P), 4jn(P), 4kg(T), 4kl(P), 4ku(M), 4kv(M),
4kx(M), 4kz(M), 4la(M)

Files this unit owns (and no other unit touches):

`tools/rules-u10.test.mjs`, `org/role-notes.json`,
  `engines/gpu-studio/test_handler.py`,
  `engines/gpu-studio/test_studio_jobs.py`, `tools/site-rounds.test.mjs:
  manual rule to heading`, `site-v2/tests/site.test.mjs`, `test: 4kl: copy has
  no AI, in either language`, `test: 4kl: footer links lead to built pages`,
  `test: 4kl: after the build, every internal link has a built file`
The check for each id is in the companion file, under U10.

## U11

Estimate: 29 h. Ids: 26. Grades: T text only,
P partial, M missing, C conflict.

4lb(P), 4lc(P), 4le(P), 4lf(P), 4ly(P), 4md(P), 4lh(T), 4li(T), 4lm(P),
4ln(P), 4lv(P), 4lx(P), 4lo(P), 4lq(P), 4ls(P), 4lz(P), 4lz-a(P), 4lr(T),
4lu(P), 4lw(T), 4ma(T), 4mb(P), 4mf(T), 4mh(P), 4mi(P), 4mm(P)

Files this unit owns (and no other unit touches):

`tools/lessons-export.mjs`, `tools/lessons-export.test.mjs`,
  `packages/contract/src/marketing-lesson.ts`, `tools/ledger-map.test.mjs`,
  `tools/flow-gates.test.mjs`, `tools/lifecycle-order.test.mjs`,
  `tools/runtime-models.test.mjs`, `tools/usage.test.mjs`,
  `tools/rules-u11.test.mjs`, `tools/visual-flow-intake.test.mjs`,
  `tools/order-wiring.test.mjs`, `tools/council-flow.test.mjs`,
  `tools/flow-map.test.mjs`, `tools/flow-rows.test.mjs`,
  `packages/marketing/tests/marketing/job-launch.test.ts`,
  `packages/site-deploy/tests/connect.test.ts`,
  `packages/site-deploy/tests/godaddy.test.ts`,
  `packages/site-deploy/tests/live.test.ts`, `tools/host-deploy.test.mjs`,
  `packages/runner/tests/intake-agents.test.ts`,
  `packages/marketing/tests/marketing/services/intake-chat.test.ts`,
  `tools/brand-source.test.mjs`,
  `packages/engine/tests/marketing/gates-brand-source.test.ts`,
  `tools/domain-connect.test.mjs`,
  `packages/domain-connect/tests/site-rule.test.ts`,
  `tools/floor-added.test.mjs`,
  `packages/contract/tests/marketing-floor.test.ts`,
  `packages/runner/tests/floor-seats.test.ts`
The check for each id is in the companion file, under U11.

## U12 (built by other units now; the lead verifies)

Estimate: 8 h. Ids: 4. Grades: T text only,
P partial, M missing, C conflict.

4mt(M), 4mu(M), 4mv(M), 4mw(M)

Files this unit owns (and no other unit touches):

`tools/rules-u12.test.mjs`
The check for each id is in the companion file, under U12.
