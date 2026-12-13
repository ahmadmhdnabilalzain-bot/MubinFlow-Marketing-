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
  opacity, move, scale, rotate and a wipe from the reading start edge.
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
