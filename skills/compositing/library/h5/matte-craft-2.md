# Matte craft 2: despill, core and edge, roto, hair, glass, smoke

Verified: 2026-12-14

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

When you need X, read from the line of Y:
- Green or blue on the edge of a subject: "Despill".
- A key with holes inside or a soft rim: "Core and edge mattes".
- A subject with no screen: "Roto method".
- Hair, glass, smoke, motion blur: "Hard edges".
- Which route for which brief: "Choosing".

## When to use

Use after `playbooks/cut-out-a-subject.md` when the first key is not
good enough: holes, spill, a halo, flicker, or no screen at all. The
tests for a finished matte are in `frameworks/matte-quality.md`. Where
the matte comes from a model, read `ai-matting.md` first.

## Despill

Spill is screen colour on the subject. A despill replaces the excess
screen channel; it must not change tones that were never spilled [S7213]
[S7208].

- Rule: limit green to a function of the other two channels. Average
  limit: g = min(g, (r + b) / 2). Max limit: g = min(g, max(r, b)).
  Mirror it for blue (limit b by r and g).
- Start: the max limit for warm skin and hair; the average limit only
  for a heavy spill. Keylight picks the despill colour from the
  subject itself: sample hair or skin, not a mid grey [S7213].
- Depart when: the subject is green or yellow-green (a lime shirt, a
  plant, a mint pack). No limit works; mask that region out of the
  despill, or reshoot the colour.
- Trap: a despill is a colour change. Judge it on the clean tones
  (shirt, product) as well as on the edge.
- Ran here: numbers below, a pixel row of skin tone (0.55, 0.38, 0.30)
  mixed with a screen (0.10, 0.70, 0.15) at 10 alphas. Both limits
  took the excess g - max(r, b) from 0.53 at the edge to 0 everywhere.
  On clean tones the average limit moved a lime tone (0.60, 0.62, 0.20)
  by 0.22 and the max limit by 0.02. Max is the safer start.
- Then put the removed green back as the new background's colour:
  add the spill amount times the background tone, so the edge takes
  the new scene's light, not grey. `light wrap` is the next step in
  `relight-with-depth.md`.
- FFmpeg has `despill` (type, mix, expand, red, green, blue,
  brightness) [S7208]; it ran here and is a draft tool. The final
  despill is done in a node tool.

## Core and edge mattes

One key rarely fits the inside and the rim of a subject. Split them.

- Rule: a core matte for the inside (hard, eroded, solid), an edge
  matte for the rim (soft, kept from the key), combined with a max.
- Start: core = key response above about 0.45 after a blur of 2 px,
  eroded by about the width of the soft edge (11 px here), then
  blurred 1.5 px. Edge = the soft key. Scale the erode with the image.
- Depart when: the subject is mostly semi-transparent (veil, glass,
  smoke). A core would make it opaque; use `Hard edges`.
- Trap: a core eroded too far leaves a gap between core and edge. It
  shows as a dark ring. Check the matte alone, then the comp.
- Ran here (numpy, OpenCV, a disc with three patches near the screen
  colour, noise 0.05): interior error of one soft key 0.0128 against
  0.0000 with the core; edge error 0.0342 against 0.0341. The core
  fixes the inside only. The rim still needs its own work: a
  separate edge key, a grain pass, a despill, an edge extend.
- Edge extend: extend the subject's own edge colour outward by 1 to 3
  px under the soft edge, so the blend takes subject colour, not
  screen colour.
- Garbage matte: a loose shape that removes everything outside the
  subject before the key. It does not touch the rim.

## Roto method

- Rule: fewer shapes with more keys is worse than more shapes with
  fewer keys. Split a body into limbs, each shape moving by one
  joint, and key it every 4 to 8 frames, then check halfway between.
  [judgment, the profession's practice]
- Start: roto at 2x the final resolution only for a hero shot; use
  the delivered resolution otherwise. Turn motion blur on so the edge
  matches the plate; set the shutter to the plate's (see
  `camera-match.md`).
- Check: play the matte against the plate at half speed. Look for edge
  chatter (edge moves with no subject move) and for pops at key frames.
  `frameworks/matte-quality.md` gives the measures.
- Depart when: a shot has 100 frames and a moving person with loose
  clothes: try the model first (`ai-matting.md`), then fix by hand.
- Trap: a perfect edge that is the wrong size. A matte 1 px small gives
  a dark rim; 1 px large gives a bright one. Test on a mid-grey.

## Hard edges

- Hair: edge key on a blurred screen, a luma key of the hair, hair
  added back over the despilled edge. Trap: a sharp roto line cuts
  the hair; never roto hair.
- Glass, liquid: key the glass as an alpha of its own plus a
  refraction pass; do not cut it out as solid. Trap: opaque glass
  looks like plastic.
- Smoke, steam: a luma or colour-difference matte used as alpha with
  the element as colour. Trap: a key from the plate leaves the
  plate's tone in the smoke.
- Motion blur: keep the soft edge; do not choke it; match the plate's
  shutter. Trap: a choked edge on a fast move looks pasted on.
- Fine fabric, veil: an edge key plus a lower-gain second key, joined
  by a min. Trap: one gain cannot hold both.

- Multipass: key the same screen with two settings (one for the
  rim, one for the inside) and join with a max or a mask. Keylight
  supports this with its Intermediate Result view [S7213].

## Choosing

- Fits a clean green or blue screen, shot with 2 m or more of
  distance and even light: key, despill, core and edge.
- Fits a subject with no screen and a fast move: model first (see
  `ai-matting.md`), then hand fix. Not roto from scratch.
- Fits a locked camera and a simple shape (a product, a door): roto
  with few shapes. Not a model; it adds edge noise.
- Does not fit: hair against a busy background. No method gives a
  clean matte; ask for a reshoot or choose another plate
  (`playbooks/when-not-to-composite.md`).
- Does not fit: a screen that is crumpled or lit unevenly beyond 1
  stop. Fix the lighting, or accept a model route.
- The guidance is the profession's practice, not a standard.
