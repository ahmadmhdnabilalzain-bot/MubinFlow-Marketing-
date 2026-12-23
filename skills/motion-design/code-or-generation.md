# Code or generation: how a shot is made

Verified: 2026-12-14

Read when a shot could be drawn in code, filmed or asked of a
generation service. The route is the agent's choice for the job. Code
(the studio, HTML5 Canvas, SVG, Three.js, WebGL and GLSL, HyperFrames,
Blender), filmed or photographed material and generation are routes
among each other: none is the answer to everything and none is a
sketch by nature. A paid generation call is never the default.
Requests, models, the attempt rule and fallbacks are in
[media-generation](../media-generation/SKILL.md); this file decides
whether to go there at all.

## What is judged, and what makes a render cheap

- **The result beside its references**: would the five leading
  companies of the client's field in the world put it on their own
  page (`docs/standards/quality-bar.md`). Correct measures (legibility,
  safe zones, loudness) are the floor under that question, never the
  answer.
- **Cheap or finished, whatever the route**: movement that obeys
  weight and physics; light, shadow and material; depth of field;
  motion blur; pacing and easing; clean edges; colour and finish. A
  piece that lacks these is not finished, however clean its measures.
- Until a blind model viewer has laid the piece beside its
  references, it has no score for craft.
- A client's own product, place, person or result is shown as it is:
  from the client's files and pictures, whatever the route
  ([product-and-hook-frame.md](product-and-hook-frame.md), media-generation
  `product-fidelity.md`, [compliance](../compliance/SKILL.md)).

## The ladder, cheapest first

Cost and risk order the routes; it never says one is lesser work.

1. **Code sets it.** Type, charts, interface screens, the logo,
   licensed icons, gradients, patterns, particles with a seed, colour,
   light, sky and ground, a camera move over a supplied still. A thing
   a viewer would name (a product, a device, a room, a person) is never
   made here: it comes from a file.
2. **A photograph with motion.** The client's real photo, with a
   slow zoom, pan or a 2.5D parallax
   ([three-d-literacy.md](three-d-literacy.md)).
3. **The client's own footage or licensed footage with the right to
   use it** (video-production `ugc-and-rights.md`), edited and
   graded.
4. **A new shoot**, when a person or real place is the point.
5. **Generation**, when none of the above can make the shot well and
   the shot is not one of the "never" list below.

Write the choice on the sheet: "code: <why>" or "photo with motion:
<why>", beside media-generation's "template render: <why>". The why is
a reason of the job. Delivering without a generation is a success.
[judgment]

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
- Lit, shaded, physically simulated scenes (Three.js, Blender,
  WebGL and GLSL): falling, pouring, colliding and settling things,
  with depth of field and motion blur.
- Layout animatics: simple shapes that place and time a piece before
  the final render ([product-and-hook-frame.md](product-and-hook-frame.md)).
- Illustration, where the brand's documented style is illustration.

## What code finds hard

Natural human motion, hands pouring or holding, faces, animals,
landscapes, fabric in wind, a believable crowd. Code reaches these
only with a real simulation or rig and the time to light and finish
it; otherwise choose footage, a photo or generation, for that reason
of the job, written on the sheet.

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
  `viewer-or-check` marker applies to smoothness.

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

- **A render delivered with cheap craft, on any route.** Recognise it:
  objects that fall without weight, flat fills where light and
  material are expected, no depth of field, no motion blur, stiff
  timing, hard aliased edges, and a clean set of measures with no one
  able to say which reference piece it stands beside. Correct
  legibility, safe zones and loudness are the floor and do not make it
  finished. Instead: name which of the craft items above is missing,
  fix it on the route chosen (a physics step, a light and a shadow, a
  blur, an easing curve) or change the route for a reason of the job,
  and have the piece laid beside its references by blind model viewers
  (`packages/viewer-frames`) that did not make it
  (`docs/standards/quality-bar.md`).
- Generating a background that a gradient would serve.
- Generating a shot that includes a logo or the product's label.
- Spending the second attempt on wording when the model cannot do the
  action.
- A generated clip left at its own grade next to client footage.
- Deciding by taste rather than by the job.

## Choosing

Pick the route per shot, not per piece. [judgment]

- Code (SVG, canvas, HTML, Remotion): fits type, interfaces,
  diagrams, data, logos and anything with exact geometry or text in
  two scripts. Does not fit organic light, skin or fabric.
- Footage or a client photograph with light motion (push-in, parallax
  from a layered still): fits a product or place the client owns.
  Does not fit a subject with no clean source.
- Generation: fits a texture, a background or a mood plate that is
  not the product and carries no text. Never for the product, a
  face of a real person, a logo or Arabic text; check the licence
  and the platform's label rule for generated media.
- A lit 3D model: fits a product that must turn or be shown from
  many sides. Costs modelling time; see the 3D literacy file.
- Mixed: a coded frame over a plate. The default for adverts: the
  words are code, the picture is real.
- Decision order: code if exact; footage if real; model if it must
  turn; generation only for what nobody sees closely.

Traps: generation for text; one generated clip stretched to a
15-second piece; a coded shot with no light that reads cheap
([depth and richness](depth-and-richness.md)); a licence read once and
trusted for every later clip.
