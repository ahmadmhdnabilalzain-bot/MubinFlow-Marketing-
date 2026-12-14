# Art-directed imagery without paid AI

Verified: 2026-12-14. Demo: `lab/cap-imagery/` (Vite, sharp). Stills in
`lab/cap-imagery/shots/`.

## Technique

Three layers, all open tools, all reproducible from a seed:

1. **Treat** real material (CC0 photos, real product screens) so it
   reads as one print run: levels, duotone, halftone, riso grain, soft
   shadow, device frame. `tools/treat.mjs`.
2. **Generate** grounds: seeded SVG (contours, flow, guilloche, dot
   field) and one fragment-shader ground. `tools/grounds.mjs`,
   `src/shader-ground.js`.
3. **Compose** section visuals: crops of the real screen, one
   serif-italic headline, mono bracket labels, one accent colour.

## Evidence from the references

- Stripe Press: a painting is the ground, colour-shifted and grained,
  with the object lit on top; labels are mono in square brackets; the
  title strip is condensed italic serif [S39482][S39161].
- Teenage Engineering: one matte white material, embossed tiles in a
  tight grid, numbers in the corner, soft layered shadow [S39482]
  [S39151]. Lesson: the treatment is the brand, not the subject.
- On phone both keep the object big and crop the ground [S39482].

## Treatment pipeline (sharp, raw buffers)

```js
levels(px, 0.03, 0.97);                 // percentile stretch FIRST
duotone(px, '#0e1a2b', '#f2ead8', 0.9); // shadow -> light ramp
halftone(px, w, h, { cell: 9, ink, paper });  // rotated dot grid
misregister(px, w, h, 3, 1, 0);         // riso plate offset, per channel
grain(px, 7, 30);                       // seeded noise, 16 photo/30 riso
```

Tuned: duotone gamma 0.9; halftone cell 9 px at 1600 wide, angle 0.45
rad, gamma 1.3 before it; riso ramp `#17205a` to `#f6efe0`, plate shifts
(+3,+1) red and (-2,+2) blue; grain 16 or 30. Seeds are fixed so
reruns give identical pixels.

Responsive output (`emit`): widths 480/960/1600, AVIF q52 effort 4 and
WebP q78, one JPEG fallback at 1600. Real sizes here: duotone photo
1600 AVIF about 280 KB, halftone WebP 800 KB (halftone compresses
badly: ship it at 960 or as a CSS-sized tile).

### Device frame and shadow

`deviceOnGround(null, screen, { sw, radius, bezel, lift })` returns a
transparent cut-out: bezel rect, rounded mask, layered shadow (wide
ambient blur 0.9 x lift at 50%, tight contact blur 0.15 x lift at
55%). Put it on any ground in CSS: the ground can then change per
theme or be the live shader. Emit with `alpha = true` so the fallback is
PNG.

### Crops of real screens

`tools/crops.mjs` extracts a KPI card, the chart and a phone strip at
2x. Crop to ONE claim (a figure, a curve), never a whole page. Layer
CSS shadows: `0 1px 2px #0003, 0 12px 24px -6px #0003,
0 50px 90px -20px #0006`.

## Generative grounds

- `contours`: 46 noise-bent rings, 1.1 px stroke, 70 KB. Calmest.
- `flow`: 1100 noise-angle strokes, 18 steps of 7 px, every 29th
  stroke in the accent. 300 KB: rasterise to AVIF for production.
- `guilloche` (generator kept, dropped from the demo): reads as a star
  pattern, which the no-placeholder rule forbids as subject matter.
- `dotfield`: radius follows fbm; top band in accent. Reads halftone.
- Shader ground: warped fbm, one accent contour band, 6% grain; one
  full-screen triangle, DPR capped at 1.5, 250 B of uniforms.

All take `seed`; same seed same bytes. Keep one ground per page and
one accent; a second ground reads as noise.

## Page code pattern

```html
<canvas class="ground"></canvas>
<picture class="cover-img fallback"> ...treated AVIF, jpg... </picture>
```

```js
const g = mountGround(canvas, { seed: 3, maxDpr: low ? 1 : 1.5 });
if (g) cover.classList.add('gl');      // hides the fallback picture
if (reduce || low || still) return;    // draws once, no loop
// else rAF loop, paused by IntersectionObserver
```

## Choreography (never-list)

Sections reveal with opacity, blur and translate (no layout props),
staggered 90 ms by `--i`; crops drift on scroll with `translate`
(`data-par` -0.03 to 0.04 of distance from centre). Hovers scale and
rotate the image, not just fade. Reduced motion skips all of it.
Pitfalls: IntersectionObserver ignores clip-path, so a clipped-to-zero
element never fires; the revealed class needs equal specificity.
Never-list check of the demo: no icon grids, no centred hero, no
alternating rows, custom layered shadows, one accent on ink and paper,
grain on every ground, scroll choreographed. Sections 02 and 03 are mosaics: one dominant image,
varied spans, offset rhythm; on phone varied ratios and insets.
Section 03 shows seeded grounds only behind real screen crops, never
as label-only tiles.

## Generated imagery: jobs the agent runs itself

No render came back in the lab, so the demo holds no generated asset
and no stand-in. Build reads `lab/cap-imagery/gpu-jobs/grounds/jobs.json`
(12 items: dunes at blue hour, dune ripples, coral stone wall and arch,
palm light and shadow, sea glass, sea surface, salt-flat cracks, lantern
glow, woven palm, mountain haze; no people, text or logos; model
Tongyi-MAI/Z-Image-Turbo, Apache-2.0, about 8 steps, guidance 0). Run
them with `tools/gpu.mjs` (branch `claude/agent-toolbox`), save PNGs to
`assets/generated/` (git-ignored), then `node tools/gpu-treat.mjs`:
levels, duotone, accent duotone or halftone, grain, AVIF/WebP. The page
shows section 04 only when `public/out/gpu-manifest.json` lists images.
Record model and seed per asset in `sources.md`. Use as texture, ground
or still life only; never as people, customers or UI.

## Phone version (375)

Own device cut-out (`device-phone`, 390/780 w), shown at 118vw and
pushed down so only the top half shows; headline stays above. Compose
section drops to one column: chart at 92%, KPI card 56%, phone strip
42%. Tags that overlap are hidden. DPR capped at 1.5, shader at 1 on
low tier.

## Reduced motion and low tier

`prefers-reduced-motion`, `?tier=low` or no WebGL: shader draws one
frame at t=0 or the baked duotone photo is the ground (`?poster`).
Both still show headline, device and labels, so the section stays
designed. Shots: `page-poster-1440-*`, `page-poster-375-*`.

## Pitfalls hit

- Blur on a buffer the size of the shape clips the shadow into a hard
  rectangle. Extend (pad) first, then blur.
- Lossy AVIF/WebP bleed the colour of clear pixels into soft alpha
  edges: zero RGB where alpha is 0 before encoding.
- Percentile levels before duotone, or photos come out flat grey.
- `composite([])` replaces the earlier composite: one call per layer.
- Equirect previews warp near edges: crop the centre band only.
- `mix-blend-mode: difference` on a headline over a busy ground gives
  rainbow type; use solid ink.
- Halftone and flow SVG are heavy; rasterise before shipping.

## Honest limits

The sources are 1600 px previews, so full-bleed photos are soft at
1440. For production use a 4k CC0 download. The look matches Stripe
Press in colour logic and label system but has no lit 3D object (see
`3d-product-screens.md`) and no painted texture.

## Sources

[S39480] Poly Haven CC0. [S39481] sharp. [S39482] Stripe Press and
Teenage Engineering captures. [S39161] [S39151] page studies.
