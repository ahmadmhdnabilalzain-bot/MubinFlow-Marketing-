# Keying, spill and rotoscoping

Verified: 2026-12-14

We never shoot or reshoot: where this page says to, ask the client for
another file, or generate the shot.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when a subject must be separated from its background: a green or
blue screen, a plain wall, or any shot with no screen at all. The
agent cannot sit at a desk and pull a hard key; this file says what
it specifies, what it measures and what the system does instead.

**No shoot is sold.** "Reshoot" here means asking the client for a new
take of their own footage, or generating the shot.

## What each party does

- **The agent specifies**: the key type, the plate requirements, the
  matte quality targets, the edge treatment values, the despill
  method, the background plate and its light, the shots to repair or
  reshoot. It writes the checks.
- **The agent checks**: matte measures and edge strips from sampled
  frames and the computed series; the result on the new background.
- **The system does not do**: a difficult key (fine hair, motion
  blur, glass, smoke, a screen with a shadow fold) by hand, or hand
  rotoscoping. It re-lights, cuts the shot or generates a clean plate.
  It never claims a hard key is done from a tool's default setting.
  Mark `held for machine check` and say which frames.

## Chroma key

A chroma key removes a chosen background colour; green and blue are
used because they sit far from skin tones [S38]. Choose:

- Green when the subject has no green: the green channel has carried the
  strongest signal and so the cleanest key [S38]; clothing and props are
  checked so none duplicates the screen colour.
- Blue when the subject wears or holds green, or for a dark scene
  with blue spill that suits the look.
- No screen at all when the idea can use a plain wall and a roto.

Plate requirements the agent checks in sampled frames and file data:

1. Screen luminance is even: sampled patches within plus or minus 10
   per cent of each other. [judgment]
2. No clipped screen: pixels not at 255 in any channel.
3. Chroma resolution: 4:2:2 or better where possible; 4:2:0 compressed
   footage has soft chroma and keys with a ragged edge (file data,
   input 6). [judgment]
4. Distance from subject to screen: far enough that screen colour does
   not scatter onto the subject; light reflected onto the subject is
   called spill [S38].
5. Hair, motion blur and shadow zones listed by frame range.

## The key, in order

1. **Pull** the screen colour, then tune screen balance.
2. **Garbage matte** out everything beyond the screen.
3. **Core matte**: clip so the subject's body is fully opaque
   (alpha at least 0.98) and the screen fully clear (alpha at most 0.02).
4. **Edge matte**: keep detail in hair and soft edges; do not clip it.
5. **Despill**: remove the screen colour from the subject. A common
   rule for a green screen limits green to the average of red and
   blue on every pixel: `g = min(g, (r + b) / 2)`. [judgment]
6. **Edge treatment** as in [compositing-basics.md](compositing-basics.md):
   choke 0.5 to 1 px, feather 0.5 to 1.5 px.
7. **Light wrap**: a few pixels of the new background's colour bleed
   at the edge at 5 to 15 per cent, so the subject sits in the scene.
8. **Match** blacks, whites, grain.

## Measures and targets (measured on a frame 1080 pixels wide)

A 1920 x 1080 frame is 1.78 times that: scale each pixel value by actual
width over 1080 ([principles-as-numbers.md](principles-as-numbers.md)).

All starting values. [judgment]

- Core holes: fewer than 0.2 per cent of core pixels below 0.98 alpha.
- Screen clear: fewer than 0.2 per cent of background pixels above 0.02.
- Transitional band (alpha between 0.05 and 0.95): 2 to 4 px thick on a
  sharp subject, up to 10 on blur or hair. Thicker is a soft key.
- Fringe: in a 3 px band outside the matte, the screen channel
  exceeds the larger of the other two by no more than 8 levels
  (a green fringe: `g - max(r, b)`).
- Matte area change frame to frame under 2 per cent for a subject that is
  not moving into or out of the shot; a larger change is matte
  flicker.
- Flicker is also read from the matte's edge: the count of band pixels
  that toggle between 0.05 and 0.95 on two frames in a row.

## Automatic subject separation

A segmentation tool can cut a subject from a plain background without a
screen. It is acceptable for medium shots with clean edges and short
lengths. It struggles with hair, motion blur, thin objects, and
similar colours. Check the same edge and flicker measures, and a blind
model viewer checks hair and hands. Offline tools of the product may be used
when they exist; do not buy a paid generation call for it (see
[code-or-generation.md](code-or-generation.md)).

## Rotoscoping

Rotoscoping started as tracing film frame by frame to produce
realistic action; in visual effects it now means making a matte by
hand for an element on live-action footage [S40]. The method that a
hand rotoscoper follows (the system does not use it):

1. Split the subject into parts that move on their own (head, torso,
   each arm, hand) with a spline each.
2. Key every 4 to 8 frames, then fix the frames in between that
   drift; fast moves need a key every 2.
3. Feather each part to match motion blur: feather equals blur
   length in pixels.
4. Combine parts into one matte; check overlaps do not leave holes.
5. A quick pass at half resolution first.

The agent's part is to size the job: list the shots, frame counts and
parts. By hand a 5-second one-person shot is about 2 to 4 hours, more
for hands and hair [judgment], and no one in the agency does it: cut
the shot, re-light it or generate a clean plate. Check any matte with
the measures above.

## When to push back

- Fine hair in a moving 4:2:0 shot with an uneven screen: reshoot or
  change the background to a plain wall.
- A transparent or reflective subject (a glass of water, a kettle):
  a clean key is not realistic; shoot on black with a screen
  blend, or on the final background.
- A shot that needs a hand matte: say so, offer a simpler idea.

## Checks

From code measures and the watching note (first, middle, last of each key
shot, plus the
hardest frame):

1. The measures above.
2. The result on the final background at 100 per cent zoom crop of the
   edge.
3. Matte flicker series over the shot.
4. A blind model viewer checks hair, hands and any fringe at 200 per
   cent zoom
   (`held for machine check`, frames listed).

## Failure modes

- A despill that turns skin grey-magenta: reduce despill amount, then
  restore skin saturation locally.
- A choke so strong the hair is a hard helmet.
- A key that looks right on black but fringes on white.
- A background plate lit from the wrong side.

## Read today

FFmpeg's `chromakey` filter takes `color`, `similarity` (0.01 matches
only the exact key colour, 1.0 matches everything) and `blend` (0.0 makes
each pixel fully clear or fully kept; higher values give semi-clear
edge pixels) [S12520]. Start at similarity 0.10 to 0.15 and blend
0.05 on clean green, then raise similarity only until the background
clears; every step up eats edge detail and hair. [judgment]

## Choosing

- Chroma key: fits footage shot on a lit green or blue screen. Does not
  fit a subject wearing the key colour, or a messy screen; then roto.
- Green against blue: green fits most skin and clothing; blue fits a
  green product or a night scene. Pick by the subject's colours.
- Automatic subject separation: fits a quick plate with a clear
  subject and soft needs (a social cut). Does not fit hair against
  a busy ground, fine hands or a client's hero shot; cut it, ask for
  a new take or generate a clean plate.
- Hand roto: not done here. For a shot with no screen and a long
  hold, cut it short, or choose a still cut-out with a parallax move.
- Pushing back: if a plate cannot key cleanly, say so in the report
  and offer a reshoot, a still cut-out or a different framing.

Traps: despill skipped (a green edge on hair); a feather applied before
the core is solid; a key tested only on a light ground; a hard
`blend` of 0 that makes edges look cut with scissors.
