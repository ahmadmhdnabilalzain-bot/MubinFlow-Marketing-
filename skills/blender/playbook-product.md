# Playbook: product film

Verified: 2026-12-10.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead. Gemini never reads Arabic (a cropped caption excepted).

Read for: a product shown as a hero, in macro detail and in use, with
3D packshots, filmed product or both. Example client: Rimal Roastery,
a 20-second film for a new capsule pack, 16:9 and 9:16.

We never shoot or reshoot: where this page says to film, the client
sends the footage, or the shot is built or generated.

Fits: a product shown as a hero, in macro detail and in use, with 3D
packshots, filmed product or both.

Not for: a newer product film brief; b4-playbook-product.md holds the method.

## Trigger

Pack artwork and dimensions, the brand colour sheet, a hero
message, and either filmed product footage or a 3D model of the
product. A client piece's model is supplied, scanned or generated from
the client's own photographs, never built by script (`LEDGER.md` 5bd).

## Engine today

- Supported: clips with ramps, reframes, `light-leak`, `luma`,
  `dissolve`, a global grade, picture and film layers (a rendered
  packshot with alpha, an end card), sound strips.
- Not yet: stabilising, local grades (to fix one colour), skin
  protection. Rendered 3D comes in as a film layer or a clip; the
  3D scene itself is built and rendered in its own job
  (three-d-marketing.md).

## Steps

1. **Fidelity first.** Collect the truth: dimensions, finish, label
   artwork, brand colours. The product is shown as it is
   ([compliance](../compliance/SKILL.md)). Done when each material has
   a reference.
2. **Choose the route per shot**: filmed (real product, real
   steam, real pour), built (packshots, turns, impossible angles) or
   both; a hero pack in 3D is faster to iterate, a pour is easier to
   film. [judgment]
3. **Build and render 3D shots** in a separate job; three test frames
   first (render-engines-and-cost.md); brand colour check on the
   label (colour-ocio-aces.md).
4. **Assemble** from the script (whom each shot is for, what it must
   change): for example 1 hero (3 to 4 s), 2 or 3 detail macros (1.5 to 2 s
   each), 1 benefit or use shot, 1 end frame with pack and logo (2 to
   3 s). [judgment]
5. **Retime**: ramp a pour or a splash from 100% to 40% and back
   over 12 to 20 frames; film at 60 fps or more for a clean 50%
   ([vse-cutting.md](vse-cutting.md)); silent clips only.
6. **Joins**: `light-leak` for warmth across a change of scene, `luma`
   for a reveal along a light edge, cuts on action elsewhere.
7. **Grade**: neutral, clean; correct white balance to the brand's
   white; keep the brand colour within tolerance; contrast gentle so
   the label stays legible.
8. **Finish**: separate foreground and background by a touch of
   depth of field (pass), grain over all layers at the end, bloom only
   on real highlights (lens-and-finish-effects.md).
9. **Sound**: material sounds (pour, click, crisp seal) designed by
   the sound designer; music supports; no sound on the end card except
   a tail.
10. **End card**: pack, name, call to action as layers; price and
    claim only if the claims log allows (compliance).
11. **Deliver** both ratios from one master, each reframed, not
    stretched.

## Decision points

- **Glass or gloss in 3D**: Cycles hero frames; EEVEE for matte.
- **Real product with a flaw** (a dent, a scuff): do not fix by
  compositing if the flaw changes what the buyer gets; a retouched
  surface is acceptable, a changed product is not. [judgment]
- **Colour shift in the film vs the packshot**: grade the film to
  the packshot, not the reverse, since the packshot is the brand's
  reference.
- **A claim on screen** ("fresher", "100% Arabica"): only with proof;
  see compliance.

## Quality gate

Label legible at 100% and at 360 px wide; brand colour within
tolerance on the label in two shots; no unrelated product, logo or
text visible; frame 1 shows the product within 2 seconds;
loudness checked. Material realism and appetite appeal are
`viewer-or-check`.

## Output

Master and ratio exports; the job note with route per shot.

## Failure modes

- Pack tilts and the label warps: wrong lens or texture mapping.
- Fake gloss: the same specular highlight on every angle.
- Steam or splash looks CG when it should be filmed: choose the
  route again.
- Brand colour shifts between shots: two views or two grades.

## Effort

A 20-second film: 3D build 1 to 2 days of agent time for a new pack;
render under an hour of rented GPU on EEVEE, more on Cycles.
[judgment]

## Choosing

Deepened 2026-12-14.

- Glass or gloss: Cycles hero frames; EEVEE for matte products and
  previews.
- Film colour against the packshot: grade the film to the packshot;
  not the reverse.
- A real product with a flaw that changes what the buyer gets: do
  not hide it; a retouched surface is acceptable, a changed product
  is not.
- On-screen claims: only with proof (compliance).
- Near alternative: photographed packshots, when the product exists
  and a turntable adds nothing.
