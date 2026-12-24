# Playbook: cut an action sequence

Verified: 2026-12-14

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

## Trigger

A brief has a fight, a crash, a chase or a collapse: something large
that moves, in five to nine shots of three to seven seconds, with or
without music. Also the action stretch of a trailer. Read
[action cut rules](../frameworks/action-cut-rules.md) first; the worked
example is [the reference cut](../examples/reference-the-fall-cut.md).
Not for every film (4gx): a launch, a story or a demo is cut by its own
driver ([one cut-point rule](../frameworks/cut-point-rule.md)); use this
playbook when the brief really is a spectacle sequence.

## Inputs

The shots with each one's clean window; the shot list from the
`film-producer` with each shot's head and tail line; the sound plan; the
platform length.

## Steps

1. Name the driver: action, by
   [one cut-point rule](../frameworks/cut-point-rule.md). If a track
   with beats leads, use that playbook and stop here.
2. Write each shot's head and tail in one line: what is on screen in its
   first and last 12 frames, where the carried element sits, which side
   the two parties are on. Done when 2 lines a shot exist.
3. Mark the cut type for each join, from this list only: on action; in
   dust or another element; on a sound hit; on scale; during a swing. A
   join with none of these is a risk: say why it is there.
4. Set the order of distance: the far or wide shots first, the near
   shots after, one far glimpse for the consequence, a near or low last
   shot (rule 4). Done when no two joined shots have the same size.
5. Set the lengths from the brief. The reference's nine shots, one
   option: about 5 s a shot, the two
   far shots shorter (about 4 s), the hit shot the shortest (about
   3.5 s), the others 5 to 6 s. Do not speed up the film toward the end
   unless the brief asks for it: a fight holds its length.
6. Place the sound at each cut: the hit on the cut frame or up to 12
   frames after it; a dip of about 5 dB for 4 frames before the hit on
   the first big cuts; for the cut during a swing, the hit begins 4
   frames before the cut. Write it into the `sound-designer` request
   with [trailer sound request](../frameworks/trailer-sound-request.md).
7. Check the line: the two parties keep their sides across every cut,
   unless a shot says it crosses. Done when each join has "left" or
   "right" written for each party.
8. Check the carried element in the last 12 frames of each outgoing shot
   and the first 12 of the next. Done when none is missing; if one is
   missing, trim the head or tail inside the window, or ask for a shot
   with [clean frames and shot request](clean-frames-and-shot-request.md).
9. Write the end: the last figure leaves, the frame is held about 1 s, the
   last footfall sound under it; then the card if there is one.
10. Write what each cut hides, using
    [hide or expose a fault](hide-generated-faults.md).
11. Submit the `rough-cut` with the join table (type, carried element,
    sound offset in frames).

## Decision points

- A shot that does not carry its element: cut earlier or later inside the
  window; do not add dust in post; ask the `compositor` only if the
  carry is the whole point of the join.
- A hit that arrives too late in the generated shot: shift the sound to
  the cut, not the cut to the sound.
- Fewer than five shots: the far-and-near order still applies; make the
  far shot the first and the last shot a near one.

## Quality gate

Every join has a type; no two joined shots have the same size; the party
sides are written; the carried element is in both frames of each join;
each hit has a frame offset; the end holds an empty frame of 12 frames
or more.

## Failure modes

- All the cuts on the impact, so every hit is seen twice.
- A fight that speeds up for no reason, so the end is a flash.
- Dust added in post to join two shots that do not carry it.
- The camera on the same side of the action all film long.

## Effort

An action sequence of five to nine shots: one to two hours.

## Choosing

- **Cut earlier or later in the window** fits a shot that does not carry
  its element; **ask the compositor** fits only a join whose carry is the
  whole point; adding dust in post is rejected.
- **Move the sound to the cut** fits a hit that arrives late in the
  generated shot; moving the cut to the sound would shorten the shot.
- **Far first, near last** fits fewer than five shots; with more, use the
  full far-and-near order in [action cut
  rules](../frameworks/action-cut-rules.md).
- **A calm cut** fits a film that is not spectacle; these rules are for
  an action driver only.
