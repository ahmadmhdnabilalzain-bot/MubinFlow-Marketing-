# Playbook: cut out a subject

Verified: 2026-12-06

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

A product, person or object must be lifted out of its plate to stand
on another background, or a matte is needed for a local change.

## Inputs

The shot (or the product photograph), the shot's frame range, the
destination plate, the framework
[matte quality](../frameworks/matte-quality.md).

## Steps

1. Choose the matte source, cheapest first:
   - a supplied cut-out or a photograph on a plain sweep (best);
   - a key from a screen shot for the purpose [S2];
   - a model's segmentation, read by the blind viewers;
   - hand rotoscoping [S4]: knowledge only, no person does it here.
   Done when the source and the reason are written.
2. Read the plate: edge contrast, hair, motion blur, glass, steam,
   transparent or shiny parts, similar colours behind the subject. Each
   is a risk row with frame numbers.
3. Pull the matte as a core and an edge (garbage matte first to drop
   what is not the subject [S3]). Core alpha at least 0.98 inside the
   body; edge band kept soft where the subject is soft.
4. Treat the edge: choke 0.5 to 1 px, feather 0.5 to 1.5 px at a frame
   1080 px wide (a 1080 x 1920 vertical), then match the plate's own
   edge softness. [judgment]
5. Remove the old background's colour from the edge (despill or
   decontaminate) and check skin has not gone grey. [S2]
6. Put the cut-out on three flat backgrounds (black, mid grey, white)
   and on the real plate. Done when no halo shows on any of them.
7. Measure with the matte-quality numbers at the first, middle, last
   and hardest frames. A moving shot also gets the flicker series.
8. Mark what the blind viewers still must confirm: hair, hands, fine straps,
  glass, steam. Frames listed.

## Decision points

- Hair, fur, motion blur, glass or smoke on a busy plate: a model's
  matte is a draft. Mark `held for machine check`. No person fixes it:
  if the blind viewers reject it, change the plate or the shot.
- A shiny or transparent product (a kettle, a glass bottle): the
  matte cannot hold the reflection of the old room; shoot or generate
  it on the final background, or on black for a screen blend.
- The matte shimmers frame to frame: smooth over time, then lengthen
  the edge feather by 0.5 px; if it persists, hand fix the worst frames.
- Subject near a frame edge: matte must reach the frame edge, not stop
  short of it.

## Choosing

- Supplied cut-out or a plain sweep: fits any product photographed for
  it; best edge, no model, no licence to read.
- Key from a screen: fits a shot made for it with even light; fails on
  green clothes or hair against spill.
- Model segmentation: fits a plate with edge contrast and no hair in
  motion; a draft for the blind viewers.
- Hand roto: not a route here; change the shot.
Near alternative: a new take or the client's own new footage on the
final background; fits a shiny or
transparent product whose old-room reflection no matte removes.

## Quality gate

Edge numbers pass at the hardest frame; no coloured fringe; no old
background pixels past the edge at 200 per cent zoom; the result sits
on the real plate, not only on grey.

## Output

Matte reference (sequence or file) and its measures, for the shot's
row in the `composite-pass`.

## Failure modes

- Perfect matte on black, fringe on white: the old background colour
  stays in the edge.
- A hard "sticker" edge on a soft shot: feather and blur not matched.
- Hair cut into a helmet by a heavy choke.
- Alpha handled as straight when it is premultiplied (dark edge) [S1].
- A person's fingers clipped in the matte on a held product.

## Effort

A supplied cut-out placed: 30 minutes. A still shot, model matte
checked: 1 to 2 hours. Hand roto of a 5-second shot of one person:
2 to 4 hours or more with hands and hair. [judgment]
