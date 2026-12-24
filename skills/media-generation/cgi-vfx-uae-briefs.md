# Effects for UAE businesses: worked decisions

Verified: 2026-12-21

Read to see the method decided on real-shaped briefs: a clinic, a
real-estate launch, a retail brand, a cafe and an app. The business
details are examples; use the client's own. Rule ids point to
cgi-vfx-method.md (M), cgi-product-shots.md (P),
cgi-simulation-looks.md (S), cgi-compositing-and-plates.md (C) and
cgi-vfx-review-bar.md (R).

## Worked brief 1: a cafe in Dubai, a 12-second clip

**Brief.** A specialty cafe wants a reel for its new cardamom latte.
The client sent one photograph of the cup on the marble counter, warm
window light from the left.

**Decision.**

- Route: M2 from the real still (a pour into the cup), then a plain
  ending shot (M1, a slow push-in on the cup) as the fall-back (M20).
- Effect: one pour, small scale, slow motion (S1, S2, S6): coffee into
  milk foam, a thin steady stream, ripples.
- Steam: only if the drink is hot in the photograph; a separate plate
  screened over, low and soft (S12, C1). The iced variant gets
  condensation instead (S9).
- Light words (P9): warm, from the left, soft, medium contrast, soft
  shadow under the cup. Same words in every request.
- Camera: locked for the pour, slow push-in of 4 percent for the end.
- Truth: cup shape, the latte-art pattern and the logo on the cup are
  checked at first and last frame (R1); titles, in the order's
  language, are laid on later by the studio (P21).

**Craft lines used:** M2, M6, M20, S1, S2, S6, S9, S12, P9, P24, C1.

**Shot list.**

| Shot | Seconds | What | Model |
|---|---|---|---|
| 1 | 5 | Still of cup, pour into it, locked | Muse Video 2.0 from the still |
| 2 | 4 | Cup, slow push-in, steam plate screened | edit step |
| 3 | 3 | End card space, plain still | edit step |

**Prompt (shot 1, Muse Video 2.0).**

> Shot 1: the glass cup stays fixed on the marble counter. A thin
> steady stream of coffee pours from above into the milk foam, small
> ripples spread, the foam rises slowly. Warm soft window light from
> the left. Locked camera, slow motion. Keep the cup and its pattern
> exactly as in the first frame. No text, no logos, no flicker.

**Plain shot to fall back on:** the real photograph with a slow
push-in (M1).

## Worked brief 2: a real-estate launch in Dubai, an 18-second film

**Brief.** A developer is launching a tower on a plot that is still
empty. The client has its own architectural renders and one photograph
of the plot at golden hour.

**Decision.**

- Route: set extension on a still (C20 to C26), then a slow camera move
  over the extended still (C25). The client's own renders are the
  source of the building; the model does not invent the design (M14,
  C26).
- Clean plate: the plot photograph, with a site hoarding removed (C14
  to C17).
- Effect: a thin haze layer for distance, a very slow push-in; no
  cars, people or moving crowds that need simulation.
- Light words: low warm sun from the left, long soft shadows, soft
  haze in the distance (S14).
- Labelling: the film is shown as an impression, the line is laid on by
  the studio in the language of the viewer (M14, C26). No claim about
  views, returns or completion dates is made by the effect.
- Safety: the fall-back is the client's still render with a slow
  push-in.

**Craft lines used:** M1, M14, C14, C15, C17, C20, C21, C23, C24, C25,
C26, S14.

**Shot list.**

- **1**. Seconds: 4; What: Clean plate of the plot, slow push-in; Model and
  step: Nano Banana 3 edit, edit step.
- **2**. Seconds: 6; What: Plot extended with sky and skyline, slow slide;
  Model and step: Nano Banana 3, edit step.
- **3**. Seconds: 5; What: Client's render of the tower, slow push-in; Model
  and step: edit step on the client's file.
- **4**. Seconds: 3; What: Title space, impression label; Model and step:
  studio title step.

**Prompt (shot 2, Nano Banana 3, extension).**

> Extend this picture to the top by about a third and to the left and
> right by a tenth. Continue the sky with the same warm golden-hour
> light and soft haze towards the horizon, and the distant skyline in
> soft silhouette. The original area must stay unchanged. No new
> text, logos or people.

## Worked brief 3: a perfume brand, a retail piece, a 10-second spot

**Brief.** An oud perfume brand wants a dark luxe spot. One product
photograph of the bottle, gold cap and Arabic calligraphy on the label.

**Decision.**

- Look P5 (dark luxe): near-black ground, two thin rim lights, slight
  floor reflection.
- Route: M3. The bottle is cut out once (P3) and kept as the product
  layer; the background is a made plate; a slow light sweep and a few
  soft drifting motes are the only moving elements (S21, S22).
- Why not M2: the label's calligraphy is the brand and film models
  melt fine lettering (P24); the real pixels are kept.
- Camera: orbit is not asked; a 4 percent push-in over the layer.
- Particles: a few soft, slow ones as an overlay plate, not generated
  with the bottle (S25).
- No claims about scent, longevity or effect.

**Craft lines used:** M3, M11, P3, P5, P10, P12, P17, S21, S22, S25,
C1, C10, C11.

## Worked brief 4: a dental clinic, a set-extension and atmosphere brief

**Brief.** A clinic wants a calm brand film. One photograph of the
reception, one of a treatment room.

**Decision.**

- Route: M1 and M3 only. The clinic is a regulated setting, so
  nothing in the effect implies a treatment result, a body part or a
  procedure (M13).
- Clean plate: remove a stray cable and a poster from the reception
  still (C14 to C17).
- Atmosphere: a very slow light shift across the room, no particles.
- Extension: a taller ratio for a story from the same still (C20 to
  C24).
- No before and after, no teeth images, no invented medical device.

**Craft lines used:** M1, M13, C14, C15, C17, C20, C21.

## Worked brief 5: an app, a 9-second hook

**Brief.** A booking app wants a hook where a phone shows a calendar
that fills and a pulse of light.

**Decision.**

- Route: code scene. The client's own screen recording or capture is
  set into a pictured device and moved by the studio; it is never
  generated or rebuilt in code (M5 is excluded;
  interface-animation.md and device-frames.md in the motion-design
  pack).
- Effect: one soft light pulse behind the phone; a few particles from
  the studio's particle layer if the web version allows.
- Truth: the interface shown is the client's real screen, captured.
- Reduced motion: a still of the filled calendar (S32).

**Craft lines used:** M5 (excluded for the interface), M6, S32.

## Patterns across the five

- Every brief has a plain shot to fall back on.
- No brief asks a model to regenerate the thing sold when a route
  that keeps its pixels exists.
- Light is named in the same five words in every request of a piece.
- The studio lays the words; no generated layer carries any.
- Where the brief asks for something the effect cannot honestly show,
  the piece is held and the client is told which line it breaks.

## Sources

Own decisions on the rules in this pack; sources in sources.md.
