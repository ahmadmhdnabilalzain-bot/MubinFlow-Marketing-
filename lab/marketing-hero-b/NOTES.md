# Hero B: Thirty-one minds, one brand

## Concept (5 lines)
1. The 31 agents are drawn as a precision instrument, not a network:
   four concentric tracks, one per section (leadership 4, operations
   7, creative 15, performance 5), a scale of ticks and a sweeping baton.
2. Each section has its own part: octahedron, cube, ring, pyramid.
3. On scroll the parts dissolve into ~28k GPU particles that assemble a
   post, an ad (with reply bubbles) and a logo package (mark, card, stamp).
4. The three pieces fan out in front of the visitor with an Approve bar.
5. Pressing Approve sends a green wave through the pieces (demo only).

## Techniques
Three.js 0.187 (InstancedMesh x4, onBeforeCompile per-instance pulse,
PMREM room environment, metal material), custom GLSL particle morph
(5 targets, per-particle stagger, swirl), deliverables drawn on a 2D
canvas and sampled into particle targets, postprocessing bloom (half
float), adaptive pixel ratio, Lenis smooth scroll, own keyframe
timeline (no GSAP, per LEDGER 4dx), IntersectionObserver render pause,
Vite multi-page build (en, ar), inline SVG poster, IBM Plex Sans and
IBM Plex Sans Arabic self-hosted woff2, logical CSS for real RTL.
One sign-up URL: `VITE_START_URL` in `.env`.

## Measured (lab, localhost, emulated phone, Lighthouse 12.6.1,
## software GL in a sandbox, 2 runs each)
- Default path (software GL is treated as weak GPU: poster first, scene
  only after first input or 6 s): EN LCP 1.35 s / 1.36 s, CLS 0,
  TBT 0 / 226 ms, score 1.00 / 0.96. AR LCP 1.97 / 2.10 s, CLS 0.0002,
  TBT 17 / 11 ms. LCP element is the h1 in all runs. Page weight 82 KB
  (EN), 214 KB (AR) before the scene loads.
- Scene forced on (`?mode=live`) on software GL: LCP 1.53 s, CLS 0, but
  TBT is huge (137 s) because SwiftShader blocks the main thread; a real
  GPU phone was not available, so real frame rate is UNVERIFIED.
- Scene weight when loaded: three 134 KB, postprocessing 15 KB, scene
  and story under 10 KB, Lenis 5 KB (gzip).
- Layout: `layout-check.txt`, 32 runs (8 widths x 2 languages x live and
  static): scrollWidth <= innerWidth in all; the dial outline never
  overlaps the hero text boxes at the first screen.
- Arabic: text-hygiene.mjs CLEAN, dialect-markers.mjs no marker.

## Fallback
`data-mode` is set before first paint: static when reduced motion, no
WebGL, under 2 GB memory or under 3 cores; lite (scene starts late, no
bloom, 7k particles) for software renderers. Static shows the SVG dial
poster plus four stacked chapter cards.

## Files
`shots/` stills at 8 widths in en and ar (forced live), `shots/video/`
motion at 1440 and 375 (webm).

## Minimum-bar self-check (honest)
Pass or likely pass: 2, 3, 4, 6, 12, 13, 15, 18, 19, 20, 21-ish.
Fail or weak: 1 (3D scene is abstract, not a real product screen);
5 (no strong type signature beyond Plex weight); 7, 8, 9 (after the
story only three plain bands: steps, section cards, price; the story
section has long stretches where one caption sits on dim particles);
10 (the three pieces are particle sketches, not real work samples);
14 (metal reads, but the page has no matching material elsewhere);
16, 17 (hover states basic; Approve is the only signature interaction).
Item 11: no invented clients or counts; the only numbers are the 31
agents, the four section sizes and the AED 800 price.

## Weak points
- Not verified on a real GPU or phone; adaptive pixel ratio only.
- Deliverables are abstract particle mock-ups, no readable text.
- The scroll story is long (720vh) and thin after the fan; no showcase
  captured for comparison (not done in the time).
- Copy: no VAT shown (LEDGER 4io), "SEO and GEO" used (4ip).
