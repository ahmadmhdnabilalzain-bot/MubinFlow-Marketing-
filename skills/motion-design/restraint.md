# Restraint: what not to animate, and motion levels

Read when the brand is serious, when a piece looks busy, and before
approving any motion that has no job. Flashing limits and reduced
motion rules are at home in video-production `accessibility.md`; this
file gives the test, a motion level to set in every specification,
and what stays still.

Fits: a serious brand, a piece that looks busy, and the approval of any motion
that has no job.

Not for: flashing limits and reduced-motion rules, which are in video-
production `accessibility.md`.

## The test

For every event ask three things.

1. Remove the movement and keep the end state. Does the viewer lose
   information? If not, cut the movement.
2. Is it the lead of its beat ([choreography.md](choreography.md))? If
   not, is it needed to support the lead?
3. Does the brand's own sheet allow it?

Guidance for interfaces says the same in its own terms: add motion
purposefully, make it optional, keep feedback brief, and avoid adding
motion to frequent interactions [S20]. The more often a viewer meets an
animation, the more subtle and shorter it should be [S21].

## Motion levels

Every specification header carries a level, set from the brand and
the sector. [judgment]

- **Level 1, still and calm.** Cuts, dissolves of 9 to 12 frames,
  fades of 9 to 12 frames, drift of 12 px at most, no overshoot,
  holds. Motion fills at most 25 per cent of frames. For law,
  accounting, medicine, banking, government-adjacent work.
- **Level 2, quiet.** Level 1 plus slides of 32 px at most, mask
  reveals, standard curves, stagger of 3 frames at most, counters.
  Motion fills 25 to 40 per cent of frames. Most corporate and
  service brands.
- **Level 3, lively.** Level 2 plus emphasized curves, scale pops of
  5 per cent, parallax of 3 per cent, pushes and wipes, shape
  transitions, 3D tilts, springs under 5 per cent overshoot. Motion
  40 to 55 per cent of frames. Retail, food, lifestyle.
- **Level 4, playful.** Level 3 plus springs under 17 per cent
  overshoot, squash and stretch, character, kinetic type, whips.
  Motion up to 60 per cent. Children, entertainment, events.

A specification never uses a vocabulary above its level. A client may
ask for more; the agent records it as a decision for the creative
director, with the reason (the brand sheet is the authority).

## What stays still

- Legal lines, disclaimers, regulatory text and licence numbers.
- Prices, figures and claims that must be read exactly: they may
  appear with a fade, never move while read.
- Long Arabic text; Arabic body copy never animates letter by letter
  and never moves while the viewer reads it.
- Real screens with live-looking data
  ([interface-animation.md](interface-animation.md)).
- A logo whose guidelines forbid distortion: no squash, no spin
  ([logo-reveals.md](logo-reveals.md)).
- The end card's contact line.

## Large and fast motion

Large-area movement is the main trigger of discomfort for viewers
with vestibular conditions; parallax and scroll hijacking are named
as problems for them, and flashing or hard colour cuts can trigger
seizures [S21]. Rules:

- A full-frame zoom or push changes scale by at most 20 per cent per
  second. [judgment]
- No full-frame rotation, no camera shake on text, no looping
  full-frame motion.
- Automatically moving content that lasts over five seconds and runs
  beside other content needs a way to pause, stop or hide it on a web
  page [S24]; in a video piece, keep any loop under five seconds or
  give it an end.
- Motion triggered by an interaction can be disabled by a person who
  asks for less motion; browsers expose that setting [S23][S26].
  Where the piece is built as a web element, provide the reduced
  variant (fades of 6 frames, no travel, no loops); for video files
  state it as a second render.
- Keep large moves out of the edges of the frame where peripheral
  vision picks them up. [judgment]

## Tone and time

- Occasions with a quiet tone (a period of mourning, a solemn
  national day, Ramadan evenings where the brand chooses calm) lower
  the level by one; the creative director and uae-market pack decide.
- A piece that is mostly words is a slide with a reason: at level 1
  and 2, stillness is the design.

## Worked mini-example

Tharwa Advisory, "Corporate tax: what changes for your company", 16:9,
45 s. Level 1. Cuts between scenes; one dissolve at the chapter turn;
every title a 9-frame fade with 12 px drift; the figures in the
deadline table fade in together and stay still for their reading
time; no counter, no spring, no whoosh. Motion fills 18 per cent of
frames. The partner reads the draft and asks for "more energy": the
agent replies with level 2 changes (a mask reveal on the headline) and
leaves the figures still, with the reason.

## Failure modes

- A serious brand with a bouncing logo.
- Motion added "to keep attention" in a piece whose content is
  strong; fix the content.
- Every number counting up, including figures that are claims.
- A parallax slow zoom of 40 per cent on a full-frame photo.
- A restraint rule used to excuse a flat piece: stillness needs
  composition, contrast and pacing.

## Web rules, read 2026-12-14

- WCAG 2.2 criterion 2.2.2 (level A): moving, blinking or scrolling
  content that starts by itself, lasts over five seconds and sits
  beside other content needs a way to pause, stop or hide it, unless
  it is essential; auto-updating content has no five-second grace
  [S16009].
- Criterion 2.3.3 (level AAA): motion animation triggered by an
  interaction can be disabled unless essential. The page names three
  ways to meet it: avoid unnecessary animation, give a control, or
  honour the system reduce-motion setting; scrolling itself is
  allowed because the user controls it [S16010].
- `prefers-reduced-motion: reduce` is a baseline feature (widely
  available since January 2020). Animations that scale or pan large
  objects are the vestibular triggers; the usual fix is to replace the
  movement with a dissolve [S16002]. Motion for React does this in one
  place: `reducedMotion="user"` turns off transform and layout
  animation and keeps opacity and colour [S16001].
- The setting lives in the system: iOS Settings, Accessibility,
  Motion; Android 9 and later "Remove animations"; macOS "Reduce
  motion"; Windows "Show animations" [S16002].

## Choosing

- Level 1 against level 2: level 1 for a brand whose clients read
  figures and make decisions on them (accounting, law, medicine,
  banking). Level 2 for most service brands. Choose by what the viewer
  must trust, not by what the client says they like. Raise a level only
  with a reason the brand sheet can support.
- Remove or soften: if the end state carries the meaning, remove the
  movement; if the movement carries the meaning (a transfer, a
  cause), keep it and soften its size, speed and repeat.
- Reduced-motion variant or none: any live page that autoplays or
  reacts to scroll needs one (fades of 6 frames, no travel, no loops);
  a rendered video needs a stills or a calmer second render, stated in
  the brief.
- Loop or end: a loop longer than five seconds beside other content
  needs a pause control on a web page; in a video, give it an end.

Traps: an animation hidden from the reduced-motion visitor that was
the only place the information appeared; a pause control that is a
tiny icon; "reduce" implemented as slower rather than as less.
