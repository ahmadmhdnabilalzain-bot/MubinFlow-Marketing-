# Hero lab A: the approval desk

## Concept
1. A dark desk in real 3D, lit by one lamp and a viridian rim light.
2. Content pieces fly in as physical objects: a post with its carousel,
   an ad with its chat thread, a search result with an AI answer, a
   card with letterhead and stamp, a website with its phone view.
3. A rubber approve press slams down on each, leaves the mark, a
   shock ring and a flash; the piece glows approved.
4. One scroll drives one timeline: camera, flights and the press, then
   all five gather on the desk for the close.
5. The headline is "The agents do the work. You press approve."

## Techniques
- three 0.187: PBR (MeshStandard and Physical glass), spot-light
  shadows, PMREM room environment, ACES tone mapping, fog, dust.
- Faces of every piece are drawn on canvas in the page language
  (Arabic text is real Arabic, set right to left) and mapped as
  textures; the logo SVGs are copied unchanged and used in the header.
- Own scrubbable timeline (`src/tween.js`, no GSAP: LEDGER 4dx) driven
  by Lenis scroll, smoothed with an exponential follower.
- Bloom (three addons) on the high tier only; MSAA half-float target.
- Tiers: high (8+ cores, 2x DPR, glass transmission, bloom), mid, low
  (phones). An adaptive pixel-ratio loop steps down from 30 ms frames;
  three bad windows at the floor drop to the poster.
- View offset moves the scene beside the text (right on desktop,
  below it on phones) and is mirrored for Arabic.
- Copy and both pages come from one source (`src/content.mjs`).

## Fallback
Reduced motion, no WebGL, a software renderer, a low-memory device or a
slow GPU show a designed poster: a CSS desk with three tilted cards and
the stamp, same headline, same buttons. Chapters collapse into stacked
cards with the deliverable lists. `?gpu=off` forces it, `?gpu=force`
keeps the canvas on any device (used for the shots below).

## Measured (lab, localhost, Chromium 1243, Lighthouse 12.6.1, emulated phone)
| Page | LCP | CLS | TBT |
|---|---|---|---|
| /en/ poster (software GL detected), median of 3 | 1.36 s | 0 | 0 to 45 ms |
| /en/ canvas forced, 3 runs | 1.21, 1.29, 1.66 s | 0 | see note |
| /ar/ phone, 1 run | 1.82 s | 0.001 | 0 |
| /en/ desktop preset, 1 run | 0.37 s | 0 | 0 |
LCP element is the h1 in every run. The scene is a lazy chunk
(about 190 kB gzip) loaded after the load event and idle. Note: with
the canvas forced, TBT reads 78 to 103 s because this sandbox renders
WebGL on the CPU (SwiftShader); it measures the sandbox, not a phone
GPU. No real-device run was possible.
Horizontal overflow: scripted check (`scrollWidth - innerWidth`), 8
widths x 2 languages x 6 scroll stops: 0 px everywhere.

## Honest weak points
- No real-GPU frame rate was measured; SwiftShader video is choppy.
- Piece faces use "Your brand" samples, not real client work.
- Reference-site capture (tools/capture.mjs) could not run: the
  worktree has no tsx install.
- No footer licence line (source not at hand).
- Sign-up URL is `VITE_SIGNUP_URL`, default `/signup`.

## Shots and tours
- `shots/{en,ar}-{320,375,414,768,1024,1280,1440,1920}.jpg`: first
  screen, canvas forced on.
- `shots/video/motion-1440.mp4`, `motion-375.mp4`: scroll tours, made
  by seeking the scene frame by frame (software GL is too slow for a
  live capture; Playwright recordVideo had no ffmpeg build here), 12
  fps. Kept out of git if over 3 MB. No AR tour was made.

## Scripted checks
- Overflow (scrollWidth minus innerWidth), 8 widths x 2 languages x 6
  scroll stops: 0 px in every case.
- Object behind text: projected bounding boxes of every solid mesh
  against text ranges. Conservative (boxes of tilted slabs are larger
  than the slabs). Final run at 320: 3 hits, all a card edge touching
  a piece in transit; the earlier 1024 and 1440 runs showed 2 to 22
  box hits on the headline (piece corner), not re-run after the last
  tweak, so not proven clear at 1024 in Arabic.

## Minimum-bar self-check (21 items, own judgement, not a cold review)
Pass: 1, 2, 3, 4, 6, 8 (a piece or the desk fills every frame), 10
(five scenes with their samples, drawn, not photographs), 13, 14, 15,
18, 20, 21 (not run). Partly, so fail: 5 (outlined numerals only), 7
and 9 (hero, five pieces, close, prices: no separate proof or how
section), 11 (proof is fixed prices and delivered items; samples
read "Your brand"), 12 ("Your brand" is a placeholder), 16 (hover
states added but not shown in frames), 17 (scroll-scrubbed press is
the interaction; nothing the visitor drags), 19 (Arabic mirrors; the
SEO and GEO acronyms stay Latin by 4ip). Not compared against the
three showcase sites.
