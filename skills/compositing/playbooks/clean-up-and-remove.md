# Playbook: clean up and remove

Verified: 2026-12-06

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

## Trigger

Something in a shot must go: a stray object, a wrong brand mark on a
generated product, a watermark-like artefact, a rig, a person who
should not be seen, a blemish, a sensor spot.

## Inputs

The shot, the reason for removal, the rights position of the footage,
the `generation-plan` (for a generated shot, a re-take may be cheaper).

## Steps

1. Say what is removed and why. Done when one line states it. Check
   the truth rule first (product truth framework): never remove a mark
   that tells the truth about the shot, such as a regulator's badge, a
   disclosure or a safety sign. A competitor's logo is removed only
   where the right to use the footage is clear; flag it to the
   Creative Director.
2. Climb the ladder from the cheapest rung:
   1. reframe or crop it out (check the delivery size and the safe
      zones in `platform-specs`);
   2. cut to another take or shorten the shot (an edit pass matter:
      never do it inside the composite);
   3. patch from other frames on a locked shot: the clean background
      from a frame where the object was elsewhere, placed by the track;
   4. fill from surrounding pixels, patch by patch (inpainting uses
      the area around the hole [S13]); a still object on a still plate;
   5. a video inpainting model: not used (only Muse Video 2 and Happy
      Wan make video, 4pa);
   6. a new generated shot.
   Done when you have written the rung and the reason for not going
   lower.
3. For a still plate, work on one frame and carry it across by the
   track. For a moving plate, track first (track and attach).
4. Match the patch: grain, softness, light. A patch with no grain is
   a pale square.
5. Check the patch over time on a locked shot: its frame-to-frame
   difference matches its neighbour within 1 percentage point; more is
   "boiling". [judgment] Check a still of the patch at 100 per cent for
   a repeated texture tile.
6. For a logo on a generated product, ask what the shot must show. A
   real product of the client's (or one it services): the supplied
   artwork is placed over the area and tracked; a blank panel there
   reads as an error. A generic unit that only has to be believable:
   rebuild the panel from the supplied photograph of the same unit
   type, with no readable text, and check that nothing a real unit
   carries (a rating plate, a maker's badge) is missing in a way a
   viewer would notice. Either way the patch carries the plate's light,
   grain and track; "painted out" with a fill is never the answer.

## Choosing

Go by the object, from the cheapest rung up:
- At the frame edge: reframe or crop (rung 1).
- Short and in the way of the cut: another take, asked of the Film
  Editor (rung 2).
- A still object on a locked shot: patch from other frames (rung 3).
- A small still object on a still plate: fill (rung 4).
- A moving object over a moving plate: a new shot (rung 6).

## Decision points

- The object crosses a face or a hand: hold for machine check; the bench
  cannot do it. Reframe or change the shot.
- Large object (more than 10 per cent of the frame) over a complex
  background: do not fill; change the shot. [judgment]
- A simple interpolating filter (a delogo box) works on a flat
  corner mark only; on a busy area it leaves a smear [S7].
- A generated shot has the fault in 3 of 4 attempts: the fix is the
  prompt or the shot, not the patch (ask the Creative Director).

## Quality gate

Patch is invisible at 100 per cent at normal speed and in a frame
step; no boiling; no repeated tile; grain matches; no truthful mark
removed; a record of what was removed exists.

## Output

Row in the `composite-pass` with the rung used, the method and the
before and after.

## Failure modes

- A "clone" that repeats the same texture across frames.
- A removal that leaves a lighter shadow where the object stood.
- A removed logo whose reflection is still on the glass.
- Removing something to hide a defect that the viewer would be
  misled by (a claim, a result).

## Effort

A still-plate patch: the patch itself 20 to 40 minutes; with the
grain match, the 100 per cent check and a preview encode, 1 to 2
hours, which is the figure to plan. A moving-plate removal by hand
would be 2 to 6 hours a 5-second shot [judgment]; we do not do it.
