# Frame-rate classes (rule 5ai): live proof, 23 December 2026

Run: `node --import tsx tools/live/frame-rate/proof.mjs <out>` in a
cloud container with no graphics card. Inputs are test patterns and the
shader library's own demo page; nothing was made for social media.
Measure: `tools/lib/frame-measure.mjs` (frame times from ffprobe, pixels
that change between frames from ffmpeg at 320 wide).

## Files each kind of maker wrote

| Maker | Class | Written fps | Slowest new fps | Bytes | Verdict |
|---|---|---|---|---|---|
| Film assembly (2 shots, joined) | cinematic | 24 | 24 | 2,125,499 | pass |
| Website clip (sequence) | animation | 30 | 30 | 547,007 | pass |
| Loop, GIF | animation | 29.95 | 29.9 | 1,759,600 | pass |
| Loop, MP4 | animation | 30 | 30 | 908,564 | pass |

## A running real-time scene (shader demo, 12 scenes on one page)

Software rendering, scrolling for 8 s; the rate is this container's.

| Profile | Frames a second | What happened |
|---|---|---|
| Desktop 1280 x 720 | 9 | canvases stepped down, 976 to 732 wide |
| iPhone 13 profile | 7 | canvases stepped down, 385 to 289 wide |
| Reduced motion | still | one still frame, no loop |

## Planted faults (each is refused)

`node --test tools/frame-rate.test.mjs`: animation at 24; 24 padded to
30 by repeats (as animation and as a film); 120; a clip that drops to 20
at a varying rate; a cinematic film at 30 and at 23.976. A still shot
passes. A reel over 300 MB is refused by the profile's `fileBytes`
figure (`packages/delivery-profiles`).

## Second round: built pages, the governor, the class at delivery

Run: `node --import tsx tools/live/frame-rate/pages.mjs <out>`, same
container. Output, long lines wrapped:

```text
{
 "pageCheckHere": {
  "ok": false,
  "held": true,
  "faults": 1,
  "first": [
   "not measured on a graphics card (renderer: ANGLE (Google, Vulkan 1.3.0
     (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)); the
     delivery is held"
  ]
 },
 "pageCheckProbeReplaced": {
  "ok": false,
  "held": false,
  "faults": 8,
  "first": [
   "shaders.en.html on desktop, screen 1 of 6: 11.61 new frames a second from
     0.19 s to 1.22 s; a page needs 30",
   "shaders.en.html on desktop, screen 2 of 6: 12.38 new frames a second from
     0.08 s to 1.13 s; a page needs 30",
   "shaders.en.html on desktop, screen 3 of 6: 13.55 new frames a second from
     0.16 s to 1.2 s; a page needs 30"
  ]
 },
 "governor": {
  "rawPerSecond": 58,
  "governedPerSecond": 58,
  "shareAfterSlowFrames": 0.421875
 },
 "delivery24fpsFilm": {
  "none": [
   "no frame-rate class was named: animation, cinematic or film"
  ],
  "cinematic": [],
  "animation": [
   "24 frames a second written; animation takes at least 30",
   "24 new frames a second from 0.08 s to 1.08 s (animation needs 30; repeated
     or dropped frames)"
  ],
  "film": []
 }
}
```

- The page check holds here: there is no graphics card. The second run
  replaces the renderer probe to show the measuring refusing a slow
  page.
- Page planted faults: `node --test tools/page-rate.test.mjs`.

## Films already in the repository, one or more for each class

Run: `node tools/live/frame-rate/existing.mjs` (the same measure the
delivery uses; films made by the tools before this rule, under
`lab/cap-map/`).

| Class | Film | Written | Slowest new | Verdict |
|---|---|---|---|---|
| cinematic | video-b dialogue shot | 24 | 24 | pass |
| cinematic | video-b puppet figure | 24 | 24 | pass |
| animation | video-b bar race | 30 | 29 | pass |
| animation | video-b diagram, Arabic | 30 | 30 | pass |
| film | video-b tracked pin | 30 | 30 | pass |
| film | video-b data film | 30 | 25 | refused: repeats |
| animation | web-a shader loop, 12 fps | 12 | none | refused |

## The cap of 60 and the step down, in a real browser

`node --import tsx --test tools/frame-cap.test.mjs` runs headless
Chromium with its own frame limit switched off: the governor, an exported
look, an exported background effect and an embed asked for 120 each draw
at most 62 a second. `node --test tools/step-down.test.mjs`: after slow
frames the layer stack and the cloth draw smaller pictures.

## The built page again, after this round

`node --import tsx tools/live/frame-rate/pages.mjs <out>`, run while the
test suites were loading the container, so its rates are lower than
above: the real run held the page (no graphics card); with the renderer
probe replaced it refused 9 captures (desktop first screens at 4.9 to 6.1
new frames a second); governed 57 a second against 58 raw; share 0.42
after slow frames; the 24 film passed as cinematic and as film, was
refused as animation and with no class.

Not measured here: a host with a graphics card, and real phones.
