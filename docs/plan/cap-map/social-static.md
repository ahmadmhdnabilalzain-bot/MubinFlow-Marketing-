# Capability map: social-static

Group: social posts, carousels, stories and static ad creative. Rivals:
the 14 in `org/rival-gaps/social-content.json` and `social-campaigns.json`.
Studied 20 December 2026 by a worker (LEDGER 4vy: capability first, no
judging). Method: `tools/web.mjs read` of each home page and a few inner
pages, and the showcase pictures the rivals publish on those pages
(feedbird, 99dollarsocial) opened and looked at. Nothing bought, no
sign-up, no bot check passed. No rival look or asset is used in our
product; only the technique is recorded.

## Counts

Techniques seen in the group: 26. We can make today: 15. Missing: 11
(T10 to T20); the 9 units below close all 11. Seen but another group's
work (video, creator, 3D): 6, listed at the end. Spend: USD 0 (see
"Proof notes").

## Rival keys

FB feedbird, MB mixbloom, LY lyfemarketing, 99 99dollarsocial,
SS superside, VM vaynermedia, WS wearesocial, JF jellyfish, MK monks,
WH whalar, VN viralnation, IG ignitesocialmedia, OG ogilvy, ED edelman.

Pages that showed no social-static technique to read: MK, ED, IG, VN
(home pages are text, report cards and one case tile). Marked "not seen".

## The table

| Id | Technique | Rivals | Ours |
| --- | --- | --- | --- |
| T01 | Branded single post, type-led family layouts | FB 99 LY MB | HAVE |
| T02 | Carousel: cover, inner, closing, swipe cue | FB 99 MB | HAVE |
| T03 | 9:16 story frames | 99 LY | HAVE |
| T04 | Bilingual EN and AR right-to-left layouts | (ours) | HAVE |
| T05 | AI photographic hero picture (food, product) | FB 99 OG JF | HAVE |
| T06 | Typographic concept poster over a picture | OG FB | HAVE |
| T07 | Figure or stat card | VN JF ED | HAVE |
| T08 | Quote or statement card | FB ED | HAVE |
| T09 | Brand kit enforced (colours, fonts, logo lockup) | SS FB JF | HAVE |
| T10 | Picture treatments (halftone, riso, grain, linocut) | OG WH | MISSING |
| T11 | Headline emphasis runs: mixed face, highlighter, glow | FB | MISSING |
| T12 | Photo-card on paper with caption (keepsake frame) | FB | MISSING |
| T13 | Listing strip: badge pill, icon row, contact footer | FB 99 | MISSING |
| T14 | Meme and trend-native caption formats | WS | MISSING |
| T15 | People in the picture, one AI character per set | FB 99 WH | MISSING |
| T16 | Illustrated overlay art on a photograph | OG | MISSING |
| T17 | Animated post loop (GIF, looping clip) | WS WH | MISSING |
| T18 | Platform-native size set from one design | 99 SS | MISSING |
| T19 | Variant matrix: hook x picture x CTA x layout | SS JF | MISSING |
| T20 | Performance data to winning traits to next briefs | SS JF | MISSING |
| T21 | Pre-launch creative preflight and ranking | JF SS | HAVE |
| T22 | Review board: awaiting, approved, revision, rounds | FB MB 99 | HAVE |
| T23 | Month calendar ahead, scheduled publishing | 99 LY MB FB | HAVE |
| T24 | Caption and hashtag sets inside platform limits | LY 99 | HAVE |
| T25 | Per-platform copy (stories, IG-only features) | LY 99 | HAVE |
| T26 | Market adaptation of one creative (EN and AR, UAE) | SS | HAVE |

Count check: HAVE 15 (T01-T09, T21-T26), MISSING 11 (T10-T20).

## Evidence, tools, our path and proof, one block each

Proof files live under `lab/cap-map/social-static/out/` (made by
`prove.mjs` and `effects.mjs` in the same folder, run 20 Dec 2026).

### T01 Branded single post (HAVE)
- Evidence: FB portfolio tiles `feat-*.webp` (read and looked at);
  99 hero tiles `images/clients/*.webp`; LY "copy and an image for every
  post".
- Likely tools: Canva or Figma templates, Photoshop (inferred from the
  look; no source seen).
- Ours: `packages/social-templates/src/families/*.ts`, `render.ts`,
  `set.ts` (`renderSet`); 16 families (all currently held, LEDGER 4tr;
  a studio proof passes `proof: true`).
- Proof: `out/1-post-en-poster/slide-1.png`, 1080x1080.

### T02 Carousel (HAVE)
- Evidence: FB `carousel-caffeine.webp`, 4:5, a cover with a headline
  over a pour; 99 pricing: "2-4 slide carousels"; MB: "carousels".
- Ours: `set.ts` kind `carousel`, 2 to 10 slides, cover, inner, closing.
- Proof: `out/3-carousel-en-statement/slide-1..3.png`, 1080x1350.

### T03 Story frames (HAVE)
- Evidence: 99 pricing: "custom-designed Instagram Stories"; LY: copy
  "for features specific to the app, like Instagram Stories".
- Ours: `set.ts` kind `story`, three 9:16 frames.
- Proof: `out/4-story-en-billboard/slide-1..3.png`, 1080x1920.

### T04 Bilingual right-to-left (HAVE; ours, no rival shows it)
- Ours: `types.ts` `Lang`, Arabic font key `kufi`, `page.ts` direction.
- Proof: `out/2-post-ar-hearth/slide-1.png`, 1080x1350.

### T05 AI hero picture (HAVE)
- Evidence: FB tiles (food pour, laundry rail, cocktails, product on
  stone); OG posters (stop-motion, overhead shots); 99 "AI only helps
  brainstorm" (they say not AI; the look is photographic).
- Likely tools: stock plus retouching, or image models (Nano Banana, Flux).
  Pencil (JF's platform) lists Nano Banana, Firefly, Gemini, Runway.
- Ours: `tools/lib/social-pictures.mjs` (Nano Banana 3 on fal through
  `packages/media-gen`, metered), `pictureOrStandIn`.
- Proof: the filed live run `docs/verification/u7-social-run.txt` (three
  pictures, USD 0.1186). Not re-run today: see "Proof notes".

### T06 Typographic concept poster (HAVE)
- Evidence: OG poster whose type mimics film directions ("Fade in",
  "Heartbreak") over a high-contrast photograph; FB "ALL THE BUZZ".
- Ours: `families/poster.ts` (capitals the width of the page, picture
  over type), `statement.ts`, `billboard.ts`.
- Proof: `out/1-post-en-poster/slide-1.png`.

### T07 Figure card (HAVE)
- Evidence: VN stat tiles (30%, 99%) on its case tile; JF "55% faster".
- Ours: `SlideCopy.stat` (12 characters), `ledger.ts`, `statement.ts`.
- Proof: `out/4-story-en-billboard/slide-2.png` (stat "6 pm").

### T08 Quote or statement card (HAVE)
- Evidence: FB `feat-millynnial-selfaware` (one-line claim plus line).
- Ours: `families/statement.ts`. Proof: `out/3-carousel-.../slide-1.png`.

### T09 Brand kit enforced (HAVE)
- Evidence: SS "your Brand Kit keeps every asset on-brand"; Pencil
  "enterprise governance"; FB onboarding checklist.
- Ours: `social-templates/src/colour.ts` (`tokensOf`),
  `packages/brand-kit`, Arabic brand-kept check in `packages/arabic-gate`.
- Proof: the brand in `prove.mjs` drives all four sets' colours.

### T10 Picture treatments (MISSING in the order path)
- Evidence: OG black-and-white high-contrast poster; WH morphing balloon
  GIF; WS Tripadvisor GIF. Treatments make a feed look authored.
- Likely tools: Photoshop filters, After Effects, shader plug-ins.
- Ours: the effects exist: `packages/image-effects` (80+ looks:
  halftone, riso, linocut, grain, thermal). No social order calls them
  (only `finish-editor` and `tools/lib/element-library.mjs` do).
- Proof (package works): `out/effect-halftone-generator.png`,
  `effect-riso-offset.png`, `effect-linocut.png` from `effects.mjs`.
- Unit: cm-ss-picture-pipe.

### T11 Headline emphasis runs (MISSING)
- Evidence: FB "less booze ALL THE BUZZ" (script, thin and heavy faces in
  one headline), "Medical Laundry Done Right" (roman plus italic),
  "A SUPERPOWER" on a yellow marker bar, "THE LOUNGE is Back" with a
  glow on the type.
- Likely tools: Canva text styles, Figma rich text, Photoshop layers.
- Ours: `SlideCopy.headline` is a plain string in `types.ts`; no run
  markup, no marker, no glow (the only shadows are offset in
  `crumb.ts`, a soft one in `billboard.ts`).
- Proof of absence: `grep -rn "highlight\|marker" social-templates/src`
  returns nothing. Unit: cm-ss-runs.

### T12 Photo-card keepsake (MISSING)
- Evidence: FB `feat-*` "Slow Beauty / THE PUFF": a framed photograph on
  warm paper with a caption block, soft shadow, rounded card.
- Ours: `atelier.ts` has a hairline frame only; no photo-card family.
- Unit: cm-ss-families.

### T13 Listing strip (MISSING)
- Evidence: FB property tile: "Just Listed" pill, a four-cell icon row
  (bedrooms, bathrooms, kitchen, garage), phone and web footer; the
  laundry tile: phone and web chips plus an "ORDER NOW" pill.
- Ours: `icons.ts` holds 10 icons (arrow, swipe, heart, save, send, check,
  pin, star, plus, phone); no property icons, no icon row, no contact
  footer layout.
- Unit: cm-ss-families.

### T14 Meme and trend-native captions (MISSING)
- Evidence: WS case "Four Seasons Fully Conscious Baby" (a baby-meme
  grid, `Four-baby-memes.png`) and the Tripadvisor Gen Z GIF case.
  Source: case pages read; the tile text names the format, the memes
  themselves were not opened.
- Likely tools: Photoshop or Canva, native app caption fonts.
- Ours: no caption-over-image or reaction-grid layout anywhere.
- Unit: cm-ss-trend.

### T15 People in the picture, one character across a set (MISSING)
- Evidence: FB `millynnial`, `spinsudz`, the lounge tile (a person is the
  subject); WH is a creator agency; 99 "real humans" posts show people.
- Likely tools: photo shoots, stock, or image models with a character
  reference (Nano Banana edit, Flux Kontext).
- Ours: `social-pictures.mjs` appends "no people's faces" to every
  prompt. `packages/media-gen/src/continuity.ts` holds a character sheet
  (AI characters, never real people) but the social order does not use it.
- Unit: cm-ss-picture-pipe.

### T16 Illustrated overlay on a photograph (MISSING)
- Evidence: OG "La Vie Hydration Breaks the Ads" (alt text: illustrated
  dollar bills and gift boxes drawn over a photograph) and the Bad Bunny
  icon-style illustration. Seen from alt text and tile only.
- Likely tools: Illustrator or Procreate layers over the photograph.
- Ours: `crumb.ts` has CSS tape and sticker boxes; no drawn overlay set,
  no layer placed over a picture after it is made.
- Unit: cm-ss-overlay.

### T17 Animated loop post (MISSING)
- Evidence: WS `adidas-iphone-1.gif` (a phone loop on the home page),
  Tripadvisor brand-refresh GIF; WH `Balloon_Morph-V003.gif`.
- Likely tools: After Effects, Lottie, Rive, ffmpeg palette GIF.
- Ours: `packages/motion-html` renders video (`renderPiece`, kinetic
  type, logo reveal); no GIF or loop output, no animated-still template.
- Unit: cm-ss-loop.

### T18 Platform-native size set (MISSING)
- Evidence: 99 "Facebook, Instagram, LinkedIn, X, Pinterest, TikTok,
  Google" from one plan; SS "one idea in, hundreds of on-brand variants
  out, across markets and formats".
- Ours: `MARKETING_SHAPES` is 1:1, 4:5, 9:16 only; `set.ts` refuses
  anything else. The sizes are known in `packages/delivery-profiles`
  (`data-meta-ads.ts`, `data-li-snap-x-ads.ts`, `data-pinterest.ts`).
- Proof of absence: `out/run.txt`: "REFUSED landscape 1.91:1 ad".
- Unit: cm-ss-sizes.

### T19 Variant matrix (MISSING)
- Evidence: SS "one idea into hundreds of on-brand variants"; JF/Pencil
  "thousands of assets 55% faster", "235,000 AI-generated assets".
- Likely tools: Pencil, Figma variables, Canva bulk create, scripts.
- Ours: `social-chain` makes one set per brief; no matrix, no labels a
  report can read back.
- Unit: cm-ss-variants.

### T20 Performance to winning traits to next briefs (MISSING)
- Evidence: SS Performance ("Understand your winning ads, then make more
  of them", Concept agent); JF Switchboard and Pencil preflight.
- Ours: `packages/ad-report` joins campaign-day rows only; nothing reads
  per-ad results, names traits or writes the next brief.
- Unit: cm-ss-winners.

### T21 Preflight and ranking (HAVE)
- Evidence: JF "preflight testing with Pencil"; SS concept shortlist.
- Ours: `packages/worker-service/src/ads-preflight.ts`,
  `packages/image-score`; proof `docs/verification/rv-ads-preflight.txt`.

### T22 Review board (HAVE)
- Evidence: FB board "Awaiting / Approved / Revision"; MB approvals
  dashboard; 99 "at least two rounds of revisions".
- Ours: `packages/worker-service/src/social-order.ts` (waiting, revising,
  approved, two rounds, 48 h silence approves).
- Proof: `docs/verification/u7-social-run.txt`, `u7-social-client-run.txt`.

### T23 Calendar and scheduling (HAVE)
- Evidence: 99 "planned a month in advance"; LY scheduling tools; MB.
- Ours: `packages/worker-service/src/schedule-order.ts`, `piece-post`;
  proof `docs/verification/scheduler-run.txt`.

### T24 Caption and hashtag limits (HAVE)
- Evidence: LY "well-thought-out hashtags"; 99 per-channel posts.
- Ours: `packages/delivery-profiles/src/copy-check.ts`, `copy-data.ts`
  (for example five hashtags and 2,200 characters on Instagram).

### T25 Per-platform copy (HAVE)
- Evidence: LY Stories copy per app feature; 99 per-channel posts.
- Ours: the same profiles give per-surface limits; the copywriter seat
  writes to them (`social-order-make.ts`). Model step, a stand-in (4sm).

### T26 Market adaptation (HAVE, UAE only)
- Evidence: SS "across markets". Ours is EN and AR for the UAE only
  (LEDGER 4fq): T04 proof.

## Seen but another group's work

- O1 short-form vertical video, Reels, TikTok (99, VM, WH): video group.
- O2 creator and UGC campaigns, contracting (WH, VM, VN): creator group.
- O3 CGI hero film (WS adidas, body double plus 3D): video and 3D groups.
- O4 stop-motion film (OG Stayfree): video group.
- O5 community management and live commerce (VN, VM): ads and support.
- O6 category-filtered portfolio on the agency site (99): website group.

## Proof notes (plain)

- Rendered today with our code: T01 to T04, T06 to T09 and the three
  treatments of T10 (files under `lab/cap-map/social-static/out/`).
- T05 not re-run: `tools/social-order-scenario.mjs` fails to load on the
  base branch (`SyntaxError: Identifier 'payment' has already been
  declared`, lines 44 and 216), and a direct call of the typed fal path
  from a worker was refused by its plan gate ("the plan lists no answer
  for the guideline files"). No fal call was made: spend USD 0. The
  filed run `u7-social-run.txt` stands as the proof. Both faults are the
  lead's to route; this unit changes no code.
- Today every social family is held by the judging rule (4tr), so
  `familiesOf(sector)` is empty for a client. That is a hold, not a
  missing capability; the map treats the layouts as made.

## Build units

Rules for every unit: no file is shared between units. The single export
line each new module needs in `packages/social-templates/src/index.ts`,
`packages/social-chain/src/index.ts` or `packages/ad-report/src/index.ts`
is added by the lead at merge, so no unit edits those three index files.
Line length 80, files under about 300 lines, British spelling, UAE only,
no price, no compliance claim. Nothing is called good (4tr): a unit's
live proof is the file made and the checks passed. A model step uses its
recorded stand-in (4sm). Each unit files its run in
`docs/verification/<unit-id>.txt` and its pictures under
`lab/cap-map/social-static/<unit-id>/`.

### cm-ss-runs (about 3 h): closes T11
- Creates: `packages/social-templates/src/runs.ts` (parse `*italic*`,
  `**heavy**`, `==marker==`, `~glow~` in a headline into spans; Arabic
  safe: no italic, marker and weight only; unbalanced marks are text),
  `runs-css.ts`, `tests/runs.test.ts`.
- Changes: `packages/social-templates/src/page.ts` (headline goes through
  `runsOf`; the overflow check measures the spans).
- Tests: parser table (EN, AR, nested, unbalanced, injection of `<`);
  limits still count visible characters; overflow still detected.
- Live proof: render a post and a cover in EN and AR with all four runs
  on three families; file the PNGs and the overflow report.
- Needs: nothing.

### cm-ss-families (about 3 h): closes T12, T13
- Creates: `families/keepsake.ts` (photo card on paper, caption block),
  `families/listing.ts` (badge pill, four-cell icon row, contact footer),
  `tests/keepsake-listing.test.ts`.
- Changes: `families/index.ts` (register both), `icons.ts` (bed, bath,
  area, car, key, clock, tag, web).
- Tests: every role (post, cover, inner, closing, story) in EN and AR;
  no overflow on the longest allowed copy; held rule applies.
- Live proof: both families as post, carousel and story, `proof: true`.
- Needs: nothing.

### cm-ss-trend (about 2.5 h): closes T14
- Creates: `packages/social-templates/src/trend.ts` (caption-over-image
  and two-by-two reaction grid, own CSS, own render call through
  `pageOf` and `launch`, not a family), `trend.test.ts`.
- Changes: nothing (export line by the lead).
- Tests: caption fit EN and AR, safe zone for the feed crop, the picture
  tag rule (4og) still applies, refuses a caption with a real person's
  name.
- Live proof: three trend posts for a UAE cafe, EN and AR.
- Needs: nothing.

### cm-ss-sizes (about 3 h): closes T18
- Creates: `packages/social-templates/src/reflow.ts` (extra shapes:
  1.91:1, 2:3 pin, 16:9, 4:3, taken from `delivery-profiles`; a fluid
  layout from brand tokens, the same copy and a focal-point crop),
  `reflow-css.ts`, `tests/reflow.test.ts`.
- Changes: nothing; `MARKETING_SHAPES` and `set.ts` stay as they are.
- Tests: each shape's pixel size equals the profile; copy never spills;
  every output passes `delivery-profiles` `measureFile`.
- Live proof: one post made into six sizes for Meta, LinkedIn, X,
  Pinterest, Google Business Profile; files and measure report.
- Needs: nothing.

### cm-ss-variants (about 3 h): closes T19
- Creates: `packages/social-chain/src/variants.ts` (from one brief make
  up to 24 `SetPlan`s varying hook, CTA, picture slot and family; stable
  ids and trait labels; drops duplicates), `tests/variants.test.ts`.
- Changes: nothing (export line by the lead).
- Tests: the same brief gives the same ids; the cap holds; labels read
  back; every plan passes `slidesOf` without throwing.
- Live proof: 12 variants of one UAE brief rendered with `renderSet`,
  contact sheet and the label table filed.
- Needs: nothing.

### cm-ss-winners (about 3 h): closes T20
- Creates: `packages/ad-report/src/creative-rows.ts` (per-ad rows,
  nulls kept as null), `winners.ts` (rank by a chosen metric with a
  minimum-impressions guard, trait lift, fatigue flag on frequency),
  `tests/winners.test.ts`, and a synthetic fixture marked synthetic.
- Changes: nothing (export line by the lead).
- Tests: ties, too-few impressions, null conversions never read as 0,
  fatigue after the stated frequency, brief seeds name traits only.
- Live proof: the fixture through `winners` into three brief seeds,
  filed. No live ad account is touched (4uo).
- Needs: cm-ss-variants only for the trait labels' names (read, not
  edited).

### cm-ss-picture-pipe (about 3 h): closes T10, T15
- Creates: `tools/lib/social-people.mjs` (prompt builder for an AI
  character: never a real person, modest dress options, one character
  sheet kept across the set through the `/edit` function with the first
  frame as reference), `packages/worker-service/src/social-look.ts`
  (apply a named `image-effects` look to a picture before layout),
  `tests/social-picture-pipe.test.ts`.
- Changes: `packages/worker-service/src/social-order-make.ts` (one call
  site for each of the two ports; both default off).
- Tests: a set of three keeps one character id; "no real person" and
  face rules refuse a named person; a look runs on a 540 px frame in
  under a second; default off leaves today's output byte-identical.
- Live proof: three people pictures through the typed fal path, spend
  at most USD 1, and one set with a look applied. Filed with the cost.
- Needs: the lead routes the two faults in "Proof notes" first.

### cm-ss-overlay (about 2.5 h): closes T16
- Creates: `packages/social-templates/src/overlay.ts` (apply a layer to a
  finished slide: scribble underline, circle, arrow loop, burst, sparkle,
  tape; drawn by us as SVG, no rival art), `overlay-set.ts`,
  `tests/overlay.test.ts`.
- Changes: nothing (export line by the lead).
- Tests: a layer never covers the headline box; placement from a named
  anchor; Arabic mirrors the arrow; output size unchanged.
- Live proof: four overlaid posts, EN and AR, filed.
- Needs: nothing.

### cm-ss-loop (about 3 h): closes T17
- Creates: `packages/motion-html/src/templates/post-loop.ts` (slow
  push-in, headline reveal, accent pulse over a finished slide),
  `packages/motion-html/src/gif.ts` (ffmpeg palette GIF and a looping
  MP4, size cap for Instagram), `tests/post-loop.test.ts`.
- Changes: nothing (export lines by the lead).
- Tests: the loop's first and last frames match; the GIF stays under the
  cap; Arabic reveals right to left.
- Live proof: two loops from rendered slides, frames extracted and
  filed, file sizes recorded.
- Needs: nothing.

Total: 9 units, about 26 hours of worker time; the nine file sets are
pairwise disjoint. The two faults under "Proof notes" are not units: a
lead routing.
