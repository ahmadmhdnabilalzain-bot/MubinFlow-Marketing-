# motion-html

Motion graphics written as HTML and CSS, rendered to a deterministic
MP4 through HyperFrames (Apache-2.0) and FFmpeg. Five templates take
brand tokens: logo reveal, kinetic type, lower third, captions, end
card. Each comes in 16:9, 9:16 and 1:1 and in English or Arabic
(right to left).

```ts
import { kineticType, renderPiece } from "@payroll/marketing-motion-html";

const piece = kineticType(brand, { text: "Make it move", duration: 3 });
await renderPiece(piece, brand, { out: "out/clip.mp4", format: "9:16" });
```

## Walkthroughs (LEDGER 4pb)

`marketingWalkthrough(brand, spec)` turns real screens (PNG or WebP
captures, for example from `tools/capture.mjs`) into a product
walkthrough: the screens in a phone or laptop frame, a cursor that
points, taps, drags and scrolls on eased paths, callouts (ring, short
label, arrow), a virtual camera (zoom, pan, reset) and quoted words.
Same runtime as the other templates, so a frame is a function of time.

- Input: `MarketingWalkthroughInput`, sheet A of
  `docs/standards/video-sheets.md` as a typed spec: anchors, canvas and
  safe zone, three colours, choreography with motion verbs, camera,
  words, audio cues. A spec that misses a part, or breaks a rule of one
  (more than 3 baked words, a locked camera that moves, beats outside
  the centre 70%, a tap with no click cue, a fourth colour, music),
  is refused with the part named.
- Formats 16:9, 9:16, 1:1; English and Arabic. In Arabic slides, the
  cursor's entry edge, labels and arrows mirror, and words are split by
  word, never by letter.
- Parts: `templates/screen-flow.ts` (screens, moves, scroll, camera),
  `cursor-layer.ts` (the arrow of `packages/cursor-library`, a touch dot
  on a phone), `device-frame.ts` (sizes from the `mockup-studio`
  recipes), `callouts.ts`, `walkthrough.ts`.
- Sound: `marketingDeriveCues(spec)` lists a click on each tap and a
  whoosh on each slide, scroll and camera move;
  `marketingRenderWalkthrough` mixes them from our sound library
  (`lab/w-sound-library/audio`) with ffmpeg. Foley only, no music.
- Use: `node tools/walkthrough.mjs <spec.json> --brand <brand.json>
  --out clip.mp4 --sounds lab/w-sound-library/audio` (`--check` only
  checks the spec). The live run is in `lab/w-ui-motion/`.

## The look (LEDGER 4nt)

Every premium template shares `templates/scene.ts`: an optional picture
plate (`image`, a local file) with a scrim and a slow push-in, a ring
device taken from the mark's circle, the brand mark drawn in shape by
shape on a spring (never replaced by the name), and words that rise out
of masked lines on an exponential ease with a short blur. Samples and
stills: `lab/w-motion-email-visual/`.

## How it works

- A template returns a `Piece`: markup, CSS, and a list of animations.
- `compose` wraps it in a HyperFrames composition for a format.
- The animation runtime (`src/runtime.ts`) draws every frame from the
  time alone, as the HyperFrames `hf-seek` protocol asks. It uses no
  animation library and no timers, so two renders match frame for frame.
- `renderPiece` writes a project folder (fonts copied in as local
  files) and runs `hyperframes render` with one worker.

## Choices worth knowing

- No GSAP. Its licence is not one we may add; our own runtime covers
  opacity, move, scale, rotate, blur and a wipe from the reading start
  edge, with linear, out, expo, spring and smooth eases.
- Arabic is split by word, never by letter, so joined forms survive.
  Direction follows the text, or is set with `dir`. Wipes and slides
  mirror for right to left.
- Brand fonts are local files in `tokens.fonts.files`. A clip never
  reaches for the network.
- Screenshot capture is what HyperFrames falls back to without
  `chrome-headless-shell`; it is slower but the frames are the same.
  Docker mode (`--docker`) is the route to pin the browser exactly.

## Tests

`npx vitest run` renders two-second clips and checks the frame count
(60 at 30 fps), the length, the size in all three formats, that the
picture changes over time, and that the first Arabic word lands on the
right and the first English word on the left. About a minute.

The walkthrough tests (`tests/walkthrough.test.ts`) run the real
runtime against a stub page, so they read where the cursor and the
camera are at any time: the cursor reaches each target at its beat,
a zoom lands on its rectangle, Arabic mirrors, a spec missing a part
is refused. `tests/walkthrough.render.test.ts` renders six-second
clips in all three formats (180 frames, 6 s), renders one twice and
compares every frame, and mixes the sound cues.
