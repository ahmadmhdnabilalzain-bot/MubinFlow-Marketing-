# Playbook: enlarge and add frames

Verified: 2026-12-06

## Trigger

A shot is smaller than the delivery needs, or its frame rate is too low
for the speed asked (a slow-motion ramp, a 24 fps shot in a 30 fps
piece with visible judder).

## Inputs

The shot and its size and rate (file data), the destination sizes (the
`production-plan` Right size rows), the `generation-plan` row (was the
shot generated at its best size?), the rough cut's speed changes.

## Steps

1. Ask first whether it is needed. Take the smallest output that
   serves each destination: a vertical short on a phone is shown at
   1080 x 1920 or less. A shot at that size needs no enlargement.
   Done when each destination has its needed size next to the shot's.
2. If the shot was generated, ask whether it can be generated again at
   the size (the Generation Specialist's decision; a re-render is often
   better than an enlargement). Record the answer.
3. If enlargement is still needed, say how much: scale factor from the
   shot to the target. Up to 1.5 times a good enlargement is
   close to invisible; at 2 times the added detail is invented; at
   more, faces and text suffer. [judgment]
   A film never takes a generation upscaler and nothing goes past
   1080p: its enlargement is the plain resize (4pa, 5ay). Model
   enlargement is for stills only.
4. Route: the bench scales the picture by a plain resize and says so;
   it does not add detail. Adding detail to a still needs an
   enlargement service (see
   [enlargement and frames](../frameworks/enlargement-and-added-frames.md)):
   an `effects` asset of the signed generation plan. No row, no
   request.
5. Test on a short span first (two seconds with a face, an edge and a
   fine texture). Compare the result with the source scaled plainly:
   look for invented detail, changed faces, crawling texture,
   changed text, flicker.
6. Measure with the full-reference measure against the plain resize of
   the same source: structural similarity in the face area should
   stay high (above 0.9 is a reasonable floor) [S17] [judgment]. Also
   scale the result back down to the source size: it should return to
   the source above 0.95 (round-trip check, enlargement framework). A
   score cannot say the result looks right: a blind model viewer looks.
7. For added frames: say the speed: a ramp to 25 per cent from 30 fps
   needs 120 fps source. Frames are true in-between frames, never held,
   repeated or blended ones (5ai); otherwise the ramp is refused. A
   model's interpolation tears on fast or complex motion and smooths
   texture [S12]. Test a span with hands and fast edges.
8. Place enlargement and added frames before inserts and graphics
   (open the job, order of work); inserts, graphics and grain go on at
   the output rate.
9. Keep the original and the result; name the service, version and
   settings in the pass for the record.

## Choosing

- No enlargement: the destination is 1080 x 1920 or less and the shot
  is at it; the usual case.
- Re-render at size: a generated shot; ask the Generation Specialist.
- Plain resize on the bench: factor to 1.5; says so in the pass.
- Enlargement service: stills only, factor 1.5 to 2 on a picture worth
  the estimate; test a face and a label.
- Another shot: factor over 2.
- Added frames: true in-betweens only, tested on hands and fast
  edges; else no ramp (5ai).
Near alternative: a longer slow motion from a high rate at source;
needs the shoot to have recorded it.

## Decision points

- Face in the shot is invented by the enlarger and differs from the
  source: refuse the result; the job returns to the brief.
- Text in the picture (a real label) changes: refuse.
- Frame interpolation on a locked, slow shot: usually good; on a hand
  moving a product: usually wrong; refuse the ramp.
- Time slow down needed on shot-rate footage: ask for a short ramp
  of 6 to 15 frames, not a long slow-motion. [judgment]

## Quality gate

Enlarged face and label match the source; no flicker added; no new
texture crawl; time and cost recorded and inside the estimate.

## Output

Row in the `composite-pass`: the enlargement or frames, the service,
factor, measures, before and after.

## Failure modes

- Enlarging a soft shot to 4K and calling it cinema.
- Interpolating through a cut or a ramp so frames morph.
- Interpolating after the insert is placed, so its edge morphs.
- Enlarging after the product was composited: the edge turns to paint.
- A service bought outside a signed asset.

## Effort

Test span: 20 minutes plus the service's time. Review of a result: 30
minutes a minute of film. [judgment]
