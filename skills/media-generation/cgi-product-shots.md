# Product CGI: hero shots, light, material, camera

Verified: 2026-12-21

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Read when the sold thing is the star of a shot made or helped by
effects: a bottle, a watch, a ring, a handbag, a phone, a cake, a
pack. Rules carry ids (P1, P2 ...). Method and route choice:
cgi-vfx-method.md. The thing's truth: product-fidelity.md.

## Start from the client's own picture

1. **P1.** The client's photograph is the master of what the product
   looks like. Every generated step is checked against it for shape,
   colour, label, engraving and proportion.
2. **P2.** With no usable picture, the piece is held and the client
   asked for one (route-decision.md). A product is not invented from
   words.
3. **P3.** Cut the product out once, cleanly, and keep the cut-out
   (keying-and-roto.md). Most moves below act on the cut-out over a
   made background, so the product keeps its own pixels.

## The five looks of a hero shot

First write whom the shot is for, what it must change for them and the
scene it comes from; pick the look from that, never from the product's
category. Pick one look per shot; each is a set of light, ground and
camera.

4. **P4. Clean studio.** One soft key from the front left, a gentle
   fill, a plain ground in one tint. Camera still or a slow push-in.
   For packs, devices, skincare, anything with a label to read.
5. **P5. Dark luxe.** Black or deep-tone ground, one narrow strip of
   light on each edge (rim light), a slight floor reflection. Camera
   a slow orbit of a few degrees. For perfume, watches, jewellery,
   audio.
6. **P6. Gradient and colour.** A smooth two-tone ground chosen from
   the brand palette, soft shadow underneath. For consumer goods and
   apps where the colour is the message.
7. **P7. In context.** The product on a real surface in a real room:
   a marble counter, a majlis table, a café bar. Shallow focus, one
   window light. For food, home, fashion. Context plates come from
   Nano Banana 3 or the client's photographs.
8. **P8. Suspended.** The product floats over its own soft shadow,
   with a few elements around it (drops, petals, dust motes) moving
   slowly. For fragrance, drinks, supplements. Needs the most care
   (cgi-simulation-looks.md).

## Light, in words a model reads

9. **P9.** Name five things: direction (front left, high), hardness
   (soft, from a large source), colour (warm 3200 K, cool daylight),
   contrast (low, medium, high) and the shadow (soft under the
   product, none, long).
10. **P10.** Glass and shiny metal are lit by what is around them:
    describe a large soft box on one side and a dark card on the
    other so the surface shows a clean gradient and a crisp edge
    line, not a smeared reflection [S18105].
11. **P11.** Matte surfaces (paper, cotton, ceramic) need one soft
    key and almost no fill; a second light flattens them.
12. **P12.** Gold and silver read as metal because of what they
    reflect. A plain bright ground makes gold look yellow plastic;
    a dark ground with two soft strips gives depth. Do not ask for
    "shiny" alone.
13. **P13.** Liquid in glass: backlight through the liquid, a dark edge
    card, and a small bright highlight line at the rim. Condensation
    beads on the outside add cold and freshness without a claim.
14. **P14.** Skin and food are lit warmer than glass and metal. Skin
    colour is checked against the brand's own pictures; no
    over-smoothing.

## Material cues that make it real

15. **P15.** Every surface needs one imperfection: a fingerprint on
    glass, brushed lines on steel, fibre on cloth, crumb on a pastry,
    a soft scuff on leather. A flawless surface reads as CG.
16. **P16.** Reflections belong to the room. The reflection of a
    window shape on a bottle must also fall on the ground beside it.
17. **P17.** Contact: a soft dark shadow right under the product (the
    contact shadow) and a wider softer one further out. A floating
    product (P8) has both, farther from the base.
18. **P18.** Scale cues: a hand, a spoon, a coin or a coffee cup
    next to the thing sets its size. Without one, a small thing looks
    miniature or enormous.

## Camera for a product

19. **P19.** The usual moves, easiest to hardest: locked; slow push-in
    (3 to 8 percent over the shot); slow lateral slide; orbit of 10
    to 30 degrees. A full 360 turn of a product is not asked of a film
    model: the back of the product is invented (P1).
20. **P20.** Lens feel: for small products ask for a close, slightly
    long lens look (about 85 to 100 mm in a full-frame sense) with
    a shallow focus; for a room and its furniture a wider, level view.
    Wide close-ups stretch edges and are avoided.
21. **P21.** Keep the product near the middle third; leave clean space
    for the title the edit will add (never-in-a-request.md). Arabic
    and English layouts need space on either side.
22. **P22.** One focus plane. Rack focus between product and background
    is a second effect (M6) and risks label drift.

## Prompt patterns

For all three models: one subject label used the same way every time;
facts in plain words; constraints written as part of the prompt.

**Nano Banana 3, the plate (still).**

> A [product label] standing on [surface], [look P4 to P8]. Light:
> [five things from P9]. Camera: [lens feel], [height]. Ground:
> [tint], clean empty space on the [side] for a title. Keep the
> product exactly as in the reference picture: same shape, colour,
> label and engraving. No text, no logo added, no extra products.

**Muse Video 2.0, a small move from the still.**

> Shot 1: [product label] stays fixed on [surface]. Camera: slow
> push-in, steady, no shake. Light: [direction] light shifts softly
> across the surface. Nothing else moves. Keep the product exactly
> as in the first frame. No text, no logos, no flicker.

**Happy Wan, image to video, the same intent.**

> SHOT 1 [product label] on [surface], locked camera, a slow push-in.
> The light sweeps once from left to right across the surface.
> Background still. Keep shape, colour and label unchanged. No
> subtitles, no extra objects.

Patterns for the particles and drops in P8 sit in
cgi-simulation-looks.md; each is a separate plate where the product
must stay exact.

## Common faults and the fix

- **Label drifts or melts**. What a reviewer sees: Text differs frame to
  frame; Fix: M3: composite the real cut-out over the move.
- **Product changes shape**. What a reviewer sees: Outline differs between
  first and last frame; Fix: Shorter shot, locked camera, or M1.
- **Reflection wrong**. What a reviewer sees: Window shape missing from the
  ground; Fix: Re-light in words (P10, P16).
- **Floating, no weight**. What a reviewer sees: No shadow, edges crisp on a
  soft ground; Fix: Add contact and soft shadow (P17).
- **Gold looks yellow**. What a reviewer sees: Flat colour, no gradient; Fix:
  Dark ground, two soft strips (P12).
- **Plastic look**. What a reviewer sees: Perfect surface, no wear; Fix: One
  imperfection (P15).
- **Too many effects**. What a reviewer sees: Drops, petals, glow together;
  Fix: One effect per shot (M6).
- **Edge halo**. What a reviewer sees: Bright or dark fringe round cut-out;
  Fix: Matte choke and colour spill fix (compositing-basics.md).
- **Wrong scale**. What a reviewer sees: Cannot tell size; Fix: Scale cue
  (P18).

## Checks a reviewer applies

Each names its input. First frame and last frame are the pair for
product checks.

- **P23.** Product outline in first and last frames: same silhouette,
  same proportion (frames; difference score of the outline region).
- **P24.** Label and engraving legible and unchanged in first, middle
  and last frames (frames, read against the client picture).
- **P25.** A contact shadow exists on any product that stands or
  floats over a surface (frames).
- **P26.** No flicker or pop: the frame difference does not spike
  between neighbouring frames (motion checks: pops, dead stops,
  stepping).
- **P27.** Space for the title is empty in every frame the title
  will show (frames).
- **P28.** Grain, softness and colour of product and background match
  (frames, the viewer's report where given).

## Sources

Material and light rules follow the physically based rendering
overview [S18105]; compositing overview [S18104]. Lines in sources.md.
