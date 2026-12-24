# Recipe: fragrance and glass (liquid, smoke, macro)

Verified: 2026-12-11

Built on [composite or generate](../playbooks/composite-or-generate.md)
and [photo request](../playbooks/photo-request-and-clock.md). The bottle
is the real product to the pixel; the generator makes what moves around
it. Prompts are built through the [prompt method](prompt-method.md).

## The split

- Generated, with no bottle in frame: smoke, a pour into a bare glass or
  a dark pool, droplets, a light sweep, a surface of stone or silk.
- Real, composited: the bottle, cap, label, glyphs and dots, from the
  photographs or the printer's artwork.
- Set by the designer: any name, tagline or Arabic lettering.

## Liquid

1. One liquid, one vessel, one move: "amber oil pours in a thin steady
   stream into a clear glass bowl, from 10 cm". Name colour, thickness
   (thin, syrup) and height. Say what does not happen: no bubbles, no
   splash crown, no hands.
2. Keep the shot short (2 to 3 s made plus handles). Flicker grows with
   length; the repair is a shorter shot, fewer particles in the wording,
   then Video Deflicker before the grade, one change at a time.
3. Slow motion is a word the model reads loosely; ask for "slow, heavy
   flow" and slow it in the edit.
4. Accept rows: stream unbroken from start to end (watching note), no flicker on
   the
   surface, colour matches the reference swatch, no bottle, no label.

## Smoke

1. Smoke is made on a dark plain background so the compositor can lift
   it by luminance: "a single thin ribbon of pale smoke rising in still
   air against black, soft side light from the left, no sparks".
2. Rising slowly, one source. Many plumes flicker and merge.
3. Make two or three plates with different drift and let the compositor
   choose; never ask the model to place smoke around a bottle.
4. Accept rows: black stays black, edges soft not blocky, drift in one
   direction, no shape that reads as a face or letter.

## Macro

1. Macro of liquid, glass or a surface is generated: "extreme close-up of
   a droplet sliding down curved glass, shallow focus". The cap, label
   and metal parts in macro come from the client's photographs or renders,
   not generated.
2. A macro of a real part (the cap's thread, the label's ink) needs the
   client's macro photograph. If none, the shot is cut.
3. Accept rows: depth of field consistent, no extra reflections of
   an invented room, scale believable.

## The turn

A 360 degree turn needs four sides and the cap top and underside, or a
3D model made from them. Without them, front view, slow push-in, macro of
the visible cap.

## Failure modes

- A model told to put the bottle in the smoke: the cap and label drift.
- Many particles in one wording: flicker.
- Hands holding the bottle: six fingers.

## Choosing

Pick by what moves:

- The bottle: always the real product, from the client's photographs; never
  generated.
- Liquid, smoke, petals, light: generate behind or around the
  composited bottle, then composite (`playbooks/composite-or-generate.md`).
- A macro of the glass or label: composite the client's real macro.
- The turn (rotation): the client's turntable photographs or 3D scan; a model
  warps the label.
- Near alternative: generate the full shot including the bottle. Right
  for a mood test, never for delivery.

## Decision rule

If the bottle appears in frame for more than a second, it is the real
product to the pixel. The generator makes what moves around it.
