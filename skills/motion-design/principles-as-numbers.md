# Principles of motion as numbers

Read first, before any motion is specified. It turns the classic
principles into frames, pixels and percentages, and says which
matter for type, for interface and for character. Easing and
springs are in [easing-and-springs.md](easing-and-springs.md). Title
timing to speech is at home in video-editing `motion-and-titles.md`
and is not repeated here. Numbers marked [judgment] are starting
points that a frame check or a viewer may move.

## Time in frames

`frames = round(ms x fps / 1000)`. Work in frames, never in seconds,
so the renderer and the spec agree.

- 100 ms: 2 frames at 24, 3 at 30, 6 at 60.
- 200 ms: 5 frames at 24, 6 at 30, 12 at 60.
- 300 ms: 7 at 24, 9 at 30, 18 at 60.
- 500 ms: 12 at 24, 15 at 30, 30 at 60.

Durations in the spec are the same in milliseconds at every frame
rate; frame counts change. Round to whole frames; never ask for a
half frame.

## The duration ladder (at 30 fps)

Pick a rung by distance travelled and by how often the viewer sees
it. [judgment]

- Micro (a state change, a tick, a toggle): 3 to 4 frames.
- Small (a label, a chip, an icon pop): 6 frames.
- Medium (a card, a line of type, a panel): 9 frames.
- Large (a full-width move, a scene element): 12 frames.
- Hero (a logo resolve, a chapter opener): 15 to 24 frames.

Outside experience: user-interface guidance puts most animations
between 100 and 500 ms, with about 100 ms for simple feedback and
200 to 300 ms for large changes, and says too long is more common
than too short [S21]. Material 3 publishes 16 duration tokens: 50 to
600 ms in 50 ms steps, then 700, 800, 900 and 1000 ms [S19]. A video
viewer cannot interrupt, so keep to the lower half of those ranges.
An exit is 70 to 80 per cent of the matching entrance: popup-style
elements appear slightly slower than they disappear [S21].

## Speed limits: displacement per frame

An object that jumps too far between frames strobes instead of
moving. Measure displacement `d = distance in px / frames`.

- Without motion blur: keep `d` at 4 per cent of the frame width
  or less (43 px per frame on a frame 1080 pixels wide; 77 px on 1920
  wide). Above it, edges stutter at 24 to 30 fps. [judgment]
- With blur: blur length in pixels is `d x shutter angle / 360`.
  At 180 degrees the blur is half the per-frame step. Exposure
  time is `(angle / 360) / fps`: 1/60 s at 180 degrees and 30 fps
  [S47][S46]. Remotion's motion blur takes a shutter angle and a
  sample count; its example uses 180 and 8 [S15].
- Above 10 per cent of the frame width per frame, even blurred
  motion reads as a smear. Cut the distance, lengthen the
  duration, or cut instead of moving. [judgment]
- The largest single-frame step is `D x m`, where `D` is the distance
  and `m` the biggest share of the move the curve covers in one frame
  (the easing file gives `m` per curve at 12 frames). A 600 px move in
  12 frames on the standard curve has `m = 0.31`: a 184 px step, over
  four times the unblurred limit. Check every move; cut `D`, lengthen
  the move, or add blur.

## The principles, one by one

Source for the list of principles: the twelve principles of
animation from Thomas and Johnston, *The Illusion of Life* [S37].
All values below are [judgment].

1. **Squash and stretch.** Volume stays constant: `sx x sy = 1`.
   Character and bouncing objects: 1.15 wide by 0.87 tall on
   impact, 0.9 by 1.11 in flight. Type: never. Interface: only on a
   playful icon, at 5 per cent.
2. **Anticipation.** A pull back in the opposite direction before
   the main move: 8 to 15 per cent of the travel, 3 to 6 frames,
   then the move. Character: yes. Type: skip it; the reader loses a
   read-time. Interface: only in playful brands.
3. **Staging.** One focus per beat; movement is the loudest signal,
   so everything else is still ([choreography.md](choreography.md)).
4. **Pose to pose, straight ahead.** In a spec, write poses (key
   frames) first and the in-betweens are the curve. Straight-ahead
   (simulation) is for smoke, particles and cloth.
5. **Follow-through and overlap.** Secondary parts trail the main
   mass by 2 to 4 frames and settle 4 to 8 frames after it stops. A
   tail, hair, a trailing underline, a shadow.
6. **Slow in, slow out.** Easing. Every move that is not a
   scroll or a conveyor eases at one end at least.
7. **Arcs.** Natural paths curve. For a diagonal travel over 200
   px offset the mid point 5 to 10 per cent of the length off the
   straight line. Straight lines are right for scrolls, wipes and
   lists.
8. **Secondary action.** Starts after the main action begins,
   amplitude 30 per cent of it at most.
9. **Timing.** The duration ladder above.
10. **Exaggeration.** Character: scale peaks of 10 to 25 per cent.
    Type: 5 per cent at most. Interface: 0.
11. **Solid drawing.** Form and volume: perspective and light stay
    consistent ([three-d-literacy.md](three-d-literacy.md)).
12. **Appeal.** The brand decides ([restraint.md](restraint.md)).

## Which matter where

- Type: staging, timing, slow in and slow out, follow-through of a
  line settling. Anticipation, squash and exaggeration are
  off by default.
- Interface and data: timing, staging, easing, congruence of
  chart changes ([animated-data.md](animated-data.md)).
- Character and object: all twelve, with squash, anticipation and
  follow-through leading ([character-and-rigs.md](character-and-rigs.md)).

## Failure modes

- Moves in 3 frames or fewer on large distances: strobing. Check
  displacement per frame.
- Everything eased the same: use one curve family and vary only
  duration ([easing-and-springs.md](easing-and-springs.md)).
- A hold of 1 frame between two moves reads as a stutter; holds
  are 0 (continuous) or at least 4 frames. [judgment]
- Real overlap forgotten: all parts stop on the same frame and the
  piece looks mechanical.

## Frame width base and scaling

Every pixel size, speed and tolerance in this pack is measured on a frame
1080 pixels wide, the width of a 1080 x 1920 vertical frame. A 1920 x 1080
(1080p) frame is 1920 pixels wide, 1.78 times that, not 1080.
Rule: scale every pixel value by actual width over 1080. Per cent of
width values do not scale. Worked line: the 2 px tracking tolerance on a
3840-wide frame is 2 x 3840 / 1080 = 7.1 px (about 7 px).

## Choosing

- Frame rate: 24 fps for a film or brand-story look, 30 fps for social
  and screen pieces, 60 fps only for interface capture or a scroll
  demo the viewer will compare with a real app. [judgment] Every
  duration in this file is the same in milliseconds at any rate.
- Rung of the ladder: micro and small for feedback inside an interface
  piece; medium for cards and lines of type; large and hero for a
  logo resolve or a chapter opener. A hero rung on a repeated element
  wears out by the third view.
- Blur or no blur: no blur when displacement stays within the 4 per
  cent limit; blur (180 degrees) when a move is fast on purpose, such
  as a whip or a wipe. Not blur as decoration on slow moves.
- Which principles: type and interface pieces use staging, timing and
  easing and skip squash and anticipation; character pieces use all
  twelve. A brand at motion level 1 or 2 ([restraint.md](restraint.md))
  caps exaggeration at zero whatever the table says.
- Video against live page: a video viewer cannot interrupt, so take the
  lower half of the ranges above; a live interface is touched again and
  again, so the same move is shorter there, and every non-essential
  move needs a reduced-motion variant: replace large transforms with an
  opacity change, as the Motion library's own guidance puts it
  [S16001][S16002].

Traps: reading a spec's seconds at the wrong frame rate; checking a
move at the frame count and not the pixel distance; an anticipation on
a headline that costs the reader a beat; a bounce on a price.
