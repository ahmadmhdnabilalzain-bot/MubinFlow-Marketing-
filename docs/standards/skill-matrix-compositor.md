# Skill matrix: the compositor

Version 1, 2026-12-11. Owner direction: `LEDGER.md` 4en (mastery, a
measured proof per skill, applied to every agent in round 39). The
first two matrices are `skill-matrix-web.md` and `skill-matrix-logo.md`.

## How to read it

The seven fields and the meaning of `built` are the same as in
`skill-matrix-web.md`: a row is `built` only if its proof could be
run today, with the tool named, and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`. Each pass
line ends with the reference standard it is measured against (public
work or a published method, studied for technique only). Row ids use
the letter K.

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
- **A desk compositor** (Nuke, After Effects): a person's tool; no
  agent drives it today. The pass lines below that need it are not
  built and say so.

The agent counts as built only when every row has passed and the
owner has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 1 row. Partly built: 8. Not built: 3. Rows: 12.

## Rows

### K01. Deciding whether to composite

- Mastery: composites only where the plan declares it, and says no
  when a re-shoot, a new generation or a plain cut is the honest way.
- Proof task: take ten shots and decide, for each, composite, regenerate
  or leave; record the reason.
- Measured by: the decision sheet and a senior's blind decision.
- Pass line: the decision equals the senior's in 9 of 10 shots; every
  decision cites the playbook rule. Reference: a published visual
  effects supervisor's guide to when a shot is worth its cost.
- State: partly built
- Backed by: skills/compositor/playbooks/when-not-to-composite.md,
  skills/compositor/playbooks/open-the-job.md,
  skills/compositor/frameworks/who-does-the-work.md,
  packages/edit/src/refuse-route.ts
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
- Backed by: skills/compositor/playbooks/cut-out-a-subject.md,
  skills/compositor/frameworks/matte-quality.md,
  packages/media-gen/src/matte.ts,
  packages/media-gen/tests/matte.test.ts
- Gap: the route runs; no measure of edge quality and no live run.

### K03. A product in a scene: light, shadow, reflection

- Mastery: a real product sits in a plate with the plate's light
  direction, softness, colour, contact shadow and reflections.
- Proof task: place three supplied products into three plates and
  have two compositors mark every mismatch.
- Measured by: the panel and the light checklist.
- Pass line: 0 mismatches of direction, shadow or reflection marked by
  both compositors in 3 of 3 plates. Reference: a leading product
  photography campaign, read for light technique only.
- State: not built
- Backed by: skills/compositor/playbooks/put-a-product-in-a-scene.md,
  skills/compositor/frameworks/light-shadow-reflection.md,
  skills/compositor/playbooks/relight-a-shot.md
- Gap: the suite refuses relight and placement; a person does it.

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
- Backed by: skills/compositor/frameworks/perspective-scale-and-lens.md,
  packages/scene-kit/src/render/cameras.ts,
  packages/scene-kit/tests/cameras.test.ts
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
- Backed by: skills/compositor/frameworks/grain-sharpness-and-colour-match.md,
  packages/edit/src/look.ts,
  packages/edit/src/fix.ts,
  packages/edit/tests/colour.test.ts
- Gap: measures and a match exist; no insert-to-plate match run.

### K06. Tracking and attaching graphics

- Mastery: a graphic or product picture sticks to a moving shot,
  follows its track and keeps the shot's own sound.
- Proof task: attach a picture to a tracked point on a moving clip.
- Measured by: the plate-lock tests.
- Pass line: the picture places and follows the track every frame;
  an empty or bad track and a missing picture are refused; the shot
  keeps its sound. Reference: the published tracking and stabilising
  method of a leading desk compositor.
- State: built
- Backed by: skills/compositor/playbooks/track-and-attach.md,
  skills/compositor/playbooks/graphics-over-film.md,
  packages/edit/src/plate-lock.ts,
  packages/edit/tests/plate-lock.test.ts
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
- Backed by: skills/compositor/playbooks/clean-up-and-remove.md,
  skills/compositor/frameworks/who-does-the-work.md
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
- Backed by: skills/compositor/playbooks/repair-generated-faults.md,
  skills/compositor/playbooks/brief-enlarge-and-repair.md,
  packages/edit/tests/colour.test.ts,
  packages/finish/src/stabilise-apply.ts
- Gap: steady and denoise proved; warped parts are not repaired.

### K09. Enlargement and added frames

- Mastery: raises resolution or frame rate without softness or
  tearing, and refuses where it cannot.
- Proof task: enlarge five stills and two clips twofold and add frames
  to one; compare with a native capture.
- Measured by: a sharpness measure and the panel.
- Pass line: sharpness within 15 per cent of a native capture; 0
  tearing on the added frames. Reference: published upscaling and
  frame interpolation comparisons.
- State: not built
- Backed by: skills/compositor/frameworks/enlargement-and-added-frames.md,
  skills/compositor/playbooks/enlarge-and-add-frames.md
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
- Backed by: skills/compositor/frameworks/alpha-colour-and-bit-depth.md,
  packages/edit/src/layers-check.ts,
  packages/edit/src/layers-studio.ts
- Gap: the check exists; no two-tool read has been done.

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
- Backed by: skills/compositor/frameworks/product-truth-and-honest-edits.md,
  skills/compositor/frameworks/content-credentials-handback.md,
  skills/compositor/templates/composite-pass.md,
  packages/media-gen/src/provenance.ts
- Gap: provenance is recorded; no signing, no credential check.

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
- Backed by: skills/compositor/frameworks/phone-and-encode-test.md,
  skills/compositor/playbooks/accept-returned-work.md,
  skills/compositor/playbooks/hand-off-to-nuke-and-after-effects.md,
  packages/delivery-profiles/tests/check.test.ts
- Gap: the file check is built; no round trip with a desk tool.
