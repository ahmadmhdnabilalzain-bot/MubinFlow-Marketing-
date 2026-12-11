# Skill matrix: the colourist

Version 1, 2026-12-11. Owner direction: `LEDGER.md` 4en (mastery, a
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
- **DaVinci Resolve Studio**: the grade of record where a host passes
  it. Not available in this environment; no row counts it as backing.

The agent counts as built only when every row has passed and the
owner has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 2 rows. Partly built: 9. Not built: 1. Rows: 12.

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
- Backed by: skills/colourist/playbooks/match-shots.md,
  skills/colourist/frameworks/measures-and-tolerances.md,
  packages/edit/src/grade.ts,
  packages/edit/tests/colour.test.ts
- Gap: none for the draft engine's match. A finished match is a
  finishing engine's work (C05).

### C02. Skin in the Gulf's range

- Mastery: skin holds its line across the full range of skin tones
  and in white and black national dress; no look moves a person's
  apparent tone.
- Proof task: grade ten shots (light to deep skin, white kandura,
  black abaya) with a look; read the skin share and chroma line.
- Measured by: the look measures and a panel from the region.
- Pass line: skin chroma stays on its line within 5 per cent in 10 of
  10 shots; the panel finds 0 shifted tones. Reference: published
  skin-tone work from film and photography colour science.
- State: partly built
- Backed by: skills/colourist/frameworks/skin-tone-range.md,
  skills/colourist/playbooks/skin-and-dress.md,
  packages/edit/src/look.ts,
  packages/edit/tests/look.test.ts
- Gap: skin share is measured; no test set of tones or dress, no panel.

### C03. A look by sector and brand

- Mastery: a look built from the brand and sector, in named steps, so
  it can be applied, reduced and rebuilt.
- Proof task: build looks for a clinic, a property and a restaurant
  and apply each to the same five shots.
- Measured by: the look test and a panel's rank against the brief.
- Pass line: each look written as a CDL and a cube that reload with
  the same numbers; the panel ranks it on brief in 3 of 3 sectors.
  Reference: public sector campaigns, read for grade technique only.
- State: partly built
- Backed by: skills/colourist/playbooks/build-a-look.md,
  skills/colourist/frameworks/looks-by-sector.md,
  packages/finish/src/grade-look.ts,
  packages/edit/src/lut.ts
- Gap: looks are written and read as files; no panel judgement run.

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
- Backed by: skills/colourist/frameworks/cdl-and-lut-discipline.md,
  packages/edit/src/cdl.ts,
  packages/edit/src/lut.ts,
  packages/edit/tests/interchange.test.ts,
  packages/edit/tests/colour.test.ts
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
- Backed by: skills/colourist/frameworks/colour-pipeline.md,
  skills/colourist/frameworks/two-engines.md,
  packages/edit/src/blender-ocio.ts,
  packages/edit/tests/blender-job.test.ts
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
- Backed by: skills/colourist/frameworks/reading-scopes.md,
  packages/finish/src/grade-measure.ts,
  packages/finish/tests/proof.test.ts
- Gap: measures exist; no scope image and no reviewed trial.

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
- Backed by: skills/colourist/frameworks/generated-footage-faults.md,
  skills/colourist/playbooks/grade-generated-footage.md,
  packages/finish/src/denoise-apply.ts,
  packages/finish/src/stabilise-apply.ts,
  packages/edit/tests/colour.test.ts
- Gap: denoise and steady are proved; banding and flicker are not.

### C08. Calibration and viewing

- Mastery: a screen and room that can settle a close call, with the
  viewing conditions recorded.
- Proof task: calibrate a display, record its profile and compare a
  grade on it with a phone.
- Measured by: a probe's report.
- Pass line: white point within 1 delta E of D65 and gamma within 0.1
  of the target on the probe's report. Reference: the published
  broadcast grading-room recommendations.
- State: not built
- Backed by: skills/colourist/playbooks/calibration-and-viewing.md,
  skills/colourist/checklists/review-check.md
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
- Backed by: skills/colourist/frameworks/hdr-and-wide-gamut.md,
  skills/colourist/playbooks/deliver-hdr-or-not.md,
  packages/finish/src/picture-check.ts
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
- Backed by: skills/colourist/frameworks/platform-re-encoding.md,
  skills/colourist/playbooks/deliver-for-platforms.md,
  packages/delivery-profiles/tests/check.test.ts
- Gap: the file checker is built; no re-encode comparison.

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
- Backed by: skills/colourist/playbooks/keep-the-product-true.md,
  skills/colourist/playbooks/grade-to-the-real-place.md,
  packages/finish/src/grade-measure.ts
- Gap: patches are measured; no delta E comparison with a photograph.

### C12. Proof of consistency

- Mastery: shows the shots belong together with a before-and-after
  sheet and numbers, not an opinion.
- Proof task: grade a six-shot film and produce the sheet.
- Measured by: the edit suite's before-and-after sheet and measures.
- Pass line: every shot has before and after measures; the spread of
  balance across shots falls on every channel. Reference: published
  grade-review practice in colour finishing.
- State: partly built
- Backed by: skills/colourist/playbooks/prove-consistency.md,
  skills/colourist/checklists/pre-handoff.md,
  packages/finish/src/grade-frames.ts,
  packages/finish/tests/finish-clip.test.ts
- Gap: the sheet and measures exist; no spread rule and no trial.
