# Example: Qamar Cafe, model matte and a clean plate

Verified: 2026-12-14

Qamar Cafe is a fictional specialty cafe in Abu Dhabi. No real client
or figure is meant.

## Brief

A 12 s ad: the barista, shot in front of a busy window, is to be placed
on a plain warm wall for a 9:16 story; a stray sign and a passing
customer must come out of the cafe plate.

## Reading the brief

- No screen: the matte must come from a model or hand roto.
- Hair and a loose headscarf edge: a soft rim. A hijab or ghutra
  edge needs a soft edge and no recolour; the dress is shown as worn
  (`uae.md`).
- The customer crosses the frame; the camera is locked.

## Route chosen

1. Matte: a first-frame prompt on a segmentation model (SAM 2 code is
   Apache 2.0 [S7200]), then a trimap step and a soft pass; the model
   was not run here (no GPU), so the pass says "held for machine check"
   with the frame ranges for the arm and the headscarf.
2. Edge: edge extend of 2 px, despill is not needed (no screen), light
   wrap from the warm wall at sigma 8 px and strength 0.25, eroded
   mask.
3. Clean plate: the shoot gave 4 s without the customer; locked camera,
   so the patch is placed with no track. Grain matched.
4. The sign: small, flat, on a wall; classical inpaint after a 4 px
   dilate (a 6 by 6 spot gave a mean error of 3 of 255 in the test).
   The cafe's own name sign was not touched (a truthful mark).
5. Phone test at 9:16 safe areas (`frameworks/safe-areas-and-bands.md`).

## Alternatives rejected

- Not Robust Video Matting first: it fits a person, but its GPL-3.0
  licence use is for the owner to read [S7201], and the cloth edge
  needs a hand fix either way.
- Not MatAnyone or ProPainter: non-commercial licence [S7205, S7204].
- Not temporal fill for the customer: the camera is locked and a clean
  plate exists, which is cleaner.
- Not a generated fill on the wall: a brick or pattern would invent
  detail; the wall is plain, so a patch is enough.

## Gate and hand-in

Edge on white, black and the warm wall; flicker measure on a still
region; the headscarf edge on the worst frame at 200%; log lines for
the model and any element.
