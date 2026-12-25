# Playbook: a matte job, brief to hand-in

Verified: 2026-12-14

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

## Trigger

A subject must be cut out of a plate (a screen shot or not) and placed
in a scene, and the first key or cut-out is not good enough. Read
`matte-craft-2.md` and `ai-matting.md` first.

## Steps

1. Read the plate: screen colour and evenness, hair, motion blur,
   frame rate, compression. Write the worst frame and its number.
2. Choose the route with the `Choosing` parts of the two files: key,
   hand roto, model plus fix. Write what you rejected and why.
3. Check the licence of any model today; log it
   (`frameworks/licensed-element-log.md`). A non-commercial model on a
   paid job is not used.
4. Build the matte: despill, core, edge, edge extend. Keep each as its
   own pass so each can be switched off.
5. Test the matte alone: edge on white, black and mid grey; flicker on
   a still region; loose hair on the final background.
6. Place it: light wrap, spill and grain (`relight-with-depth.md`,
   `frameworks/grain-sharpness-and-colour-match.md`).
7. Apply by reading `scripts/comp-check.mjs spill r g b` on three edge pixels of
   the worst frame; a result above 0.02 is a fail.
8. Hand in the matte, the comp, the pass row and the log.

## Choosing

- Key: a clean even screen and little hair; cheapest, most exact edge.
- Hand roto: a hard edge, a few shots, no screen; slow, no flicker
  from a model.
- Model matte plus fix: hair or motion blur on a plain background;
  check the licence today and the worst frame, not the best.
- Near alternative: re-shoot on a screen; right when the shoot day
  exists and the shot is a hero.

## Quality gate

- Worst frame, not best frame, meets every measure in
  `frameworks/matte-quality.md`.
- Spill: no edge pixel above 0.02 of excess screen colour.
- No dark or bright rim on a mid-grey and on the final background.
- Hard cases are marked held for machine check, with frame ranges.
- Licence of every model or element is read and logged.

## Output

A composite-pass row (`templates/composite-pass.md`) with method,
alternatives rejected, measures, before and after references, and the
log lines. The matte as an alpha file at the plate's resolution.

## Failure modes

- A model matte accepted from a good frame; the bad frame is later.
- A despill that turned a lime shirt grey.
- A core eroded too far: a dark ring.
- A licence read from memory, not from the page.
- The matte is perfect and the light is wrong: stop and go to
  `relight-with-depth.md`.
