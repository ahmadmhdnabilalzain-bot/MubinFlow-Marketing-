# Toolbox: choosing the tool for the piece

Read when a piece is to be built in code and the tool is not yet
chosen, or when two tools must be combined. The agent fills the
table below, then follows the decision rules. Every tool listed was
installed and rendered in the build container on 2026-12-06 with the
same test piece [S65]; what a render proves is that the tool works,
never that a piece made with it is good (scoring-sheet.md).

Verified: 2026-12-06

## The test piece, so the figures mean something

1080 x 1920, 30 frames a second, 6 seconds: a real photograph full
frame with a slow push-in, an English and an Arabic headline, a number
counting to 1,250, one shape on a bezier path, an end card, a sound bed
from a file. The photograph is "Dubai Marina Skyline" by Norlando Pobre,
CC BY 2.0, from Wikimedia Commons [S63]; the fonts are Noto Sans Arabic
and Inter under the SIL Open Font Licence [S64]; the sound is a
generated tone bed. Machine: 4 cores, 15 GB, no GPU (software
graphics). Times are one render of that piece; they scale with the
picture, not the tool's reputation, so measure the real piece before
promising a time.

## What the piece is made of decides the route

LEDGER 4ac, as a rule [judgment]:

- A piece about software, a service, an offer or a figure may be
  motion graphics from the first frame to the last (type, shapes,
  interface, data, ready-made animation). Finished work, judged
  against its references.
- A piece about a physical product, food, a place or a person is
  built on real or photoreal picture material (filmed footage,
  photographs, generated shots from the client's own pictures). These
  tools dress, cut and assemble that material; they do not replace it.

## The table the agent fills

Fill one row per need of the piece, then read the tool across.

```
need                 material it comes from      tool(s) chosen
-------------------  --------------------------  ---------------
picture under all    footage / photo / none      ...
lettering EN + AR    brand fonts with Arabic     ...
numbers or chart     data file                   ...
interface on screen  capture / rebuilt           ...
ready-made motion    Lottie / Rive file          ...
depth or 3D          model / photo planes        ...
many variants        data rows                   ...
sound                music, voice, effects       ...
alpha for an editor  yes / no                    ...
```

A tool is chosen when its row below says it can do the need and the
proof line is not "not proved" for that need.

## The tools

Proof status: proved here (rendered, frames looked at), in part (named
limits), not proved. "Arabic" is what was seen in decoded frames.

### HyperFrames 0.10.15 [S52]
- Best at: HTML, CSS and GSAP pages seeked frame by frame; an agent
  loop (`lint`, `check`, `snapshot`, `render`); scenes, variables,
  batch rows; alpha as WebM, MOV and PNG sequence; mixing `<audio>`
  clips; safe-zone and contrast checks built in.
- Cannot: React components; vendor scripts that read the clock fail its
  lint (Rive did, render still ran); it sends telemetry unless turned
  off and offers sign-in, which the agent declines.
- Arabic: correct (shaped, right to left, lam-alef ligature) as browser
  text with `dir="rtl" lang="ar"` and a font file.
- Sound: `<audio>` with volume and fades, mixed to AAC; a clip's own
  sound with `data-has-audio`.
- Speed: 27 s (looks), 17 s (draft); 32 s with a video clip.
- Determinism: byte-identical across runs and worker counts.
- Licence: Apache-2.0, no fee. Cost: none.
- Proof: proved here, with alpha and a video clip.

### Remotion 4.0.548 [S48][S49]
- Best at: React components as frames; props with schemas; strong
  timing primitives; large ecosystem (captions, Lottie, three, maps);
  a documented Arabic guide in its skills [S51].
- Cannot: preview or render without Node, React and a browser; a
  company licence is needed above a small team.
- Arabic: correct with `dir="rtl" lang="ar"` and a loaded font.
- Sound: `Audio` component, per-frame volume; AAC out.
- Speed: 27 s warm (38 s cold, bundling); 47 s with PNG frames.
- Determinism: byte-identical across four runs, concurrency 1 or more.
- Licence: free for an individual, a for-profit of up to 3 people or a
  non-profit; every other company needs a Company licence (creators
  $25 a month a seat, or automators $0.01 a render with a $100 monthly
  minimum, as read 2026-12-06). Not legal advice.
- Proof: proved here, with alpha and a video clip. Its Lottie, three
  and map packages were not rendered.

### Revideo 0.11.0 [S55] and Motion Canvas 3.17.2 [S56]
- Best at: sequences written as generator functions on a 2D canvas
  scene graph; fast drafts (Revideo's in-browser exporter: 7 s).
- Cannot: wrap text by itself; Arabic text clips unless padded (below);
  Motion Canvas has no render API, only its editor.
- Arabic: correct once `cachePadding` is set; clipped without it.
- Sound: Revideo `Audio` node; Motion Canvas `audio` on the project.
- Speed: Revideo 7 s (in-browser exporter) or 49 to 62 s (FFmpeg
  exporter); Motion Canvas about 55 s through the editor.
- Determinism: Revideo's default exporter is not byte-identical (frames
  differ by about 41 dB PSNR); its FFmpeg exporter and Motion Canvas are.
- Licence: MIT. Cost: none.
- Proof: both proved here, with alpha. The editor drive is fragile.

### lottie-web 5.13.0 [S58] and Rive 2.57.1 [S59]
- Best at: a ready-made animation (a designer's file) inside a
  composition, driven by the composition's clock.
- Cannot: make the animation; Lottie expressions may differ per render;
  Rive's `scrub` is deprecated and its runtime loads a wasm file.
- Arabic: not applicable to the artwork; text inside a file is outlines
  or a font the file does not carry.
- Speed and determinism: ran inside HyperFrames, 23 s, identical twice.
- Licence: MIT both; the Rive sample file's own licence was not stated.
- Proof: proved here inside HyperFrames only.

### GSAP 3.15.1 [S53], three 0.187.0 [S60], PixiJS 8.23.0 [S61], D3 7.9.2 [S62]
- GSAP: timelines and easing; the engine HyperFrames drives. Licence:
  free to use, commercial included, while end users are not charged to
  use the product; a paid membership when they are. Not legal advice.
- three: 3D in WebGL; software graphics rendered it, identical twice.
- PixiJS: fast 2D with filters; its Arabic text clipped until padded.
- D3: scales and data shapes (MIT-like ISC licence); chart in SVG.
- Arabic: correct in three (canvas texture), Pixi (with `padding`) and
  D3 (SVG text).
- Proof: proved here inside HyperFrames only.

### FFmpeg 6.1.1 [S54] and editly 0.14.2 [S57]
- Best at: cutting, joining, grading, scaling, mixing, loudness and the
  final encode; FFmpeg alone drew the whole test piece.
- Cannot: layout or easing beyond expressions (hard to read, hard to
  change); editly needs native modules and a virtual display.
- Arabic: correct in `drawtext` with a font file (this build has
  HarfBuzz and FriBidi); editly's built-in `title` clipped the last
  letter's dots, its canvas layer did not.
- Sound: full control (`amix`, `loudnorm`; measured -16.1 LUFS); editly
  returned 5.66 s of audio for a 6 s piece.
- Speed: FFmpeg 15 s, editly 15 s. Determinism: both identical.
- Licence: FFmpeg LGPL 2.1 or later, GPL if its GPL parts are used
  (this build has them, with x264); editly MIT.
- Proof: both proved here; editly needs a `gl` override (see its file).

## Decision rules

1. **Type-led piece** (words are the hero; type-led-pieces.md):
   HyperFrames, or Remotion where the team already works in React.
   Both draw Arabic as browser text. Not Revideo or Motion Canvas: they
   clip Arabic until padded.
2. **Product piece on footage or photographs**: cut, grade, retime and
   finish the sound in FFmpeg; draw lettering and graphics with alpha in
   HyperFrames or Remotion; composite last in FFmpeg (recipe below). A
   plain push-in on a still may sit under graphics in one tool.
3. **Data piece**: HyperFrames with D3 and GSAP, or Remotion with its
   own components. The chart rules are in animated-data.md.
4. **UI demonstration**: captured screen or a rebuilt interface as HTML
   (interface-animation.md), callouts in the graphics tool, the capture
   cut in FFmpeg.
5. **Templated series** (ten or more variants): the tool with typed
   inputs and batch rendering. HyperFrames takes variables and
   `--batch`; Remotion takes validated props. Check every variant for
   overflow in both languages (templates-and-systems.md).
6. **3D**: three inside HyperFrames (proved). A product turn needs a real
   model; without one, use photographs (three-d-literacy.md).
7. **A ready-made animation dropped in**: lottie-web or Rive inside
   HyperFrames. Check the file's licence and its fonts first.
8. **Quick draft to settle timing**: Revideo's in-browser exporter, then
   rebuild in the production tool; never ship its output as final.
9. **Many clips cut together with captions**: editly or FFmpeg alone;
   anything with Arabic lettering goes through the canvas layer.

## Combining tools

Footage cut and graded in FFmpeg, lettering rendered with alpha, the two
composited last. Proved here: HyperFrames WebM alpha over footage, with
the sound normalised to -16.1 LUFS in one pass [S65].

```
ffmpeg -i footage.mp4 -c:v libvpx-vp9 -i graphics.webm -i bed.wav \
 -filter_complex "[0]eq=contrast=1.06:saturation=1.1,format=yuva420p[g];
  [g][1:v]overlay=format=auto,format=yuv420p[v];
  [2]loudnorm=I=-16:TP=-1.5:LRA=11,aformat=sample_rates=48000[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -crf 18 -c:a aac -t 6 out.mp4
```

`-c:v libvpx-vp9` must come before the alpha input, or FFmpeg reads the
alpha as black. After compositing, run the frame checks of
measuring-a-render.md on the final file, not on the parts.

## Added, and considered but not added

Added because it earned a place: **D3**, for data pieces (above).
Considered and left out; none was rendered, so each is "not proved"
and the reason is a judgement, not a test:

- anime.js 5.0.0 (MIT): HyperFrames can drive it, but it does what GSAP
  already does in the proved loop; keep one timeline engine per piece
  [judgment].
- mediabunny 1.66.5 and @diffusionstudio/core 4.0.3 (both MPL-2.0):
  browser-side encode and compose libraries; the need here is a server
  render, and MPL is a file-level copyleft to read first
  [judgment][unverified].
- FFCreator 7.5.8 (MIT): needs the same headless-GL stack that made
  editly hard to install, and editly already covers the job
  [judgment][unverified].
- Blender (not installed here) and Manim: heavy, and Manim's Arabic is
  unknown. Blender is the route to a photoreal product turn, so a later
  unit should prove it before the table promises one [judgment].
- MoviePy and similar wrappers over FFmpeg: add a language, not a
  capability [judgment].
- Hosted video APIs and template services: spend money and send the
  client's material outside; a decision for the owner, never a default.

## When the table cannot be filled

- Footage does not exist and the piece is about a physical product: the
  piece waits for material (code-or-generation.md); drawing it in code
  is a sketch of the idea.
- Two tools both fit: choose the one the series already uses; one tool
  per series keeps the fonts, curves and checks the same.
- A tool is "not proved" for the need: say so in the brief and render a
  test frame before promising the piece.

Tool files: [HyperFrames](tool-hyperframes.md),
[Remotion](tool-remotion.md),
[Revideo and Motion Canvas](tool-canvas-frameworks.md),
[Lottie and Rive](tool-lottie-rive.md),
[GSAP, three, Pixi, D3](tool-motion-libraries.md),
[FFmpeg and editly](tool-ffmpeg-assembly.md).
