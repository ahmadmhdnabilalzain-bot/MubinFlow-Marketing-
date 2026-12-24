# Reframing

Verified: 2026-12-14

Read to change a shot's shape or size inside the edit: a punch-in, a
crop for another ratio, a push, a re-frame to hide a fault. It is the
main way to get "another angle" from a generated shot; see also
[one source, many angles](../playbooks/one-source-many-angles.md).

## The limit: pixels

A crop shows fewer pixels; blown up to the delivery size it softens.

- Compute it: the crop's width in source pixels divided by the delivery
  width. Below 1.0 is an upscale. Keep it at 1.0 or more for finished
  work. A source 1350 pixels wide, delivered at 1080, allows a punch-in
  of 125 per cent at exactly 1.0; a source 2160 wide allows 200 per cent.
- A generated clip is often made smaller than the delivery size. Ask the
  plan's `settings`: if a shot is made at 720 pixels wide and delivered
  at 1080, every crop is an upscale. Plan for it: no generation upscaler
  is used (5ay), so plan the shot size from the start or keep crops to 100
  per cent. A 720p clip may sit in a 1080p film, enlarged
  by a plain resize only, with no generation upscaler and nothing past
  1080p (5ay).
- Sharpness is measured, not guessed: the suite's `lookAt` returns
  sharpness per shot [S19]. A punch-in that loses more than a fifth of
  the shot's measured sharpness is too far. [judgment]

## Uses

- **A second angle from one shot**: a wide, a medium punch-in at 115 to
  125 per cent, a close punch-in at 150 per cent only where the source
  allows. Change the scale by one step (at least 1.25 times, [judgment])
  or 30 degrees to avoid a jump cut. A source 1440 wide, delivered at
  1080, stops at 133 per cent: that is two framings (100 and 133), not
  three, because 100, 120 and 133 are less than a step apart. Take the
  third angle from another shot or leave it out.
- **Hide a fault**: crop it out, if the fault is at an edge, by moving the
  frame, not the clip.
- **A slow push**: 3 to 8 per cent over the shot; start after the first
  motion, end before the cut.
- **From horizontal to vertical**: a 16:9 shot gives a 9:16 crop that is
  about 32 per cent of its width. Plan the shot in 9:16 from the start;
  a reframed wide is soft and loses the composition.
- **Another platform's ratio**: re-frame each shot; do not centre-crop the
  whole film. Check the subject in each shot (the suite's `lookAt`
  contact sheet).

## Safe areas

Keep the subject and words inside the platform's safe zone for each
version ([platform-specs](../../platform-specs/SKILL.md)). A reframe that
moves the subject can push it under the buttons.

## Failure modes

- A punch-in that cuts off the top of a head or the product's label.
- A push that never stops: a move has a start and an end.
- Reframing a shot with text: the text moves with it. Do text last.
- A move on a generated clip that already has a camera move: the two moves
  fight. Check the plan for the shot's camera.

## Wide to tall: the 9:16 route

A 16:9 frame at 1920 x 1080 holds a 9:16 window 608 wide (1080 x 9 / 16
= 607.5). To fill 1080 x 1920 it must be scaled 1080 / 608 = 1.78, an
upscale by 78 per cent: soft, and never made as a finished file. Three
routes, in order:

1. Make it tall: ask for shots in 9:16 through the Director, with the
   frames and the fault ([shot request](../frameworks/shot-request.md)).
   Done when each shot is at 1080 x 1920 (720 x 1280 where asked); no
   film is requested above that (5ay).
2. Letterbox: set the whole 16:9 picture across the width, 1080 x 608
   (1080 x 9 / 16), centred in the 1080 x 1920 frame. The 1312 rows left
   (1920 - 608) are two bands of 656 for the title, the line and the
   cover; keep captions and the date out of the platform's lower unsafe
   zone, in the band above the picture. Make the bands from the film's
   own palette, never from a blurred copy of the picture. [judgment]
3. A pixel-safe crop, only from the client's own footage shot larger than
   1080p (a 3840 x 2160 clip gives a 1215-wide window, above 1080:
   1215 / 1080 = 1.125). No generated clip is requested at that size. The
   export is still 1080p or 720p. Check each source.

A film cut from a trailer or a wide piece is re-cut for the tall frame:
fewer shots, larger subjects, one idea in the first two seconds, titles
placed again; a pillar of the wide edit is not a version. The lower
safe zone and the right-hand buttons come from
[platform-specs](../../platform-specs/SKILL.md).

## Methods an expert adds

- **Tracked punch-in**: key the crop to the subject, not a fixed centre,
  so a walking subject stays inside the safe area; set the keyframes at
  the start and end of the move and ease both, never a linear ramp on a
  face.
- **Scale from the largest crop, once**: set the biggest crop first and
  derive the others from it, so two shots of one subject do not differ by
  an odd 108 per cent.
- **Crop before effects**: do the reframe in the first node or the
  innermost sequence, so a grade or a blur is not enlarged afterwards.
- **Two crops from one shot** (a wide and a close) only change the size
  by one grade if they differ by 1.25 times or more; closer than that is
  a jump cut ([cuts and joins](cuts-and-joins.md)).
- **Auto-reframe tools** (the editors' own smart reframe) follow a
  subject and pick a crop; we have no seat with one, so a person who has
  one may use it for a first pass and check every shot, since these tools
  do not know a product or Arabic lettering that must stay whole. That
  they cannot know those is our judgement [judgment].

## Traps

- A crop that cuts Arabic lettering at the edge in the new ratio.
- Enlarging a clip that was already enlarged by the generation service.
- Judging sharpness on a small preview, not at 100 per cent.
- A 9:16 crop from a 16:9 source with the subject at the edge: the
  subject leaves the frame mid-shot.

## Choosing

- **Crop in the edit** fits a source at or above the delivery size
  (ratio 1.0 or more); a generated source smaller than delivery needs a
  new request at the right size, not a crop.
- **A tracked move** fits a moving subject; a **fixed crop** fits a
  still subject and a clean frame.
- **Auto reframe** fits a talking head; it does not fit product shots.
- **A new generation** fits any shot whose crop would cost more than a
  fifth of its measured sharpness; the near alternative, a generation
  upscaler, is ruled out (5ay).
