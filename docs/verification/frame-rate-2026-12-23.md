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

Software rendering, scrolling for 8 s. The rate is this container's,
not a device's: it shows the step-down works, not that a phone holds 30.

| Profile | Frames a second | What happened |
|---|---|---|
| Desktop 1280 x 720 | 9 | canvases stepped down, 976 to 732 wide |
| iPhone 13 profile | 7 | canvases stepped down, 385 to 289 wide |
| Reduced motion | still | one still frame, no loop |

Still to prove: 30 or more on a real desktop and a real phone.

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
  page; its numbers are software rendering, not a device's.
- The frame limit of the headless browser would not lift (58 a second),
  so the cap at 60 on a faster screen is proved only by
  `node --test tools/governor.test.mjs` (120 and 144 hertz).
- Page planted faults: `node --test tools/page-rate.test.mjs`.
