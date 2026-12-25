# Skill matrix: the film editor

Version 3, 2026-12-11 (round 58 finishing pass; version 2 was round 49,
version 1 round 39).
Owner direction: `LEDGER.md` 4en (mastery, a
measured proof per skill, applied to every agent in round 39). The
first two matrices are `skill-matrix-web.md` and `skill-matrix-logo.md`.

## How to read it

The seven fields and the meaning of `built` are the same as in
`skill-matrix-web.md`: a row is `built` only if its proof could be
run today, with the tool named, and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`. Each pass
line ends with the reference standard it is measured against (public
work or a published method, studied for technique only).

Tools named here:

- **The edit suite** (`packages/edit/`): measures a shot (luma, range,
  balance, saturation, skin share, sharpness, grain), matches one shot
  to another, writes a grade as ASC CDL and a look as a 17-point cube.
  Its FFmpeg engine is the draft tier: it is for judging the edit, not
  for finished grading. Run with `cd packages/edit && npx vitest run`
  (81 tests passed on 2026-12-11, 2 skipped).
- **finish** (`packages/finish/`): the runner of `film_finish`: grade,
  look, denoise and steady on the chosen engine, with a measured proof.
  20 tests passed on 2026-12-11, 1 skipped.
- **A calibrated reference display and scopes**: a person's tool.
  None is attached today; the agent reads numbers and cannot see.
  Under `LEDGER.md` 4er no person judges a grade; a model viewer
  (`packages/viewer-frames/`) is a second opinion on recorded answers
  and its live call waits for the key (4eg).
- **DaVinci Resolve Studio**: the grade of record where a host passes
  it. Not available in this environment; no row counts it as backing.

The agent counts as built only when every row has passed and the
owner has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 2 rows. Partly built: 17. Not built: 1. Rows: 20.

Re-marked on 2026-12-11 (round 49). The proofs re-run: the edit suite
(81 passed, 2 skipped) and finish (20 passed, 1 skipped). C01 to C12
keep their marks; gaps of C03, C06, C07, C10 and C11 were corrected.
C13 to C18 are new.

## Rows

### C01. Matching exposure and balance

- Mastery: shots in one film share exposure, white balance and tone,
  corrected before any look is laid on.
- Proof task: take a cool shot and a warm shot and match one to the
  other; read the measures before and after.
- Measured by: the edit suite's match and the colour tests.
- Pass line: the matched shot lands within 6 of 255 of the target on
  each channel mean, with no clipping. Reference: the ASC CDL method
  of primary correction and published shot-matching practice.
- State: built
- Backed by: skills/colour-grading/playbooks/match-shots.md,
  skills/colour-grading/frameworks/measures-and-tolerances.md,
  packages/edit/src/grade.ts,
  packages/edit/tests/colour.test.ts
- Taught in: the three passes and the match steps in `match-shots.md`;
  the tolerances in `measures-and-tolerances.md`; `colour-pipeline.md`
  for the order.
- Gap: none for the draft engine's match. A finished match is a
  finishing engine's work (C05).

### C02. Skin in the Gulf's range

- Mastery: skin holds its line across the full range of skin tones
  and in white and black national dress; no look moves a person's
  apparent tone.
- Proof task: grade ten shots (light to deep skin, white kandura,
  black abaya) with a look; read the skin share and chroma line.
- Measured by: the look measures and automated readers.
- Pass line: skin chroma stays on its line within 5 per cent in 10 of
  10 shots; automated readers find 0 shifted tones. Reference: published
  skin-tone work from film and photography colour science.
- State: partly built
- Backed by: skills/colour-grading/frameworks/skin-tone-range.md,
  skills/colour-grading/playbooks/skin-and-dress.md,
  packages/edit/src/look.ts,
  packages/edit/tests/look.test.ts
- Taught in: skin lines per person in `skin-tone-range.md`; white and
  black dress and the per-person check in `skin-and-dress.md`; `grade-
  to-the-real-place.md` for a character that must hold.
- Gap: skin share is measured; there is no test set of skin tones or
  of white and black dress, and no rule for the chroma line.

### C03. A look by sector and brand

- Mastery: a look built from the brand and sector, in named steps, so
  it can be applied, reduced and rebuilt.
- Proof task: build looks for a clinic, a property and a restaurant
  and apply each to the same five shots.
- Measured by: the look test and automated readers' rank against the brief.
- Pass line: each look written as a CDL and a cube that reload with
  the same numbers; the readers rank it on brief in 3 of 3 sectors.
  Reference: public sector campaigns, read for grade technique only.
- State: partly built
- Backed by: skills/colour-grading/playbooks/build-a-look.md,
  skills/colour-grading/frameworks/looks-by-sector.md,
  packages/finish/src/grade-look.ts,
  packages/edit/src/lut.ts
- Taught in: the build steps in `build-a-look.md`; starting points by
  business in `looks-by-sector.md`; one brand across film, stills and
  web in `brand-across-media.md`.
- Gap: `writeCube` and the CDL lines exist, but there is no cube
  reader, so "reload with the same numbers" cannot be run for a cube.
  No judge of fit to the brief; a model viewer needs the key.

### C04. CDL and LUT discipline

- Mastery: a grade is carried as ASC CDL and a LUT, each with the
  space it was made in, and comes back the same.
- Proof task: write a grade as CDL and as an edit list, read it back,
  and apply a cube to a chart.
- Measured by: the interchange and colour tests.
- Pass line: every CDL value returns identical from the edit list; a LUT
  applied once changes the chart and not the skin patch in the mask
  test. Reference: the published ASC CDL and OpenColorIO documents.
- State: built
- Backed by: skills/colour-grading/frameworks/cdl-and-lut-discipline.md,
  packages/edit/src/cdl.ts,
  packages/edit/src/lut.ts,
  packages/edit/tests/interchange.test.ts,
  packages/edit/tests/colour.test.ts
- Taught in: writing and reading a CDL and a LUT with their space in
  `cdl-and-lut-discipline.md`; naming, storing and passing files in
  `version-and-hand-off.md`; the hand-off routes in `tool-fluency.md`.
- Gap: none for the round trip. A missing space name is not refused.

### C05. Colour pipeline and engines

- Mastery: input, working and output spaces are set and named, and a
  grade made in one engine matches in the other.
- Proof task: grade a chart in Blender and in Resolve; compare the
  patches and the exports.
- Measured by: the Blender job and OCIO tests and a patch comparison.
- Pass line: patch values agree between engines within 1 per cent on
  every chart patch; every export names its space. Reference: the
  published OpenColorIO configs and the ACES documentation.
- State: partly built
- Backed by: skills/colour-grading/frameworks/colour-pipeline.md,
  skills/colour-grading/frameworks/two-engines.md,
  packages/edit/src/blender-ocio.ts,
  packages/edit/tests/blender-job.test.ts
- Taught in: spaces and order of work in `colour-pipeline.md`; both
  engines in `two-engines.md` and `tools.md`; the node tree and ACES
  set-up in `resolve-node-finishing.md`.
- Gap: Blender jobs are built; no Resolve here; no patch comparison.

### C06. Reading scopes and measures

- Mastery: judges by the measure first: waveform, vectorscope and
  histogram read for clipping, balance and skin.
- Proof task: grade five shots from the numbers alone and justify
  each move from a reading.
- Measured by: the grade-measure output and a reviewer's sheet.
- Pass line: every move cites a number; no clipped highlight or crushed
  shadow remains; the reviewer finds 0 moves made by eye alone.
  Reference: published broadcast legal-range practice.
- State: partly built
- Backed by: skills/colour-grading/frameworks/reading-scopes.md,
  packages/finish/src/grade-measure.ts,
  packages/finish/tests/proof.test.ts
- Taught in: reading a frame by its measures in `reading-scopes.md`;
  every number the pack uses in `measures-and-tolerances.md`.
- Gap: measures give luma percentiles, clipped and crushed shares and
  channel spread; no waveform or vectorscope image and no rule that
  cites a reading for each move.

### C07. Generated-footage faults

- Mastery: cures waxy skin, banding, flicker and drift where a cure
  exists, and sends the rest back to the maker with the measure.
- Proof task: take ten faulty clips; fix what can be fixed; list the
  rest with their measures.
- Measured by: the denoise and steady proofs and the fault list.
- Pass line: grain noise falls by at least 30 per cent with edges kept;
  shake falls by 40 per cent; every unfixed clip carries a measure.
  Reference: published artefact catalogues from the model makers.
- State: partly built
- Backed by: skills/colour-grading/frameworks/generated-footage-faults.md,
  skills/colour-grading/playbooks/grade-generated-footage.md,
  packages/finish/src/denoise-apply.ts,
  packages/finish/src/stabilise-apply.ts,
  packages/edit/tests/colour.test.ts
- Taught in: naming a fault and its cure in `generated-footage-
  faults.md`; the pass for model-made shots in `grade-generated-
  footage.md`; what the engine refuses in `secondary-grading.md`.
- Gap: denoise and steady are proved (20 finish tests pass); banding
  and flicker are not measured. The finish bound is a 25 per cent fall
  in noise (`DENOISE_BOUNDS`), the edit test asserts 30 per cent.

### C08. Calibration and viewing

- Mastery: a screen and room that can settle a close call, with the
  viewing conditions recorded.
- Proof task: calibrate a display, record its profile and compare a
  grade on it with a phone.
- Measured by: a probe's report, read by whoever holds the display.
- Pass line: white point within 1 delta E of D65 and gamma within 0.1
  of the target on the probe's report. Reference: the published
  broadcast grading-room recommendations.
- State: not built
- Backed by: skills/colour-grading/playbooks/calibration-and-viewing.md,
  skills/colour-grading/checklists/review-check.md
- Taught in: targets, the calibration request and the phone check in
  `calibration-and-viewing.md`; how a live look review is prepared in
  `client-review-session.md`.
- Gap: no display, no probe and no way for an agent to see a screen.

### C09. HDR and wide gamut

- Mastery: knows when HDR or a wide gamut helps and when it breaks on
  the phone, and delivers the right master or none.
- Proof task: decide HDR or not for five briefs; check the SDR
  fallback of one.
- Measured by: the decision sheet and the picture checks.
- Pass line: every HDR deliverable carries a tagged SDR fallback; the
  decision cites the platform's own rule in 5 of 5 briefs.
  Reference: the platforms' published HDR upload requirements.
- State: partly built
- Backed by: skills/colour-grading/frameworks/hdr-and-wide-gamut.md,
  skills/colour-grading/playbooks/deliver-hdr-or-not.md,
  packages/finish/src/picture-check.ts
- Taught in: the decision and the SDR fallback in `deliver-hdr-or-
  not.md`; sources, gamut and the platform table in `hdr-and-wide-
  gamut.md`.
- Gap: no HDR file has been made or checked.

### C10. Surviving platform re-encoding

- Mastery: grades for what the platform leaves, not for the master.
- Proof task: grade a film, re-encode it as each platform does, and
  compare the two.
- Measured by: a before and after measure and the profile checker.
- Pass line: skin and brand colour move by no more than 3 per cent
  after re-encode; the file passes its profile. Reference: the
  platforms' published encode settings.
- State: partly built
- Backed by: skills/colour-grading/frameworks/platform-re-encoding.md,
  skills/colour-grading/playbooks/deliver-for-platforms.md,
  packages/delivery-profiles/tests/check.test.ts
- Taught in: levels and tags for the re-encode in `platform-re-
  encoding.md`; the delivery steps in `deliver-for-platforms.md`;
  master codec and bit depth in `masters-and-spec.md`.
- Gap: the file checker is built. `finish/src/picture-check.ts`
  compares an encode with its source by delta E and edge strength for
  stills; nothing does it for film frames. Size S to reuse.

### C11. A product's true colour

- Mastery: grades to the real colour of a product or applies no look,
  and says so.
- Proof task: grade five product shots against the supplied
  photographs of the product.
- Measured by: patch measures on the product against the photograph.
- Pass line: the product patch is within 5 delta E of the photograph
  in 5 of 5 shots, or the shot is marked ungraded. Reference: a
  published product-photography colour guide.
- State: partly built
- Backed by: skills/colour-grading/playbooks/keep-the-product-true.md,
  skills/colour-grading/playbooks/grade-to-the-real-place.md,
  packages/finish/src/grade-measure.ts
- Taught in: when colour is a claim, and when to apply no look, in
  `keep-the-product-true.md`; the place and hour in `grade-to-the-
  real-place.md`.
- Gap: patches are measured. A delta E function exists for stills
  (`picture-check.ts`, CIE76); no step compares a film patch with the
  product photograph.

### C12. Proof of consistency

- Mastery: shows the shots belong together with a before-and-after
  sheet and numbers, not an opinion.
- Proof task: grade a six-shot film and produce the sheet.
- Measured by: the edit suite's before-and-after sheet and measures.
- Pass line: every shot has before and after measures; the spread of
  balance across shots falls on every channel. Reference: published
  grade-review practice in colour finishing.
- State: partly built
- Backed by: skills/colour-grading/playbooks/prove-consistency.md,
  skills/colour-grading/checklists/pre-handoff.md,
  packages/finish/src/grade-frames.ts,
  packages/finish/tests/finish-clip.test.ts
- Taught in: the before-and-after sheet and spread in `prove-
  consistency.md`; the evidence list in `checklists/pre-handoff.md`.
- Gap: the sheet and measures exist; no spread rule and no trial.

## Rows added in round 49

What a senior film-editor in a UAE agency owns that the first twelve
rows did not hold: legal levels for each screen, words that stay
readable over a grade, the Gulf's light, a look kept across a
campaign, the grade's record, and a check that runs with no person.

### C13. Legal levels for each delivery

- Mastery: a grade stays inside the levels of its destination: a
  broadcaster's legal range, a screen's peak and black, a phone's
  full range, with the clip and crush shares read from the file.
- Proof task: grade one film, deliver it to a broadcast profile and a
  feed profile, and read the clipped and crushed shares of each.
- Measured by: the edit suite's measures and the profile checker.
- Pass line: clipped and crushed shares under 0.5 per cent on every
  shot; each file passes its profile. Reference: EBU R 103 on legal
  signal range and each platform's published settings.
- State: partly built
- Backed by: skills/colour-grading/frameworks/measures-and-tolerances.md,
  skills/colour-grading/playbooks/deliver-for-platforms.md,
  packages/edit/src/stats.ts,
  packages/delivery-profiles/src/broadcast-data.ts
- Taught in: legal range and clip and crush shares in `measures-and-
  tolerances.md` and `masters-and-spec.md` (TV, cinema, outdoor
  files); delivery in `deliver-for-platforms.md`.
- Gap: the shares are measured; no rule holds them to a limit, and the
  profile checker does not read picture levels.

### C14. Words that stay readable over a grade

- Mastery: a look never takes the contrast from titles, prices and
  captions laid over it, in Arabic and English.
- Proof task: lay six title cards over six graded shots and run the
  legibility checks.
- Measured by: the layers check and the screen legibility check.
- Pass line: 0 cards refused for a weak ground after the grade; the
  contrast figure is recorded per card. Reference: WCAG 2.2 contrast
  ratios and the screen operators' legibility pages.
- State: partly built
- Backed by: skills/colour-grading/checklists/review-check.md,
  packages/edit/src/layers-check.ts,
  packages/delivery-profiles/src/dooh-legibility.ts
- Taught in: contrast over a grade, in Arabic and English, in `arabic-
  and-bilingual.md`; the cover frame and hook in `hook-and-cover-
  frame.md`; the check in `checklists/review-check.md`.
- Gap: the check runs on a draft of the timeline; no step runs it
  after the grade is applied.

### C15. The Gulf's light and place

- Mastery: a look that suits desert noon, hazy skyline, gold hour,
  night city, glass and sand, white stone and a majlis, without
  teal-and-orange by habit, and true to the real place.
- Proof task: grade five shots of real UAE places against supplied
  photographs and read the patch differences.
- Measured by: patch measures against the photograph.
- Pass line: each place patch within 5 delta E of its photograph in 5
  of 5 shots. Reference: public architectural and place photography,
  read for colour only.
- State: partly built
- Backed by: skills/colour-grading/uae.md,
  skills/colour-grading/playbooks/grade-to-the-real-place.md,
  skills/colour-grading/frameworks/looks-by-sector.md,
  packages/finish/src/picture-check.ts
- Taught in: light, dress, season and screens in `uae.md`; the place
  steps in `grade-to-the-real-place.md`; sector starts in `looks-by-
  sector.md`; the shoot brief in `brief-the-shooter.md`.
- Gap: knowledge only; no photograph set of UAE places and no film
  delta E step (the C11 gap).

### C16. A look kept across a campaign

- Mastery: one approved look carried over every film and still of a
  client, versioned, so a new piece matches the last.
- Proof task: apply one look to five films made on different days and
  read the balance spread across them.
- Measured by: the look file and the edit suite's measures.
- Pass line: the same CDL values on all five; channel means within 6
  of 255 of the approved frame. Reference: published look-book and
  LUT management practice from colour finishing.
- State: partly built
- Backed by: skills/colour-grading/playbooks/build-a-look.md,
  skills/colour-grading/templates/grade-pass.md,
  packages/edit/src/cdl.ts,
  packages/edit/src/lut.ts,
  packages/finish/src/grade-look.ts
- Taught in: a stored look reused for a new piece in `variants-and-
  same-day.md`; the look record in `templates/grade-pass.md`; media
  beyond film in `brand-across-media.md`.
- Gap: a look is a file; no store of a client's looks, no version
  number and no check that a new piece matches the last.

### C17. The grade's record and a re-grade

- Mastery: every grade is recorded with its source, space and
  strength, and a change after approval is a new version with a reason.
- Proof task: grade a film, approve it, request two changes and read
  the record.
- Measured by: the interchange test and the record file.
- Pass line: the grade returns whole from the edit list; every change
  has a version and a reason. Reference: a published studio guide to
  grade versioning.
- State: partly built
- Backed by: skills/colour-grading/checklists/pre-handoff.md,
  packages/edit/src/edl.ts,
  packages/edit/tests/interchange.test.ts,
  packages/edit/src/render-gate.ts
- Taught in: versions and reasons in `version-and-hand-off.md`;
  changes after a refusal in `rework-after-refusal.md`; notes after a
  review in `client-review-session.md`.
- Gap: the grade round trip is tested; the version record is on paper.

### C18. The grade check that runs with no person

- Mastery: every graded film is read by measures and a model viewer
  before delivery, and a failed reading blocks it.
- Proof task: grade six shots and run the measures, the consistency
  sheet and the colour question of the viewer.
- Measured by: the edit suite's measures and viewer-frames.
- Pass line: every shot has before and after measures; a spread that
  grew blocks delivery; the report says "checked by automated
  readers". Reference: `docs/standards/automated-review.md`.
- State: partly built
- Backed by: skills/colour-grading/checklists/review-check.md,
  packages/edit/src/review.ts,
  packages/viewer-frames/src/questions.ts,
  packages/finish/src/grade-measure.ts
- Taught in: the checks a reviewer runs in `checklists/review-
  check.md`; the pre-send gate in `checklists/pre-handoff.md`;
  answering a refusal in `rework-after-refusal.md`.
- Gap: the parts exist; no rule on the spread and no blocking gate;
  the model viewer needs the key (4eg).

## Rows added in round 58

The pack now teaches finishing in a node tree, windows and keys, the
brief to a shooter, and short-film and variant work. Each row names
where it is taught; neither has a proof that has run.

### C19. Finishing in a node tree and secondary grades

- Mastery: a node tree and an ACES set-up are specified in order, and
  an area that needs its own colour gets a window or key, with what
  the draft engine cannot do said plainly.
- Proof task: spec the tree for a three-shot film, with one key and
  one tracked window, and run the draft engine on the rest.
- Measured by: the spec read against the playbook's quality gate and
  the finish tests.
- Pass line: every node names its space and its job; every move the
  engine refuses is listed with where it goes (never a person of ours,
  4er). Reference: the published Resolve and ACES documentation.
- State: partly built
- Backed by: skills/colour-grading/playbooks/resolve-node-finishing.md,
  skills/colour-grading/playbooks/secondary-grading.md,
  packages/finish/src/grade-look.ts
- Taught in: the node order and ACES set-up in
  `resolve-node-finishing.md`; windows, keys, tracking and the
  refusals in `secondary-grading.md`.
- Gap: no Resolve here; the engine does no windows or tracking.

### C20. The shoot brief, the hook and the variants

- Mastery: footage the client films arrives gradeable because it was
  briefed (we book no shoot, 4so);
  the first frame and the cover read on a phone; one grade serves
  several ratios and a same-day event.
- Proof task: write a shoot brief, grade a hook and a cover, and
  carry one look to three ratios.
- Measured by: the measures on each output and the brief read
  against the playbook's quality gate.
- Pass line: all 3 ratios share the CDL values; the cover frame
  holds skin and contrast on a phone-size crop. Reference: published
  platform cover and safe-area guides.
- State: partly built
- Backed by: skills/colour-grading/playbooks/brief-the-shooter.md,
  skills/colour-grading/playbooks/hook-and-cover-frame.md,
  skills/colour-grading/playbooks/variants-and-same-day.md,
  packages/edit/src/cdl.ts
- Taught in: the brief to send in `brief-the-shooter.md`; the first
  frame and cover in `hook-and-cover-frame.md`; ratios and stored
  looks in `variants-and-same-day.md`.
- Gap: no trial; the crop check is by measure only.
