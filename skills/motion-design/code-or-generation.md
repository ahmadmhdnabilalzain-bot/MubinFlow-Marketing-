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

**Code may draw lettering only** (the owner's rule): a wordmark, a
monogram, a headline, moving or 3D type, at top craft; a name merely
typed in a font fails. Also allowed: small one-colour menu icons and bars
or lines of real figures. No object, logo symbol, illustration, device,
screen, steam or other picture is drawn by code. Particles may move over a
real picture and never form one.

**In place of a drawn picture or background** (5bc), always one of three:
a generated picture or film from the client's own idea, the client's real
material, or a plain ground (one or two colours). A shader only lights,
bends or grades one of the first two.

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

1. **Code sets it.** Lettering, the charts of real figures, plain colour
   fields and gradients, over supplied or generated pictures, and a
   camera move over a still. A thing a viewer would name (a product, a
   device, a room, a person, a sky) is never made here: it comes from a
   file.
2. **A photograph with motion.** The client's real photo, with a
   slow zoom, pan or a 2.5D parallax
   ([three-d-literacy.md](three-d-literacy.md)).
3. **The client's own footage, with the right to use it; no stock
   footage** (video-production `ugc-and-rights.md`), edited and
   graded.
4. **Generation**, when none of the above can make the shot well and
   the shot is not one of the "never" list below. A shoot is not sold:
   use the client's own photographs and footage, or generate.

Write the choice on the sheet: "code: <why>" or "photo with motion:
<why>", beside media-generation's "template render: <why>". The why is
a reason of the job. A visual is done only with a model call on its
record (4yt).

## What code draws well

- Lettering: headlines, prices, labels, Arabic lettering and moving or
  3D type that must be exact, over a picture or a plain colour field.
- Bars and lines of real figures, and small one-colour menu icons.
- Anything that must be repeated in many sizes or languages
  ([templates-and-systems.md](templates-and-systems.md)), with the
  logo and pictures placed from supplied files.
- Layout animatics that are never delivered: simple shapes that place
  and time a piece ([product-and-hook-frame.md](product-and-hook-frame.md)).

## What code may not draw

Objects and every other picture: people, hands, animals, landscapes,
products, liquids, smoke, steam, scenes, backgrounds made as pictures,
illustrations, device frames, app screens and logo symbols. Take them
from the client's files or footage, or generate them, and say so on the
sheet. Particles are code only when they move over a real picture.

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

- Size and rate: conform to the spec. A 720p shot may go into a 1080p
  film by plain resize (5ay); no generation upscaler, nothing past
  1080p. 30 to 60 fps, or 24 if cinematic (5ai).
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
Steam is a picture, so code does not draw it. Options: (a) generate the
steam on the client's cup photograph; (b) a slow push-in on the still.
Try (a) with the cup supplied as the reference and the still as
fallback, or (b) alone if the steam is not needed. The cup is the
client's real product, so the product stays true. If the client wants
real hands pouring, use their own footage or a generation request.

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
- Generating a shot that includes a logo or the product's label.
- Spending the second attempt on wording when the model cannot do the
  action.
- A generated clip left at its own grade next to client footage.
- Deciding by taste rather than by the job.

## Choosing

Pick the route per shot, not per piece. [judgment]

- Code (SVG, canvas, HTML): lettering in two scripts, and bars or lines
  of real figures. Nothing else is drawn by code.
- Footage or a client photograph with light motion (push-in, parallax
  from a layered still): fits a product or place the client owns.
  Does not fit a subject with no clean source.
- Generation: fits a texture, a background or a mood plate that is
  not the product and carries no text. Never for the product, a
  face of a real person, a logo or Arabic text; check the licence
  and the platform's label rule for generated media.
- A product that must turn or be shown from many sides: the client's
  photographs or footage of it, or a generated shot from them.
- Mixed: a coded lettering frame over a plate. The default for adverts:
  the words are code, the picture is real or generated.
- Decision order: code for lettering and figures; footage if real;
  generation for the rest, never for the client's product.

Traps: generation for text; one generated clip stretched to a
15-second piece; a picture drawn by code; a licence read once and
trusted for every later clip.
