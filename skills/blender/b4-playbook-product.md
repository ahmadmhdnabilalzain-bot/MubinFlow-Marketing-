# Playbook: product film (turntable, exploded view, macro)

Verified: 2026-12-13 (a design from the manual and the B4 files; the
worked example is a calculation, not a render); FFmpeg `xfade` re-read
and run on FFmpeg 6.1.1 on 2026-12-14 [S19010]; GPU rate from
render-engines-and-cost.md, read 2026-12-14 [S13926].

Read for: a hero product film from brief to FFmpeg finish. Methods:
`b4-product-films.md`. Older general product rules:
`playbook-product.md` and `playbook-3d-routes.md`.

Fits: a hero product film from brief to FFmpeg finish.

Not for: the older general product rules, which are in playbook-product.md and
playbook-3d-routes.md.

## Trigger

A product (dimensions, finish, label artwork, brand colours), a hero
message and a length; the client has approved building it in 3D.

The reason comes first: whom it is for, what it must change for them and
the scenario and script it comes from. Without these there is no film.

## Steps

1. **Fidelity sheet.** List silhouette, finish and label per material,
   with a client picture for each. Done when no material lacks a
   reference. The label is applied from the client's artwork, never
   generated (`b4-generated-hybrid.md`).
2. **Model to scale.** A supplied, scanned or generated model, or the
   photograph itself (never shapes built by hand, 5bd); real size, label as
   an image texture at the print resolution. Done when a ruler empty
   reads the real width.
3. **Set.** Sweep or shadow-catcher floor; key, fill, rim; gradient
   panels for glass and metal; a built sky for reflections
   (`b4-product-films.md` section 3).
4. **Shots.** One hero (turn or reveal), two or three macros, one
   exploded view if parts matter, one end frame with pack and logo.
5. **Draft.** EEVEE or Cycles at a third size, three frames per shot;
   brand colour check on the label (`colour-ocio-aces.md`).
6. **Estimate.** Time the hardest frame at final settings; compute
   cost with 20%; get the budget approved
   (`render-engines-and-cost.md`).
7. **Render** PNG sequences per shot; the turn renders frames 1 to N.
8. **Check** (gate below), then **finish** in FFmpeg.

## FFmpeg finish

- Encode each shot: `ffmpeg -framerate 30 -i hero_%04d.png -c:v libx264
  -crf 16 -pix_fmt yuv420p hero.mp4` (24 for a cinematic film).
- Join with short dissolves (`xfade`), add the music bed
  (`tool-ffmpeg-assembly.md`); the end frame is a still held 2 to 3 s.
  `xfade` needs both inputs at the same size, pixel format and
  constant frame rate, and its duration runs 0 to 60 s [S19010]; a
  fade of `duration=0.3` at an `offset` of 0.3 s before the clip's
  end ran clean on 2026-12-14. CRF and pixel format: see
  `encoding-and-colour-settings.md`.
- Crops: 9:16, 4:5 and 16:9 from the master only if the safe area was
  framed for them (`../platform-specs/SKILL.md`); otherwise render
  the extra aspect, which costs less than a bad crop.

## Quality gate

- Label and colour match the fidelity sheet at 100%.
- Turn loop seam passes (`scripts/turntable-loop.mjs`, option --seam-check).
- No hot lights or panels visible in reflections by mistake.
- No fireflies; edges bevelled; shadow contact correct.
- Macro focus lands on the hero detail; nothing floats.
- Cost within the approved budget; machine stopped.

## Worked example (invented business)

Zahra Oud, an invented perfume house in Sharjah, asks for a 14-second
cinematic film of a new 50 ml bottle, 9:16 and 4:5.
- Brief: hero turn 10 s (240 frames), two macros of 2 s (96 frames),
  end card 2 s (flat, in FFmpeg).
- Lighting: warm key panel, gradient side panels for the glass, a dark
  sweep; caustics off; transmission bounces 12.
- Cycles timing: 14 s a frame for the turn, 18 s for the macros.
  Compute: 240 x 14 + 96 x 18 = 5,088 s = 1.41 h on an L40S at USD
  1.09: USD 1.54; plus 20% USD 1.85; AED 6.8, so AED 7
  (`render-engines-and-cost.md`).
- Finish: turn then macros with 0.3 s dissolves, end card from the
  vector logo, a quiet oud bed (licensed), to the platform's
  target (`../sound-designer/SKILL.md`).
- Gate: the label text read back correctly in the macro; seam score
  1.000 on the turn.
- Why it fits: a glossy bottle suits a turned product and Cycles with panels; an
  orbit would freeze the glass highlights, EEVEE would lose the glass, an
  exploded view has no inner parts to show.

Reason: for gift buyers, to make them ask for this bottle by name; from the
launch script.

## Failure modes

- The turn hitches: Bezier keys or frame N+1 rendered.
- Plastic look: no bevel, no reflections to sell the surface.
- Grey white backdrop: lit hard, not exposed to the brand white.
- Label shimmer: texture too small for the macro; use 4K.

## Choosing

Deepened 2026-12-14.

- Glossy or glass product: Cycles hero frames; matte products can
  go EEVEE on a GPU machine.
- A turn that must loop: frames 1 to N and the seam check; not N+1.
- A product with a label: a 4K label texture; not a small one,
  which shimmers at macro distance.
- Backdrop white on brand: expose to the brand white; not a hard
  light that leaves it grey.
- Dissolve or cut between shots: a 0.3 s `xfade` fits a product
  that stays the same between shots; a hard cut fits a change of
  scale from the hero to a macro. [judgment]
- Near alternative: a product photograph with a motion move, when
  the product exists and the budget is small.
