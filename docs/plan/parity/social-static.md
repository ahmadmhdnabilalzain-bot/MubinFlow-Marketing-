# Parity audit: social-static (posts, carousels, stories, posters)

Audited 21 December 2026 by a worker (LEDGER 4vy). Slice: the 11
techniques `docs/plan/cap-map/social-static.md` marks MISSING (T10 to
T20). The map is five days stale: the build wave of 21 December wired the
social order to the social-templates families (`docs/verification/
cap-soc-static.txt`). Every verdict below was found in code and tests
today, not copied from the map. Nothing paid ran, no real order (4wg).

## Verdict counts

| Verdict | Count | Ids |
| --- | --- | --- |
| BUILT | 10 | T10 T11 T12 T13 T14 T16 T17 T18 T19 T20 |
| BUILT-UNREACHED | 0 | |
| MISSING | 0 | |
| BARRED | 1 | T15 (final frame; code built, rule 4ts) |
| DEFERRED | 0 | |

No build unit is left for this slice. One watch item: T15 stays open until
the judging hold lifts. A second list, "Suspected, not evidenced", names
techniques that agency feeds are known for and the map never recorded.
They have no rival page behind them yet, so they carry no gap row.

## The table

Evidence for each id is in the block of that id below the table.

| Id | Technique | Verdict | Evidence | Unit |
| --- | --- | --- | --- | --- |
| T10 | Picture looks (halftone, riso, grain) | BUILT | E-T10 | none |
| T11 | Headline runs: face, marker, glow | BUILT | E-T11 | none |
| T12 | Photo-card keepsake frame | BUILT | E-T12 | none |
| T13 | Listing strip: pill, icons, footer | BUILT | E-T13 | none |
| T14 | Meme and trend caption formats | BUILT | E-T14 | none |
| T15 | People in the picture, one character | BARRED | E-T15 | none |
| T16 | Drawn overlay layers on a photo | BUILT | E-T16 | none |
| T17 | Animated post loop (GIF, MP4) | BUILT | E-T17 | none |
| T18 | Platform-native size set | BUILT | E-T18 | none |
| T19 | Variant matrix | BUILT | E-T19 | none |
| T20 | Performance to traits to briefs | BUILT | E-T20 | none |

## The one order path every BUILT row shares

`tools/lib/social-order-wiring.mjs` builds the seams in
`tools/lib/social-order-seams.mjs`. The writer gives a post an optional
`design` (`packages/runner/src/social-agents.ts`, options taught by
`skills/social-design/SKILL.md`, ingested through `tools/pool.mjs`).
`makeSet`, `senior`, `repair` and `revise` in the seams call
`designReasons` and `finishPost` (`tools/lib/social-order-design.mjs`)
and then `makeDesign` (`tools/lib/social-design.mjs`). The spec is
checked in words first (`social-design-spec.mjs`), the owner terms gate
runs on every drawn word, and a trial layout on a stand-in picture runs
before any picture is paid for. A design that fails twice leaves a plain
picture and says why (`piece.design.skipped`). The live proof of all rows
is `docs/verification/cap-soc-static.txt` (orders a, b and c, studio
proof flag for held families, per-ad rows a labelled fixture).

Test that covers the whole path: `node --test
tools/social-design.test.mjs` (18 tests with the people tests, all
passing in this audit).

## Evidence blocks

### E-T10 Picture looks: BUILT
- Code: `packages/worker-service/src/social-look.ts` (`applyLook`,
  `lookOnPng`), `packages/image-effects` (80+ looks).
- Order: `lookOn` in `social-design.mjs`, before the layout; a stand-in
  picture takes no look and says so.
- Tests: `packages/worker-service/tests/social-picture-pipe.test.ts`,
  `tools/social-design.test.mjs`.
- Proof: cap-soc-static order c, p1, halftone-generator. Row
  `social-static.ogilvy.cap-t10` is closed with that proof.

### E-T11 Headline runs: BUILT
- Code: `packages/social-templates/src/runs.ts`, `runs-css.ts`: `*italic*`,
  `**heavy**`, `==marker==`, `~glow~`, English and Arabic digits.
- Order: `copy.<lang>.headline` of a design; the family draws the runs.
- Test: `packages/social-templates/tests/runs.test.ts` (parser, markup,
  HTML escaping, Arabic, width factor).
- Proof: cap-soc-static order a, four headlines. Row `...feedbird.cap-t11`
  closed.

### E-T12 Photo-card keepsake: BUILT, held
- Code: `packages/social-templates/src/families/keepsake.ts`.
- Test: `packages/social-templates/tests/keepsake-listing.test.ts`.
- Proof: order a, p1, English and Arabic. Row `...feedbird.cap-t12` closed.
- Note: the family is in `HELD` with reason NEW (LEDGER 4nt), like all 17
  families (4tr): a client cannot pick it until a social-floor judging
  passes. That is a judging gate, not a build gap.

### E-T13 Listing strip: BUILT, held
- Code: `families/listing.ts`, `cells.ts` (pill, icon row, contact footer).
- Test: `keepsake-listing.test.ts`. Proof: order b, p1 and p2. Row
  `...feedbird.cap-t13` closed. Same NEW hold as T12.

### E-T14 Trend caption formats: BUILT
- Code: `packages/social-templates/src/trend.ts` (caption-over-picture and a
  two-by-two reaction grid; refuses a real person's name).
- Test: `packages/social-templates/tests/trend.test.ts`.
- Proof: order a, p4, English and Arabic. Row `...wearesocial.cap-t14`
  closed.

### E-T15 People, one character per set: BARRED (final frame)
- Code is built: `tools/lib/social-people.mjs` (`characterOf`,
  `makePeopleSet`, `falDoor`), `peopleFrames` in `social-order-design.mjs`,
  `packages/worker-service/src/social-look.ts` ports. One invented
  character across a set: first frame text to image, later frames edited
  from it.
- Tests: `tools/social-people-gate.test.mjs`,
  `tools/social-people-loop.test.mjs`, `social-picture-pipe.test.ts`
  (18 tools tests pass).
- Why not BUILT: LEDGER 4ts (judging hold, creative director review
  included) stops the generation loop at the draft, so every people frame
  is a labelled stand-in. The earlier refusal was a missing guideline-file
  list in the plan; that was fixed (`tools/lib/plan-guidelines.mjs`) and a
  draft frame went out on fal at USD 0.0395 on 21 December.
- Action: none for a worker. When 4ts lifts, run `NODE_USE_ENV_PROXY=1
  node --import tsx tools/social-people-live.mjs` and one people post
  through the order. Row `social-static.99dollarsocial.cap-t15` stays
  open, blocked by 4ts and not by the code.

### E-T16 Overlay layers: BUILT
- Code: `social-templates/src/overlay.ts`, `overlay-set.ts` (scribble,
  circle, arrow, burst, sparkle, tape drawn as SVG by us; anchors; a layer
  never covers the headline box; Arabic mirrors).
- Test: `social-templates/tests/overlay.test.ts`.
- Proof: order c, p2, circle and scribble, asked and used anchors
  recorded. Row `...ogilvy.cap-t16` closed.

### E-T17 Animated post loop: BUILT
- Code: `packages/motion-html/src/templates/post-loop.ts`, `gif.ts`
  (`makeGif`, `makeLoopMp4`, 15 MB cap `LOOP_CAP_BYTES`).
- Order: `loopOf` in `social-design.mjs` renders the loop from the
  finished post (`d.loop`), MP4 and GIF.
- Test: `packages/motion-html/tests/post-loop.test.ts`.
- Proof: order a, p2, both files under the cap. Row `...wearesocial.cap-t17`
  closed.

### E-T18 Platform-native sizes: BUILT
- Code: `social-templates/src/reflow.ts`, `reflow-css.ts` (1.91:1, 2:3,
  16:9, 4:3 beside 1:1 and 4:5; `SIZES` in `social-design-spec.mjs`).
- Order: `sizesOf` in `social-design.mjs`, English and Arabic.
- Test: `social-templates/tests/reflow.test.ts`.
- Proof: order a, p5, 1.91:1 in both languages. Row `...99dollarsocial.
  cap-t18` closed. Only 1.91:1 was proved through an order; the other
  shapes are proved in the unit test. Cheap extra proof: one order asking
  `sizes: ["2:3","16:9","4:3"]` (free with stand-in pictures).

### E-T19 Variant matrix: BUILT
- Code: `packages/social-chain/src/variants.ts` (`variantsOf`, cap 24,
  stable ids, trait labels `labelRows`); order cap `VARIANT_MAX` 12.
- Test: `packages/social-chain/tests/variants.test.ts`.
- Proof: order a, p3, eight variants each labelled hook, cta, picture,
  family. Row `...superside.cap-t19` closed.

### E-T20 Performance to winning traits to next briefs: BUILT
- Code: `packages/ad-report/src/creative-rows.ts`, `winners.ts`
  (`rankAds`, `traitLift`, `briefSeeds`, minimum-impressions guard, nulls
  kept null); `tools/lib/social-winners.mjs` adds it to the order.
- Order: the seams read per-ad rows before the writer, give three trait
  seeds, and the post names the seed it followed.
- Test: `packages/ad-report/tests/winners.test.ts`.
- Proof: order a, fixture rows labelled synthetic, no live ad account
  (4uo). Row `...superside.cap-t20` closed.
- Limit: real per-ad rows only exist once a client's Meta account is
  connected; the performance door is recorded (4uo), not live.

## Suspected, not evidenced (no gap row until a rival page shows them)

These are common in agency feeds but no rival page in the studied set
showed them, so they are leads for the next rival read, not gaps.

| Lead | What to look for | Where we stand |
| --- | --- | --- |
| Review card with stars | FB, 99, MB feeds | `statement` quote; no stars |
| Before and after split | FB, LY feeds | no split layout |
| Chart or timeline infographic post | JF, SS case pages | `ledger` stat only |
| Seamless panorama across carousel slides | FB, OG feeds | none |
| Product cut-out on colour block | FB, 99 tiles | no cut-out step |
| Announcement or countdown flyer | LY, MB feeds | `billboard` only |

Next step for the lead: one rival read (`tools/web.mjs read`) of the
feedbird and 99dollarsocial portfolio pages for these six, then rows.

## Hand-off

Every T10 to T20 row is closed or held by a rule. No MISSING or
BUILT-UNREACHED technique is left in this slice, so there is no new gap row
to add for social-static and no unit to build.
