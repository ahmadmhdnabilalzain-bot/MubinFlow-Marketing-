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
3. A film is delivered at 1080p or 720p and never enlarged past 1080p
   (5ay): a 720p shot goes into 1080p by a plain resize, 1.5 times.
   [judgment on how it looks]
4. No generation upscaler is used on film (4pa, 5ay). A still that must be
   larger is made again at size by one of the three picture models. Make a
   still at the size needed. Upscale only a finished still, for print past the
   model's largest size, last, inventing no detail; never a face or a film.
5. Check the resized shot on a face, an edge and a fine texture.
6. Scale the result back down to the source size with the same plain
   resize; structural similarity should be above 0.95 [S17]
   [judgment]. A blind model viewer says if it looks right.
7. For speed: a ramp needs real source frames (25 per cent from 30 fps
   needs 120 fps). Short of them, do not slow the shot: ask for a new
   take, or the client's own high-rate footage. Never repeat or blend
   frames in a delivered film (5ai).
8. Place enlargement and added frames before inserts and graphics
   (open the job, order of work); inserts, graphics and grain go on at
   the output rate.
9. Keep the original and the result; name the service, version and
   settings in the pass for the record.

## Choosing

- No enlargement: the destination is 1080 x 1920 or less and the shot
  is at it; the usual case.
- Re-make at size: a generated shot; ask the Generation Specialist.
- Plain resize on the bench: 720p into a 1080p film; say so.
- A film past 1080p: not made.
- Slow motion without the source frames: a new take or no ramp.

## Decision points

- Text in the picture (a real label) changes after a resize: refuse.
- A face that looks different after the resize: ask for a new take.
- Slow motion wanted on a shot with too few frames: no ramp; new take.
  [judgment]

## Quality gate

Enlarged face and label match the source; no flicker added; no new
texture crawl; time and cost recorded and inside the estimate.

## Output

Row in the `composite-pass`: the resize or rate, factor, measures,
before and after.

## Failure modes

- Calling a resized soft shot a sharp one.
- Interpolating through a cut or a ramp so frames morph.
- Interpolating after the insert is placed, so its edge morphs.
- Enlarging after the product was composited: the edge turns to paint.
- A generation upscaler used at all.

## Effort

Review of a result: 30 minutes a minute of film. [judgment]
