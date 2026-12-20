# Toolbox: choosing the tool for the piece

Read when a piece is to be built in code and the tool is not yet
chosen, or when two tools must be combined. The agent fills the table
below, then follows the decision rules. Every tool listed as proved was
installed and rendered in the build container on 2026-12-06 with the
same test piece [S65]; a render proves that the tool works, never that a
piece made with it is good (scoring-sheet.md).

Verified: 2026-12-06

## The route is the agent's choice

LEDGER 4ae, as a rule [judgment]: the route is chosen for the job. A
piece made wholly by code can be finished work, at the level of the
leaders; filmed footage, photographs, generated shots and 3D are other
routes. What is judged is the result beside its references. What the
owner called cheap was the render itself: weightless movement, flat
shapes with no light or material, no motion blur, no depth, stiff
timing. So every tool file ends in "what makes the output look
expensive or cheap in this tool", with settings and what was seen.

## The settings that moved the picture (all measured, tool files give code)

- **Motion blur**: off by default everywhere. HyperFrames and Remotion
  have it; elsewhere average sub-frames. At the fastest frame the edge
  went from 3 px to 148 px with a 180 degree shutter (HyperFrames).
  Too few samples show ghost copies, not blur.
- **Edges**: WebGL and canvas edges stepped without antialiasing or a 2x
  render downscaled (5 against 29 against 114 intermediate levels); CSS
  and text gain little from 2x (133 against 145).
- **Easing**: linear motion was a constant 60 px a frame, mechanical; an
  ease-out started at 212 and settled in 12 frames; the "same" CSS-named
  curve in Remotion started at 167. Choose by numbers.
- **Colour**: only HyperFrames tags its output; others write untagged or
  full-range files, which shifted a patch by up to 7 levels on a player
  that assumes another matrix. Convert in BT.709 and tag.
- **Frame pacing**: render at the delivery rate; 24 to 30 fps conversion
  repeated every fifth frame (judder).
- **Light and depth**: shadows, tone mapping and a 2x pixel ratio changed
  a three.js sphere from floating plastic to grounded (tool-motion-
  libraries.md).

## The test piece, so the figures mean something

1080 x 1920, 30 fps, 6 s: a real photograph with a push-in ("Dubai
Marina Skyline", Norlando Pobre, CC BY 2.0, Wikimedia Commons [S63]), an
English and an Arabic headline, a counter to 1,250, a shape on a bezier,
an end card, a generated tone bed; Noto Sans Arabic and Inter, OFL
[S64]. 4 cores, 15 GB, no GPU. Times are one render of that piece:
measure the real piece before promising a time.

## The table the agent fills

```
need                 material it comes from      tool(s) chosen
-------------------  --------------------------  ---------------
picture under all    footage / photo / drawn     ...
lettering EN + AR    brand fonts with Arabic     ...
numbers or chart     data file                   ...
interface on screen  capture / rebuilt           ...
ready-made motion    file with a recorded licence ...
depth, light, 3D     model / photo planes        ...
render quality       blur, edges, light, colour  (tool file section)
many variants        data rows                   ...
sound                music, voice, effects       ...
alpha for an editor  yes / no                    ...
```

A tool is chosen when its row says it can do the need and the proof
line is not "not proved" for that need.

## Licence traps that decide a choice (no legal advice)

- **GSAP: free, not open source, kept out (LEDGER 4dx).** The
  agreement permits commercial use on any site or app and bars only
  no-code animation builders that compete with Webflow; its summary
  still mentions end-user fees, so counsel confirms where a client
  pays to use our screens [S8800]. Use anime.js (MIT); HyperFrames
  drives it.
- **Remotion: the owner's decision before use in the product.** Free for
  an individual, up to 3 people or a non-profit; else a company licence,
  also for `@remotion/transitions`, `@remotion/lottie`,
  `@remotion/media` [S48][S49][S66].
- **LottieFiles animations are share-alike**; the player is MIT. No
  LottieFiles files in the studio or a client piece [S66][S67].
- **HyperFrames sends telemetry**: run with `DO_NOT_TRACK=1`; decline its
  skill's usage note; never `share` or `publish` [S52][S66].
- **FFmpeg**: the build here is GPL (`--enable-gpl`, x264). A reading,
  not legal advice: FFmpeg's own page says the GPL applies to all of it
  when GPL parts are used [S54], and the GPL's source duties attach to
  copies handed to others, so a service that only runs an unmodified
  build on its own servers and delivers the videos (shipping none of the
  program) is the case the owner's counsel is most likely to accept
  [judgment][unverified]. Shipping the build in an image or a client
  package is not. To stay clear of the GPL parts, the service must use
  a build without `--enable-gpl` and without libx264 (check `ffmpeg
  -buildconf`); H.264 then needs another encoder, such as OpenH264 or
  a hardware one, which was not tried here [unverified].

## Arabic rules that decide a choice

- Never one box, one texture or one tween per Arabic letter: joining
  breaks (0.859 similarity against 0.999 for per-word boxes) [S66][S51].
- Browser text (HyperFrames, Remotion, SVG, canvas) with `dir="rtl"
  lang="ar"` and a font file shaped correctly.
- In FFmpeg use **libass** (`ass` filter). `drawtext` shaped my test line
  correctly with Noto Sans Arabic, but the survey saw an empty box for a
  letter with another font and string: do not use `drawtext` for
  Arabic [S66][S65].
- Revideo, Motion Canvas and PixiJS cut the bottom of Arabic unless
  padded (`cachePadding`, `padding`); editly's built-in `title` layer
  clips the last letter's dots (use its canvas layer); FFmpeg `drawtext`
  is not used for Arabic.

## The tools

Proof: proved here (rendered, frames looked at), in part, not proved.

### HyperFrames 0.10.15 [S52]
- Best at: HTML pages seeked frame by frame; an agent loop (`lint`,
  `check`, `snapshot`, `render`); scenes, variables, batch; alpha
  (WebM, ProRes MOV, PNG sequence); built-in motion blur; `<audio>`
  mixing; safe-zone and contrast checks.
- Cannot: React; libraries that read the clock fail its lint.
- Arabic: correct. Sound: `<audio>`, fades. Speed: 27 s, 17 s draft.
- Determinism: identical across runs and workers. Colour: tags BT.709.
- Licence: Apache-2.0. Proof: proved, with alpha and a video clip;
  anime.js skeleton proved.

### Remotion 4.0.548 [S48][S49] (owner's decision first)
- Best at: React components, typed props, captions, ecosystem.
- Arabic: correct. Sound: `Audio`. Speed: 27 s warm. Identical runs.
- Colour: `Config.setColorSpace('bt709')` needed. Blur: `@remotion/
  motion-blur`.
- Licence: company licence rules above. Proof: proved, with alpha.

### Canvas 2D, SVG, WebGL with GLSL [S65]
- Best at: particles, paths, shader backgrounds and transitions drawn by
  hand; seeded and frame-pure; no licence.
- Cannot: blur or tone by itself; needs a host or a capture loop.
- Arabic: canvas and SVG text correct; WebGL via a texture.
- Speed: 19 s (HyperFrames) or 21 s (own loop) for 120 frames.
- Proof: proved in HyperFrames and in an own Playwright loop.

### Revideo 0.11.0 [S55] and Motion Canvas 3.17.2 [S56]
- Best at: generator-style canvas scenes; fast drafts (Revideo 7 s).
- Cannot: wrap text; Motion Canvas has no render API.
- Arabic: needs `cachePadding`. Determinism: Revideo's default exporter
  is not identical; its FFmpeg exporter and Motion Canvas are.
- Licence: MIT. Proof: proved, with alpha; the editor drive is fragile.

### lottie-web 5.13.0 [S58], Rive 2.57.1 [S59]
- Best at: a designer's file inside a page; MIT players; the file's own
  licence decides (LottieFiles: share-alike). Proof: proved in
  HyperFrames only.

### anime.js 5.0.0, three 0.187.0, PixiJS 8.23.0, D3 7.9.2, GSAP
- anime.js: the timeline engine for the product (MIT). three: 3D, with
  shadows, tone mapping and antialiasing settings that matter. PixiJS:
  filtered 2D (Arabic needs padding). D3: data shapes. GSAP: proved, and
  kept out of the product by the owner's choice. Proof: all proved in
  HyperFrames.

### FFmpeg 6.1.1 [S54] and editly 0.14.2 [S57]
- Best at: cutting, grading, mixing, loudness, compositing, export;
  `ass` for Arabic; averaging sub-frames for blur; whole simple pieces.
- Cannot: layout and easing beyond expressions; editly needs native
  modules and a virtual display. Speed: 15 s each. Identical runs.
- Licence: GPL build here (see the licence traps); editly MIT. Proof:
  both proved.

### Blender: see the studio's 3D guide
Photoreal 3D with real simulation (falling, pouring, collisions), depth
of field and motion blur is the job of Blender, proved by another unit.
Do not install it from here; read that guide first. Not proved here.

### Claude Motion: not a tool the agent drives (verified first-party)
- What it is: Anthropic's beta feature, announced 8 October 2026, in the
  Claude app on Team and Enterprise plans (on by default on Team, off on
  Enterprise until an owner turns it on). An animation is an artifact
  made from the Motion template: Claude writes code that animates text,
  charts, shapes and images, with no video-generation model, so no
  generated footage or people; words, numbers and timing stay editable;
  it exports MP4 and counts against plan usage [S68][S69][S70].
- Hand-off: open in Adobe, Descript, HeyGen, Higgsfield, invideo, Luma AI
  or Runway (Canva and Captions "coming soon") [S70]; a design tool's
  connector imports its MP4 from a short-lived `claudeusercontent.com`
  link tied to a Claude Design project id [S71].
- **Not verified**: the code format or framework underneath; whether an
  agent run through the API can produce it (none of the three Anthropic
  pages mention the API, and this session's Artifact tool lists no
  Motion type); resolution and length limits (none stated); terms for
  using the exports beyond Anthropic's general terms. Nothing in the
  product depends on it until these are checked.

## Decision rules

1. **Type-led piece**: HyperFrames (anime.js); Arabic as browser text.
2. **Product piece on footage or photographs**: cut, grade and finish
   sound in FFmpeg; graphics with alpha from HyperFrames; composite last
   (recipe below). A push-in on a still may sit under graphics in one
   tool.
3. **Product piece drawn wholly in code** is allowed (4ae): then light,
   shadow, material, depth and blur are the work: three with shadows and
   tone mapping, 2x edges, sub-frame blur; Blender where simulation is
   needed. Judge the result beside its references.
4. **Data piece**: HyperFrames with D3 and anime.js (animated-data.md).
5. **UI demonstration**: capture or rebuilt HTML, callouts in the graphics
   tool, capture cut in FFmpeg (interface-animation.md).
6. **Templated series**: HyperFrames variables and `--batch`; check every
   variant for overflow in both languages.
7. **3D**: three inside HyperFrames (proved); Blender per the 3D guide.
8. **Ready-made animation**: lottie-web or Rive with a recorded licence.
9. **Draft to settle timing**: Revideo's in-browser exporter; never ship.
10. **Shader backgrounds and transitions**: raw WebGL (own shaders only:
    LYGIA is not free for commercial use [S66]).

## Combining tools

Footage cut and graded in FFmpeg, lettering with alpha, composited last.
Proved: HyperFrames WebM alpha over footage, sound at -16.1 LUFS [S65].

```
ffmpeg -i footage.mp4 -c:v libvpx-vp9 -i graphics.webm -i bed.wav \
 -filter_complex "[0]eq=contrast=1.06:saturation=1.1,format=yuva420p[g];
  [g][1:v]overlay=format=auto,format=yuv420p[v];
  [2]loudnorm=I=-16:TP=-1.5:LRA=11,aformat=sample_rates=48000[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -crf 18 -c:a aac -t 6 out.mp4
```

`-c:v libvpx-vp9` before the alpha input is required. Check the final
file, not the parts (measuring-a-render.md).

## Considered and not added

D3 was added. Left out, not rendered ("not proved"): Remotion's Lottie,
three and maps packages; mediabunny and `@diffusionstudio/core`
(MPL-2.0, browser-side encoders); FFCreator (the headless-GL stack that
made editly hard to install); Manim (Arabic unknown); MoviePy (a wrapper);
hosted video APIs (they spend money and send material out: owner's
decision) [judgment].

## When the table cannot be filled

- A piece that must look real and has no real material: build it, and
  judge it beside its references (light, weight, blur, depth); say what
  is missing (code-or-generation.md) if it falls short.
- Two tools fit: the one the series already uses.
- "Not proved" for the need: render a test frame before promising.

Tool files: [HyperFrames](tool-hyperframes.md),
[Remotion](tool-remotion.md),
[Canvas, SVG, WebGL](tool-canvas-svg-webgl.md),
[Revideo and Motion Canvas](tool-canvas-frameworks.md),
[Lottie and Rive](tool-lottie-rive.md),
[anime.js, three, Pixi, D3](tool-motion-libraries.md),
[FFmpeg and editly](tool-ffmpeg-assembly.md).

## Choosing by kind of brief

The decision rules above pick by capability; this picks by brief.

- A branded vertical or square advert from approved copy: HyperFrames
  (HTML, determinate, safe-zone checks), with anime.js for tweens.
- Forty or more variants from data rows: HyperFrames batch, or
  Remotion once the company licence is settled.
- A scene explained as steps of a diagram: Motion Canvas or Revideo
  for a draft, then rebuilt in HTML if it ships.
- A shader background or a particle field: Canvas 2D or WebGL by hand
  inside one of the page tools.
- Footage with graphics over it: render the graphics with alpha, then
  assemble and mix with FFmpeg or the editor.
- A designer's vector animation in a piece: Lottie in a page host with
  a recorded licence, or redraw it.
- A page people scroll, not a video: not this table; use Motion and
  native scroll ([tool-motion-libraries.md](tool-motion-libraries.md)).

Traps: choosing by habit; combining three tools where one page tool
would do; treating "rendered once" as proof the piece is good
([scoring-sheet.md](scoring-sheet.md)).
