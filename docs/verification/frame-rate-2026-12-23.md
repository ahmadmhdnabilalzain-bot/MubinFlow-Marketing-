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
