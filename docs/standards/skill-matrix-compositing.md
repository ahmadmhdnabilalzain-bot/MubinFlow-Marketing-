# Skill matrix: the film editor

Version 4, 2026-12-11 (round 59: K16 and K17 taught; round 58: a
Taught in field per row, from the
files as they stand; round 49 audit; version 1 was round 39).
Owner direction: `LEDGER.md` 4en (mastery, a
measured proof per skill, applied to every agent in round 39). The
first two matrices are `skill-matrix-web.md` and `skill-matrix-logo.md`.

## How to read it

The seven fields and the meaning of `built` are the same as in
`skill-matrix-web.md`: a row is `built` only if its proof could be
run today, with the tool named, and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`. Each pass
line ends with the reference standard it is measured against (public
work or a published method, studied for technique only). Row ids use
the letter K. The Taught in field names the pack files that teach
the skill, read for judgement; no state changed in round 58.

Tools named here:

- **The edit suite** (`packages/edit/`): conforms, steadies, denoises,
  matches colour, tracks a picture onto a plate, writes interchange
  files. It refuses cut-out, relight, removal, enlargement and new
  frames with `not-connected`. Run with
  `cd packages/edit && npx vitest run` (81 tests passed on
  2026-12-11, 2 skipped).
- **media-gen matte** (`packages/media-gen/src/matte*.ts`): a
  background-removal route, on a CPU for a still and on a rented GPU
  for film. The offline tests pass; the live matte test is skipped.
- **scene-kit** (`packages/scene-kit/`): scripted 3D renders and
  cameras in Blender, for a product placed in a built scene.
- **viewer-frames** (`packages/viewer-frames/`): a model looks at
  frames and answers fixed questions, among them whether the product
  is drawn the same in every frame. 20 tests passed on 2026-12-11 on
  recorded answers; a live call waits for the key (`LEDGER.md` 4eg).
  Under 4er it stands where a compositing panel stood; it is a second
  opinion and no row claims a person looked.
- **A desk compositing tool** (Nuke, After Effects): a person's tool; no
  agent drives it today. The pass lines below that need it are not
  built and say so.

The agent counts as built only when every row has passed and the
owner has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 2 rows. Partly built: 12. Not built: 5. Rows: 19.

Re-marked on 2026-12-11 (round 49). The proofs re-run: the edit suite
(81 passed, 2 skipped), media-gen (635 passed, 7 skipped; the matte
tests are offline) and scene-kit (102 passed, 6 skipped). Blender is
not installed here, so no render was made. K01 to K12 keep their
marks; gaps of K02, K10 and K11 were corrected. K13 to K19 are new.

## Rows

### K01. Deciding whether to composite

- Mastery: composites only where the plan declares it, and says no
  when a re-shoot, a new generation or a plain cut is the honest way.
- Proof task: take ten shots and decide, for each, composite, regenerate
  or leave; record the reason.
- Measured by: the decision sheet and a blind model reader's decision.
- Pass line: the decision equals the reader's in 9 of 10 shots; every
  decision cites the playbook rule. Reference: a published visual
  effects supervisor's guide to when a shot is worth its cost.
- State: partly built
- Backed by: skills/compositing/playbooks/when-not-to-composite.md,
  skills/compositing/playbooks/open-the-job.md,
  skills/compositing/frameworks/who-does-the-work.md,
  packages/edit/src/refuse-route.ts
- Taught in: playbooks/when-not-to-composite.md (the rules and the least-work
  order), playbooks/open-the-job.md (triage), frameworks/who-does-the-work.md
  (bench, person or service); worked refusal in
  examples/sahaab-declined-composite.md.
- Gap: the suite names what it refuses; no blind decision trial.

### K02. Cut-out and matte quality

- Mastery: clean edges on hair, glass and motion blur, no halo, no
  chatter on film, and a matte that holds on every frame.
- Proof task: cut out five stills and one clip; view each matte over
  a flat colour and over the target plate.
- Measured by: the matte route's output and the matte-quality sheet.
- Pass line: 0 fringes or holes visible at 200 per cent on 5 of 5
  stills; the clip shows no edge chatter over 3 frames. Reference:
  public matte-quality criteria from keying and roto tutorials.
- State: partly built
- Backed by: skills/compositing/playbooks/cut-out-a-subject.md,
  skills/compositing/frameworks/matte-quality.md,
  packages/media-gen/src/matte.ts,
  packages/media-gen/tests/matte.test.ts
- Taught in: playbooks/cut-out-a-subject.md (route, hair, glass, spill),
  frameworks/matte-quality.md (edge numbers).
- Gap: the route runs (the offline matte tests pass); the code holds
  no measure of fringe, hole or chatter, and no live run was made.

### K03. A product in a scene: light, shadow, reflection

- Mastery: a real product sits in a plate with the plate's light
  direction, softness, colour, contact shadow and reflections.
- Proof task: place three supplied products into three plates and
  have two automated readers mark every mismatch.
- Measured by: the panel and the light checklist.
- Pass line: 0 mismatches of direction, shadow or reflection marked by
  both readers in 3 of 3 plates. Reference: a leading product
  photography campaign, read for light technique only.
- State: not built
- Backed by: skills/compositing/playbooks/put-a-product-in-a-scene.md,
  skills/compositing/frameworks/light-shadow-reflection.md,
  skills/compositing/playbooks/relight-a-shot.md
- Taught in: playbooks/put-a-product-in-a-scene.md,
  frameworks/light-shadow-reflection.md, playbooks/relight-a-shot.md; worked
  in examples/rimal-composite-pass.md.
- Gap: the suite refuses relight and placement; no tool of ours does it.

### K04. Perspective, scale and lens

- Mastery: an insert has the plate's vanishing points, scale and lens
  look, so the eye does not find it.
- Proof task: place an insert on three plates with known cameras and
  measure the angle error.
- Measured by: scene-kit camera tests and a measured overlay.
- Pass line: vanishing lines agree within 2 degrees on every plate;
  size matches a reference object within 3 per cent. Reference:
  published camera-matching and photogrammetry methods.
- State: partly built
- Backed by: skills/compositing/frameworks/perspective-scale-and-lens.md,
  packages/scene-kit/src/render/cameras.ts,
  packages/scene-kit/tests/cameras.test.ts
- Taught in: frameworks/perspective-scale-and-lens.md; placement steps in
  playbooks/put-a-product-in-a-scene.md.
- Gap: cameras are built for 3D scenes; no match on a live plate.

### K05. Grain, sharpness and colour match

- Mastery: an insert shares the plate's grain, sharpness and colour,
  so it looks of one capture.
- Proof task: match an insert to a plate; read both measures before
  and after.
- Measured by: the edit suite's look measures and colour match.
- Pass line: grain, sharpness and channel means each within 10 per
  cent of the plate after matching; noise cut keeps edges. Reference:
  published practice on matching grain and focus in compositing.
- State: partly built
- Backed by: skills/compositing/frameworks/grain-sharpness-and-colour-match.md,
  packages/edit/src/look.ts,
  packages/edit/src/fix.ts,
  packages/edit/tests/colour.test.ts
- Taught in: frameworks/grain-sharpness-and-colour-match.md; the numbers feed
  checklists/pre-handoff.md.
- Gap: measures and a match exist; no insert-to-plate match run.

### K06. Tracking and attaching graphics

- Mastery: a graphic or product picture sticks to a moving shot,
  follows its track and keeps the shot's own sound.
- Proof task: attach a picture to a tracked point on a moving clip.
- Measured by: the plate-lock tests.
- Pass line: the picture places and follows the track every frame;
  an empty or bad track and a missing picture are refused; the shot
  keeps its sound. Reference: the published tracking and stabilising
  method of a leading desk compositing package.
- State: built
- Backed by: skills/compositing/playbooks/track-and-attach.md,
  skills/compositing/playbooks/graphics-over-film.md,
  packages/edit/src/plate-lock.ts,
  packages/edit/tests/plate-lock.test.ts
- Taught in: playbooks/track-and-attach.md, playbooks/graphics-over-film.md.
- Gap: none for a two-dimensional track. No depth or rotation track.

### K07. Clean-up and removal

- Mastery: removes a wire, a logo or a passer-by so no one can tell,
  frame by frame, with a clean plate where needed.
- Proof task: remove three objects from three shots; show before and
  after at full size.
- Measured by: the panel at full size and at phone size.
- Pass line: 0 visible traces in 3 of 3 shots at full size. Reference:
  published rig-removal and clean-plate methods.
- State: not built
- Backed by: skills/compositing/playbooks/clean-up-and-remove.md,
  skills/compositing/frameworks/who-does-the-work.md
- Taught in: playbooks/clean-up-and-remove.md; worked in
  examples/daleel-composite-pass.md.
- Gap: the suite refuses removal; only a delogo filter for flat marks.

### K08. Repairing generated faults

- Mastery: fixes drift, flicker and warped hands where a cure exists,
  or asks for a new shot with the fault named.
- Proof task: repair ten faulty clips; mark which were fixed.
- Measured by: before and after measures and the panel.
- Pass line: shake falls by 40 per cent and grain noise by 30 per
  cent with edges kept; every unfixed clip names its fault.
  Reference: published artefact catalogues from the model makers.
- State: partly built
- Backed by: skills/compositing/playbooks/repair-generated-faults.md,
  skills/compositing/playbooks/brief-enlarge-and-repair.md,
  packages/edit/tests/colour.test.ts,
  packages/finish/src/stabilise-apply.ts
- Taught in: playbooks/repair-generated-faults.md; briefing in
  playbooks/brief-enlarge-and-repair.md.
- Gap: steady and denoise proved; warped parts are not repaired.

### K09. Enlargement and added frames

- Mastery: raises resolution or frame rate without softness or
  tearing, and refuses where it cannot.
- Proof task: enlarge five stills twofold, resize two clips plainly
  and add true in-between frames to one (no film upscaler, 5ay);
  compare with a native capture.
- Measured by: a sharpness measure and the panel.
- Pass line: sharpness within 15 per cent of a native capture; 0
  tearing on the added frames. Reference: published upscaling and
  frame interpolation comparisons.
- State: not built
- Backed by: skills/compositing/frameworks/enlargement-and-added-frames.md,
  skills/compositing/playbooks/enlarge-and-add-frames.md
- Taught in: frameworks/enlargement-and-added-frames.md,
  playbooks/enlarge-and-add-frames.md, playbooks/brief-enlarge-and-repair.md.
- Gap: the suite refuses both; no engine here.

### K10. Alpha, colour and bit depth

- Mastery: alpha is straight or premultiplied as the next tool needs,
  colour spaces are named, and nothing bands.
- Proof task: write a layered file and read it in two tools.
- Measured by: the layers check.
- Pass line: every layer states its alpha mode and space; 0 layers
  with an unknown mode in the check. Reference: the published
  OpenEXR and PNG alpha conventions.
- State: partly built
- Backed by: skills/compositing/frameworks/alpha-colour-and-bit-depth.md,
  packages/edit/src/layers-check.ts,
  packages/edit/src/layers-studio.ts
- Taught in: frameworks/alpha-colour-and-bit-depth.md; used in
  playbooks/hand-off-to-nuke-and-after-effects.md and
  playbooks/stills-pass.md.
- Gap: `layers-check` tests words against the frame (safe area, size,
  ground); it does not read an alpha mode. `layers-studio` writes
  straight-alpha PNG sequences by construction. No EXR or 16-bit path
  and no two-tool read.

### K11. Honest edits and the record

- Mastery: the real product is never redrawn; every change is
  recorded, and a content credential survives the hand back.
- Proof task: composite three pieces and review the record against
  the product photograph.
- Measured by: the composite-pass record and a reviewer.
- Pass line: every change in the pass is listed with its source; 0
  generated products presented as real. Reference: the published
  Content Credentials specification.
- State: partly built
- Backed by: skills/compositing/frameworks/product-truth-and-honest-edits.md,
  skills/compositing/frameworks/content-credentials-handback.md,
  skills/compositing/templates/composite-pass.md,
  packages/media-gen/src/provenance.ts
- Taught in: frameworks/product-truth-and-honest-edits.md,
  frameworks/content-credentials-handback.md, templates/composite-pass.md.
- Gap: `provenance.ts` records that a file was made, by whom and at
  what cost; there is no signing, no credential check and no
  comparison of a composite with the product photograph.

### K12. Phone and encode test, and hand-off

- Mastery: the composite holds on a phone after the platform encode,
  and the package to a desk tool and its return are accepted by rule.
- Proof task: encode a composite as the platform does, view on a phone;
  hand a package out and accept its return.
- Measured by: the profile checker, the return checklist, a phone view.
- Pass line: the file passes its profile; the return matches the
  package with no missing layer; the phone view shows no halo.
  Reference: each platform's published specification page.
- State: partly built
- Backed by: skills/compositing/frameworks/phone-and-encode-test.md,
  skills/compositing/playbooks/accept-returned-work.md,
  skills/compositing/playbooks/hand-off-to-nuke-and-after-effects.md,
  packages/delivery-profiles/tests/check.test.ts
- Taught in: frameworks/phone-and-encode-test.md,
  playbooks/hand-off-to-nuke-and-after-effects.md,
  playbooks/accept-returned-work.md, playbooks/brief-the-desk.md.
- Gap: the file check is built; no round trip with a desk tool.

## Rows added in round 49

What a senior film-editor in a UAE agency owns that the first twelve
rows did not hold: Arabic lockups over film, safe zones, the real
product checked by the machine, filmed keying, 3D and motion graphics,
what a cut-out costs and where it runs, and a check with no person.

### K13. Arabic and bilingual lockups over film

- Mastery: an Arabic or mixed-script logo lockup or price card sits on
  a plate with shaping, order and digits intact and a readable ground.
- Proof task: composite six lockups over six plates and read each frame
  back.
- Measured by: `arabic-check` read-back and the layers check.
- Pass line: 9 of 10 words read back at 32 px; 0 cards refused for
  size, ground or frame. Reference: the Unicode Arabic shaping rules
  and the platforms' safe-area pages.
- State: partly built
- Backed by: skills/compositing/uae.md,
  skills/compositing/playbooks/graphics-over-film.md,
  packages/arabic-check/src/readback.ts,
  packages/edit/src/layers-check.ts
- Taught in: uae.md (Arabic and mixed-script lockups),
  playbooks/graphics-over-film.md, frameworks/phone-and-encode-test.md.
- Gap: `arabic-check` reads text it renders; no step reads a composited
  frame. The OCR tests skip here (no language data).

### K14. Safe zones and platform interface overlap

- Mastery: graphics and products sit clear of each platform's
  interface, per ratio, and the gap is checked.
- Proof task: place a product picture on three ratios and run the
  checks.
- Measured by: the layers check and the profile checker.
- Pass line: 0 graphics outside the safe area on 3 of 3 ratios.
  Reference: the platforms' published safe-zone pages.
- State: partly built
- Backed by: skills/compositing/frameworks/phone-and-encode-test.md,
  packages/edit/src/layers-check.ts,
  packages/delivery-profiles/src/check.ts
- Taught in: frameworks/phone-and-encode-test.md (safe areas per ratio),
  playbooks/graphics-over-film.md.
- Gap: the profile checker lists `safeZone` as not measured; only
  words are checked, not a product picture.

### K15. The product checked against its photograph by machine

- Mastery: a composited product is compared with its supplied
  photograph for shape, label and colour without a person, and a
  difference blocks the piece.
- Proof task: composite three products, compare each frame with its
  photograph and seed one wrong label.
- Measured by: a delta E and edge-strength comparison and the viewer
  question "is the product drawn the same in every frame".
- Pass line: 3 of 3 true products pass; the seeded wrong label is
  refused. Reference: a published product-photography colour guide
  and the marketplace image rules.
- State: not built
- Backed by: skills/compositing/frameworks/product-truth-and-honest-edits.md,
  packages/finish/src/picture-check.ts,
  packages/viewer-frames/src/questions.ts
- Taught in: frameworks/product-truth-and-honest-edits.md (colour-difference
  limit, label against artwork), checklists/review-check.md.
- Gap: delta E and edge checks exist for stills encodes only; nothing
  compares a composite with a photograph. Size M.

### K16. Motion graphics and 3D product shots

- Mastery: a turntable, a gem or tower scene, a title in 3D or a
  camera move built in a scripted scene, rendered at the profile size.
- Proof task: render a turntable, a tower title with Arabic letters
  and a packshot orbit, and read the job numbers.
- Measured by: the Blender job tests and the scene-kit tests.
- Pass line: a whole turn over a whole number of frames; 4K refused
  unless asked; a title with no Arabic letters refused. Reference:
  the Blender and OpenColorIO documentation.
- State: partly built
- Backed by: skills/compositing/playbooks/put-a-product-in-a-scene.md,
  packages/edit/src/blender-tpl-turntable.ts,
  packages/edit/src/blender-tpl-tower.ts,
  packages/edit/tests/blender-tpl.test.ts,
  packages/scene-kit/tests/cameras.test.ts
- Taught in: playbooks/turntable-and-3d-jobs.md (turntable, tower
  reveal with an Arabic title, packshot orbit), tools.md (the Blender
  jobs) and playbooks/put-a-product-in-a-scene.md.
- Gap: the job tests pass without Blender (it is not installed here,
  and the tests say so); no render has been made or looked at.

### K17. Where a cut-out runs and what it costs

- Mastery: a still is cut out on the CPU, a film on a rented GPU only
  when the CPU is too slow, with the price known before the job and
  the host's yes before a client's film leaves.
- Proof task: route three stills and two films and read the place, the
  price and the stop.
- Measured by: the matte tests.
- Pass line: every job names its place and cost; a film that leaves for
  RunPod waits for the host; an unmeasured film is refused. Reference:
  RunPod's published pricing and endpoint pages, read on a dated page.
- State: built
- Backed by: skills/compositing/playbooks/cut-out-a-subject.md,
  packages/media-gen/src/matte-policy.ts,
  packages/media-gen/src/matte-runpod.ts,
  packages/media-gen/tests/matte.test.ts
- Taught in: playbooks/where-a-cut-out-runs.md (the CPU or rented-GPU
  routing, the dated price, the host's yes), cut-out-a-subject.md.
- Gap: none for the routing and cost rules. The live matte test is
  skipped, so no real cut-out was bought.

### K18. Keying and roto of filmed footage

- Mastery: a subject lifted from green screen or by roto with clean
  hair, spill and motion blur, held across every frame.
- Proof task: key three green-screen clips and roto one handheld clip.
- Measured by: a matte-quality measure and the viewer.
- Pass line: 0 fringes or holes at 200 per cent; no chatter over 3
  frames. Reference: public keying and roto tutorials.
- State: not built
- Backed by: skills/compositing/frameworks/matte-quality.md,
  packages/media-gen/src/matte.ts
- Taught in: playbooks/cut-out-a-subject.md (spill) and
  frameworks/matte-quality.md; keying a green screen is thin and the hand roto
  is briefed in playbooks/brief-the-desk.md.
- Gap: the matte route cuts out subjects by model; no keyer, no spill
  step and no edge measure. Size L.

### K19. The composite check that runs with no person

- Mastery: every composite is read by the machine checks and the model
  viewer before hand-back, and a failed question blocks it.
- Proof task: run the layers check, the profile check and the viewer's
  product and words questions on three composites.
- Measured by: the layers check, the profile checker and viewer-frames.
- Pass line: every check returns; a failure blocks the hand-back; the
  record says "checked by automated readers". Reference:
  `docs/standards/automated-review.md`.
- State: partly built
- Backed by: skills/compositing/templates/composite-pass.md,
  packages/edit/src/layers-check.ts,
  packages/viewer-frames/src/questions.ts,
  packages/delivery-profiles/src/check.ts
- Taught in: checklists/review-check.md, checklists/pre-handoff.md,
  playbooks/accept-returned-work.md, templates/composite-pass.md.
- Gap: the parts exist; nothing joins them into one blocking gate and
  the viewer needs the key (4eg).
