# Playbook: one source, many angles

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

The film has few shots, or one long generated clip, and needs the
variety of several; or several clips show one subject from planned
angles and must join as one place.

## Steps

1. Count what the plan gives: shots, clips, minutes of footage. Done when
   you can state the film needs N cuts and the source gives M.
2. If M is less than N, choose: (a) a longer shot with something else
   changing, (b) more angles by reframing, (c) a still held with a push,
   (d) a new shot, asked for through the Director.
3. Angles from one clip ([reframing](../frameworks/reframing.md)): a
   wide, a medium at about 115 to 125 per cent, a close at no more than the
   pixels allow. Change the scale by a step at each cut. Done when no two
   cuts in a row differ by less than one step or 30 degrees.
4. Angles from one take, in time: two cuts back to the same clip are
   allowed if the second shows a different part (slip the window) and
   the first is no longer fresh in the viewer's eye (at least 36 frames
   between).
5. Angles from several clips of one place: choose the shared element
   (the cup, the hand, the light) and cut on it; look at the light
   direction and the colour balance of each with `edit_look`
   [S19]. Done when each pair matches or is marked for the `colourist`.
6. Multi-camera alignment: where real footage from several cameras is
   supplied (a client's film), align by sound with the suite's
   `align` (the clap's onset; confidence above about 5 is a clear match
   [S19]). Generated clips have no shared sound; match by picture only.
7. Cutaways: three cutaways in 30 seconds of speech is the working
   minimum for a talking piece [judgment]; for a film of generated shots,
   one macro or detail every 3 to 4 shots.
8. Write the angle plan in `shots`: for each row the angle, its crop, its
   source.

## Decision points

- A crop that would be an upscale: refuse it and use the shot's own scale.
  No generation upscaler is used and nothing is requested past 1080p
  (5ay); only a plain 720p to 1080p resize is allowed.
- A person's face from two angles generated separately: the face will
  not match; never cut between them. Keep one person to one angle per
  scene, or use a character reference in the plan.
- A "long take" feel is wanted: the film must be one take; do not cut to
  hide a drift; shorten it.

## Quality gate

Each cut changes scale or angle; each crop keeps a pixel ratio of 1.0
or more; matched pairs are listed.

## Output

The `shots` rows with their crops; open issues for the colour and any
asked-for shot.

## Failure modes

- A "jump cut" made by two near-identical crops.
- Multi-angle cuts across a gaze: eyelines cross.
- Reframed sharpness lost: measure it.

## Effort

30 minutes for a film built from three clips.

## Choosing

- **Crop at the shot's own scale** fits a source at or above delivery
  size; a crop that would upscale is refused.
- **One person, one angle per scene** fits a face; cutting between two
  separately generated angles of a face is never chosen.
- **A true long take** fits a "long take" feel; cutting to hide drift is
  rejected: shorten it.
