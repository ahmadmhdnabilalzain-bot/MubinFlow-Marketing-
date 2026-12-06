# Code or generation: how a shot is made

Read when a shot could be drawn in code or asked of a generation
service. The rule: where code can draw it, code draws it. A paid
generation call is never the default. Requests, models, the attempt
rule and fallbacks are in [media-generation](../media-generation/SKILL.md);
this file decides whether to go there at all.

## What the piece is about decides how far code goes

A piece about software, a service, an offer or a figure may be motion
graphics from the first frame to the last, and be finished work at the
level of its references. A piece about a physical product, food, a
place or a person is built on real or photoreal picture material
(rungs 2 to 5 below); code dresses, letters and assembles it, and a
piece drawn wholly in code is a sketch of the idea, unless
illustration is the brand's own style. Which tool does what is in
[toolbox.md](toolbox.md). [judgment]

## The ladder, cheapest first

1. **Code draws it from the client's files.** Type, shapes, charts,
   screens, device frames, logos, patterns, gradients, procedural
   texture, particles with a seed, a camera move over a supplied
   still, a 3D product from the client's CAD.
2. **A photograph with motion.** The client's real photo, with a
   slow zoom, pan or a 2.5D parallax
   ([three-d-literacy.md](three-d-literacy.md)).
3. **The client's own footage or licensed footage with the right to
   use it** (video-production `ugc-and-rights.md`), edited and
   graded.
4. **A new shoot**, when a person or real place is the point.
5. **Generation**, only when none of the above can make the shot and
   the shot is not one of the "never" list below.

Write the choice on the sheet: "code: <why>" or "photo with motion:
<why>", beside media-generation's "template render: <why>". Delivering
without a generation is a success. [judgment]

## What code draws well

- Anything made of text, lines, flat shapes, brand colours and
  supplied artwork; anything that must be exact (price, figure,
  label, Arabic lettering, logo).
- Anything that must be repeated in many sizes or languages
  ([templates-and-systems.md](templates-and-systems.md)).
- Particle and light effects that are abstract: dust, confetti,
  sparkles, light sweeps, noise grain, bokeh dots, with a seed so
  every render is the same [S8].
- Backgrounds: gradients, mesh shapes, patterns, subtle motion
  textures drawn from noise functions.
- Simple lit objects: a cup, a box, a bottle drawn from dimensions
  and the client's artwork, as a graphic element or a test, not as the
  finished film of a physical product (see above).

## What code cannot draw

Photoreal human motion, hands pouring or holding, fluid and smoke with
natural behaviour, faces, animals, landscapes, fabric in wind, a
believable crowd. Choose footage, a photo, or generation.

## What generation must never be asked for

Text, logos, Arabic lettering, screens of real software, charts,
real people's likenesses without consent, a product the client sells
unless the pipeline keeps the client's own file as the product
(media-generation `never-in-a-request.md`).

## Deciding a shot

1. Name the shot in one line and its job in the piece.
2. Mark each element: exact (code), natural (footage or generation),
   brand (supplied file).
3. If any element is natural and no footage exists, ask: can the job
   be done without that element (a still, a graphic, a cut)? Prefer
   that.
4. If generation remains, estimate the worst-case number of calls from
   media-generation's attempt budget, and say what is dropped if the
   second attempt fails.
5. Hand over to media-generation to write the request.

## After a shot is generated

A generated clip is footage to be matched, not a finished layer.

- Size and rate: conform to the spec; never enlarge for a bigger frame.
- Grade and colour: to the grade notes and the rest of the piece
  (video-editing).
- Overlay in code: logo, price, words and Arabic lettering from the
  client's files go on top, in the clear space the request left.
- Keying or masking a generated subject needs the same measures as
  any key ([keying-and-roto.md](keying-and-roto.md)).
- Motion blur and grain match the shot beside it
  ([compositing-basics.md](compositing-basics.md)).
- Judge it as media-generation's judging file says; the pack's
  `viewer-or-person` marker applies to smoothness.

## Worked mini-example

Rimal Roastery, a 6-second hero loop of steam over a cup, 1:1.
Options: (a) generate a steam clip; (b) draw steam in code as 24
soft sprites rising on seeded paths with blurred edges, blended
with screen mode over the client's cup photograph. Choice: (b). The
cup is the client's real product, so the product stays true; the
render is deterministic; no call is spent. If the client wants
real hands pouring, (b) fails and the shot moves to footage or, if
that cannot be shot, a generation request with the cup supplied as
a reference and a fallback to the still.

## Failure modes

- Generating a background that a gradient would serve.
- Generating a shot that includes a logo or the product's label.
- Spending the second attempt on wording when the model cannot do the
  action.
- A generated clip left at its own grade next to client footage.
- Deciding by taste rather than by the ladder.
