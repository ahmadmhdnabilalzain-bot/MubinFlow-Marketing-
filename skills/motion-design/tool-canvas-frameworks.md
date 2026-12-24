# Revideo and Motion Canvas: generator-style canvas scenes

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead; only a cropped on-screen Arabic caption is an exception.

Read when a piece is written as a sequence of awaited animations on a
2D scene graph (Revideo 0.11.0, Motion Canvas 3.17.2, both MIT), or
when a quick draft is wanted. For Arabic lettering or alpha-heavy
work, prefer the tools in [toolbox.md](toolbox.md) unless the
padding rule below is applied.

Verified: 2026-12-06, both rendered here [S55][S56][S65]

## What they are

Motion Canvas draws a scene on an HTML canvas; the scene is a generator
function whose `yield*` lines run animations one after another, and
`yield` without the star starts one in parallel. Revideo is a fork of
it made for rendering from code, with `Audio`, `Video` and `Img`
nodes, project variables and a render function [S55][S56]. The origin
of the canvas is its centre (y down), unlike a page: convert from
top-left pixels by subtracting half the width and height.

## Revideo

Install (17 s). Pin the versions the template pins or the build fails:

```
npm i @revideo/core @revideo/2d @revideo/renderer @revideo/vite-plugin \
  @revideo/ffmpeg
npm i -D @revideo/ui @revideo/cli vite@^4.5 typescript@5.5.4 tsx
```

`@revideo/ui` and `@revideo/cli` are needed by the renderer though not
named by it; the newest TypeScript (7) rejects the template's
`tsconfig` (`moduleResolution: node`), so use 5.5.4 [S55][S65]. The
template (`npm pack @revideo/create`, folder `examples/default`) gives
the `tsconfig.json`: extend `@revideo/2d/tsconfig.project.json`.

Layout: `src/project.tsx`, `src/render.ts`, `src/global.css`,
`public/photo.jpg`, `public/bed.wav`, `public/fonts/*.woff2`.

`src/global.css`:

```
@font-face { font-family: "Ar"; font-weight: 700;
  src: url("/fonts/NotoSansArabic-700.woff2") format("woff2"); }
@font-face { font-family: "Lat"; font-weight: 700;
  src: url("/fonts/Inter-700.woff2") format("woff2"); }
```

`src/project.tsx` (rendered):

```
import {Audio, Img, makeScene2D, Txt} from '@revideo/2d';
import {createRef, easeInOutQuad, easeOutQuad, makeProject, tween,
  Vector2, waitFor} from '@revideo/core';
import './global.css';

const scene = makeScene2D('scene', function* (view) {
  const photo = createRef<Img>();
  const num = createRef<Txt>();
  yield view.add(
    <>
      <Img ref={photo} src={'/photo.jpg'} width={1080} height={1920} />
      <Txt text={'Built for Dubai'} fontFamily={'Lat'} fontWeight={700}
        fontSize={96} fill={'#fff'} y={-540} x={-36} />
      <Txt text={'مصمم لأجل دبي'} fontFamily={'Ar'} fontWeight={700}
        fontSize={104} fill={'#fff'} y={-300} x={-36}
        textAlign={'center'} cachePadding={60} />
      <Txt ref={num} text={'0'} fontFamily={'Lat'} fontWeight={700}
        fontSize={150} fill={'#fff'} y={100} x={-36} />
      <Audio src={'/bed.wav'} play={true} />
    </>,
  );
  yield photo().scale(1.12, 6, easeInOutQuad);
  yield* waitFor(1.5);
  yield* tween(2, (v) => {
    num().text(Math.round(easeOutQuad(v) * 1250).toLocaleString('en-US'));
  });
  yield* waitFor(2.5);
});

export default makeProject({
  scenes: [scene],
  settings: {shared: {size: new Vector2(1080, 1920)}},
});
```

`src/render.ts` (run with `npx tsx src/render.ts piece.mp4`):

```
import {renderVideo} from '@revideo/renderer';

async function main() {
  const outFile = (process.argv[2] ?? 'piece.mp4') as `${string}.mp4`;
  const ext = outFile.endsWith('.mov') ? 'proRes'
    : (outFile.split('.').pop() as 'mp4' | 'webm');
  const file = await renderVideo({
    projectFile: './src/project.tsx',
    settings: {
      outFile, outDir: './out', logProgress: true,
      projectSettings: {exporter: {name: '@revideo/core/ffmpeg',
        options: {format: ext}}},
      puppeteer: {executablePath: '/usr/bin/google-chrome',
        args: ['--no-sandbox']},
    },
  });
  console.log(`Rendered ${file}`);
}
main();
```

The `x={-36}` puts the centre of a 768 px text box at pixel 504, the
middle of the 120 to 888 px safe area. Text does not wrap by itself:
a line wider than the box runs past it (the Arabic headline at 120 px
was 840 px wide); size it to fit.

### Exporters, speed, determinism, alpha [S65]

- Default exporter (in-browser WebCodecs, `@revideo/core/wasm`): 7 s,
  17 MB, but two runs of the same input were not identical (PSNR 40.9 dB
  on average, 38.7 dB at worst between the two) and the file was
  181 frames, 6.033 s, with 5.97 s of audio. Fine for a timing draft.
- Read 2026-12-14 [S17802][S17803]: Revideo 0.11.0 (MIT) and its
  template still pin typescript 5.5.4 and vite ^4.5; the default
  exporter makes a silent mp4 in the browser and FFmpeg adds the audio.
- FFmpeg exporter (above): 49 to 62 s, byte-identical across two runs.
  Use it for anything that ships.
- `outFile` must match the exporter format. Without an exporter set, a
  `.webm` request silently wrote an `.mp4` (no error).
- Alpha: pass a project variable (`variables: {graphicsOnly: true}`),
  read it with `useScene().variables.get('graphicsOnly', false)()`, and
  leave out the photograph and backgrounds; `format: 'webm'` gave VP9
  with alpha in 26 s and `'proRes'` gave ProRes 4444 in 15 s; both
  composited over a photograph correctly.

## Motion Canvas

Install (about 20 s): `npm i @motion-canvas/core @motion-canvas/2d
@motion-canvas/vite-plugin @motion-canvas/ui @motion-canvas/ffmpeg
vite@^4 typescript@5.5.4`. The template is `npm pack
@motion-canvas/create`, folder `template-2d-ts`.

`vite.config.ts`: `plugins: [motionCanvas(), ffmpeg()]`.

`src/project.ts`:

```
import {makeProject} from '@motion-canvas/core';
import scene from './scenes/piece?scene';
import audio from './bed.wav';
import './global.css';

export default makeProject({scenes: [scene], audio});
```

`src/scenes/piece.tsx` is the same scene as Revideo's, with nodes made
by `new Txt({...})` and `view.add(...)`; images import as URLs
(`import photoUrl from '../photo.jpg'`).

### Rendering is done from the editor

There is no render function: the editor's Render button writes
`output/project.mp4`. Size, rate and exporter are read from
`src/project.meta`; the editor defaults to 1920 x 1080 at 60 frames a
second, so write the file first:

```
{"version": 1,
 "shared": {"background": null, "range": [0, null],
   "size": {"x": 1080, "y": 1920}, "audioOffset": 0},
 "preview": {"fps": 30, "resolutionScale": 1},
 "rendering": {"fps": 30, "resolutionScale": 1, "colorSpace": "srgb",
   "exporter": {"name": "@motion-canvas/ffmpeg",
     "options": {"fastStart": true, "includeAudio": true}}}}
```

An agent drives the editor with Playwright while `npx vite --port 9100
--host 127.0.0.1` runs. The script that worked (it ends when the file
is complete, not when it stops growing: an early version closed the
browser during a slow encode and left an unreadable file):

```
// node render.cjs  (vite dev server must be running on port 9100)
const {chromium} = require('playwright');
const fs = require('fs');
const {execFileSync} = require('child_process');
const OUT = 'output/project.mp4';
const size = () => (fs.existsSync(OUT) ? fs.statSync(OUT).size : 0);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({viewport: {width: 1600, height: 1000}});
  await p.goto('http://127.0.0.1:9100/', {waitUntil: 'networkidle'});
  await p.waitForTimeout(3000);
  await p.locator('#render').dispatchEvent('click');
  const readable = () => {            // finished when ffprobe can open it
    try { execFileSync('ffprobe', ['-v', 'error', OUT]); return true; }
    catch (e) { return false; }
  };
  let last = -1, same = 0;
  for (let i = 0; i < 600; i++) {
    await p.waitForTimeout(1000);
    const s = size();
    same = s > 100000 && s === last ? same + 1 : 0;
    last = s;
    if (same >= 3 && readable()) break;   // stable, and a complete file
  }
  await b.close();
})();
```

Measured: about 55 s of render, 8 MB for the skeleton, 181 frames;
the fuller test piece gave identical checksums on two runs [S65]. Alpha:
set the exporter to `@motion-canvas/core/image-sequence`, file type
`image/png`, leave the view unfilled; 181 RGBA frames in 22 s,
composited correctly. Frames then go to FFmpeg for encoding.

## The Arabic rule for both

Set `cachePadding={60}` (Motion Canvas: `cachePadding: 60`) on every
Arabic `Txt`. Without it the text is drawn through an offscreen cache
sized with the wrong metrics and the lower part of the glyphs is cut
flat: seen with a shadow on, and again while the opacity was below 1
during a fade, so a still taken after the fade does not show it. Avoid
`shadowBlur` on Arabic; draw a dark scrim behind the text instead.
Font loading was through `@font-face`; set `textAlign: 'center'` or a
two-line Arabic block aligns to the wrong edge [S65].

## What makes the output look expensive or cheap in these two

[S65]; same rig and method as [tool-hyperframes.md](tool-hyperframes.md).

- **Easing.** Tween functions take a curve: `easeInOutQuad`,
  `easeOutCubic`, `easeOutBack` (`@revideo/core`, `@motion-canvas/core`);
  `easeOutCubic` is the cubic ease-out of the HyperFrames numbers (212 px
  a frame at the first step, at rest in 12). Not measured in these two.
- **Overlap.** `yield` without the star starts a tween in parallel;
  `yield* waitFor(0.1)` between starts staggers by three frames; `all()`,
  `delay()` and `sequence(0.1, ...)` do the same in one call
  [judgment]; not measured.
- **Sub-frame motion blur.** None built in. Set the project's frame rate
  to 4x or 8x, render, and average in FFmpeg
  ([tool-ffmpeg-assembly.md](tool-ffmpeg-assembly.md)); that recipe was
  run on HyperFrames output, not on these two.
- **Anti-aliasing and supersampling.** Both draw on a 2D canvas. A plain
  canvas drew a 2 px diagonal line with 48 intermediate levels at 1x and
  114 when drawn at 2x and downscaled (soft against crisp at 4x zoom).
  Motion Canvas: `"resolutionScale": 2` in `src/project.meta` gave
  2160 x 3840 frames, but the render ran past 2.5 minutes (55 s at 1x)
  and I did not wait for it to finish: not completed [S65]. Revideo: set
  the project size to 2160 x 3840 and scale the scene; not run. Such
  frames are a render step: downscale to 1080 x 1920 to deliver.
- **Colour management.** Both wrote `yuv420p` with no colour tags
  (Revideo's default exporter wrote full-range `yuvj420p`). Re-encode
  with the BT.709 conversion and tags of the FFmpeg file.
- **Frame pacing.** Both wrote 181 frames for a 6 s scene (the end
  frame is included, 6.033 s): trim with `-frames:v 180` when 180 is
  required. Audio: Revideo's default exporter 5.97 s, Motion Canvas 6.0 s.

## Failure modes met

- `text={() => signal}` on a node: 70 console errors "The scene is not
  available in the current context" and the counter did not draw.
  Update the text inside a `tween` instead, as above.
- Render button covered by the preview canvas in a headless page: a
  plain click timed out; `dispatchEvent('click')` on `#render` worked.
- Waiting for the word "Rendering" never ends: it is a permanent
  heading. Wait for the output file to stop growing **and** open with
  `ffprobe`; size alone stopped early on a slow render.
- A browser console message `ERR_CERT_AUTHORITY_INVALID` appears (the
  editor fetches something external through the proxy); output was fine.

## Checks on the output

Frame count (180 or 181: the end frame may be included), size, rate,
audio length against video length, frames at the fade-ins (Arabic
uncut), and two renders compared by checksum.

## Choosing

- Revideo or Motion Canvas: both are MIT generator-style canvas tools.
  Revideo (a Motion Canvas fork) fits a render pipeline with variables
  and server-side export; Motion Canvas fits an editor-assisted draft
  where the author watches the scene while writing it. If the piece
  carries Arabic lettering or alpha, use HyperFrames
  instead, or apply the padding rule above.
- Canvas framework or HTML page: the framework when the story reads
  naturally as "this, then that" in awaited steps (a diagram that
  builds); an HTML page when the piece is mainly type, photographs and
  layout, which CSS does better.
- Draft or final: a quick draft of motion logic is where these tools
  are strongest; a final that must match a brand's type to the pixel
  goes to the HTML or React route.

Traps: Arabic cut at the bottom for lack of padding; a scene that
depends on wall-clock time; a version moved without a test render.
