# Playbook: cut a trailer

Verified: 2026-12-14

## Trigger

A brief asks for a trailer, a teaser or a film "in the manner of" one,
for an event, a launch or a film. Read
[trailer structure](../frameworks/trailer-structure.md) first.

## Inputs

The brief; the accepted clips with each one's fault-free window from the
intake; the licensed track with its BPM, time signature and sections; the
cards needed with their minimum frames; the platforms and the licence row.

## Steps

1. Count the clean frames: for every clip, out minus in plus one, then the
   sum. Done when the total and each clip's count are written.
2. Count the picture needed: the length in frames minus the cards (mark,
   title, date, end). Frame length = seconds x 24.
3. Compare. If needed is more than clean, the length cannot be cut
   without exposing faults. Slowing to 90 per cent (the floor of the
   speed range) gives clean / 0.9 frames, and a slower shot is no cure for
   a fault. Say so with the numbers, and do not fill the gap with loops,
   reverse or slow motion.
4. Choose a length that fits: whole bars of the track. Rule: the
   picture needed must not exceed 90 per cent of the clean frames, so
   at least 10 per cent stay unused for handles and choice.
   Method: bar = 4 x 24 x 60 / BPM frames; reserve = clean x 0.1;
   room = clean - reserve; the longest whole-bar length whose picture
   (bars x bar frames - cards) is at most room. Write bars, frames,
   picture, the share of clean used and the frames spare for each bar
   count tried, and the first one over. Offer the longest that passes
   to the Director, with the shortfall against the length asked.
5. Lay the sections from the track: quiet bars are set-up, build bars are
   act 2, the drop is the title, the full bars are the montage, the break
   is the button and the date. Write the timeline frame of each.
6. Set the length of each shot by stage (the table in the framework), and
   list the shots with clip, in, out, speed (90 to 125 per cent, one
   ramp at most, never on a face), timeline frames and the beat each
   cut meets. Every in and out lies inside its window. Done when no shot
   is longer than its window and no frame of a clip is used twice.
7. Check each cut against the beat grid: on a beat, or within 2 frames of
   it and said so. Cut half-beats (7 or 8 frames at 96 BPM) only in the
   last stage.
8. Hold a hands-and-faces rule: a clip with a fault after a short window
   (fused fingers, drifting eyes) is used for at most the window, or 12
   frames, whichever is less.
9. Write what each cut hides, using
   [hide or expose a fault](hide-generated-faults.md).
10. Write the requests: the sound to the `sound-designer` with
    [the sound request](../frameworks/trailer-sound-request.md), the
    effects to the `compositor` with
    [the effects request](../frameworks/effects-request.md).
11. Check the rights with the
    [rights scope check](../checklists/rights-scope-check.md) and the
    master route in [cinema master](../frameworks/cinema-master-route.md)
    (advice only: cinema masters are not sold).
12. Submit the `rough-cut` to the Creative Director with the numbers.

## Decision points

- The cold open: the strongest frame is a reason to hold it, not to open
  with it. If the Director insists, cut a version with it and one without,
  and say which you would sign.
- An action stretch in act 2 or the montage (a fight, a crash): cut it
  with [cut an action sequence](cut-an-action-sequence.md), driver
  action, and put the beat grid back at the title. Hold the empty
  frame at its end before the title silence.
- A shot needed that does not exist: use
  [clean frames and the shot request](clean-frames-and-shot-request.md);
  nothing is ordered by you.
- Vertical from a wide trailer: see
  [reframing](../frameworks/reframing.md); a crop is not the answer.
- Lettering on a product or a car that is garbled: never keep it; the
  `compositor` sets the real artwork; see the effects request.

## Quality gate

Frames add to the length; the picture is 90 per cent of the clean
frames or less; every cut sits inside a window and on a beat or
says why; sections match the bars; flashes per second are counted.

## Failure modes

- A length chosen first and a film stretched to it.
- Slow motion over a fault.
- Cards counted as picture.
- Montage shots as long as set-up shots.
- An action stretch cut on the beat, so the hits are seen twice.

## Effort

A trailer of 35 to 60 seconds from accepted clips: two to three hours.

## Choosing

- **Cold open on a hold** fits a trailer whose strongest frame earns a
  silence; **opening with the strongest frame** fits a short teaser. If
  the Director insists, cut both and say which you would sign.
- **Driver action in act 2** fits a fight or crash stretch; the beat grid
  returns at the title (see [cut an action
  sequence](cut-an-action-sequence.md)).
- **Order a shot** through the clean frames route, never by yourself.
- **Re-cut for vertical** fits a trailer whose subject can move inside
  the crop; a plain crop is the rejected alternative (see
  [reframing](../frameworks/reframing.md)).
- **Real artwork from the compositor** fits garbled lettering on a
  product or car; keeping the generated lettering is never chosen.
