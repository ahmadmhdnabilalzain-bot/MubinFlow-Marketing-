# S3 toolbox: what was installed, rendered and learned

Facts for the unit that builds the product's render service. Every
figure below comes from a render made in the build container on
2026-12-06 and looked at in decoded frames; none is a claim that a piece
made this way is good. The knowledge that agents use is in
`skills/motion-design/` (`toolbox.md` and the `tool-*.md` files); this
file is the evidence and the machine facts behind it.

## The machine

- 4 cores (Xeon 2.1 GHz), 15 GB memory, 60 GB free disk, no GPU
  (software graphics only), Linux x64, Node 22.23.5, npm 10.9.9, pnpm
  10.28.0, FFmpeg and FFprobe 6.1.1 (system build, `--enable-gpl`,
  libx264, libvpx, libass, freetype, fribidi, harfbuzz, fontconfig).
- Chromium 1243 from `/opt/pw-browsers`; `/usr/bin/google-chrome` is a
  3-line wrapper that adds `--no-sandbox` when run as root and execs
  `/opt/pw-browsers/chromium`. No other browser was installed. Playwright
  is global.
- Installed fonts: DejaVu, FreeMono, FreeSerif, Unifont: **no Arabic
  font**. Python 3.13 with Pillow 12 (raqm available).
- Docker client present, daemon not running: no `--docker` render.
- The network is a proxy with an allow list: npm, GitHub through some
  CLIs, Wikimedia Commons (rate limited on its API; the file page and
  `Special:FilePath` worked), Rive's file host, remotion.dev, gsap.com,
  ffmpeg.org. `api.github.com` for other repositories was refused.

## The test piece, identical for every tool

1080 x 1920, 30 fps, 6 s (180 frames). A full-frame photograph with a
push-in from 1.00 to 1.12; "Built for Dubai" (Inter 700, 96 px); the
Arabic "مصمم لأجل دبي" (Noto Sans Arabic 700, 104 or 120 px, right to
left); a number counting 0 to 1,250 from 1.5 s to 3.5 s; a 64 px dot on
a cubic bezier with ease-in-out from 1 s to 4 s; an end card from 4.6 s
with "MubinFlow" and "ابدأ الآن"; a sound bed. Text boxes 768 px wide
from x = 120 (the safe area HyperFrames checks is 120 to 888 px across,
288 to 1248 px down).

- Photograph: "Dubai Marina Skyline.jpg" by Norlando Pobre, CC BY 2.0,
  Wikimedia Commons (from Flickr, id 49981386642), 3840 x 2560; cropped
  to 1440 x 2560 and scaled to 1296 x 2304 so a 1.12 push-in stays sharp.
  It carries a real developer's sign ("EMAAR") on the water front: a
  real client photograph must be checked for third-party marks too.
- Fonts: `@fontsource/noto-sans-arabic` and `@fontsource/inter` 5.3.1,
  SIL OFL 1.1 (woff2, woff; converted to ttf for editly).
- Sound: three sine tones (110, 165, 220 Hz) generated with FFmpeg, 6 s,
  48 kHz stereo, fades. No host was needed for it.
- A 6 s footage clip made by FFmpeg `zoompan` from the photograph, for the
  video-under-graphics test.

Not committed: node_modules, renders, fonts, the photograph, the sound.

## Results, tool by tool

"Same bytes" means two renders of the same input gave the same checksum.

- **hyperframes 0.10.15** (Apache-2.0). Install 5 s. Render: looks 26 s
  and 28 MB, draft 17 s and 7.1 MB, delivery 27 s and 35 MB; with a video
  clip 32 s and 27 MB. Same bytes across runs and between `--workers 1`
  and the default. Alpha: WebM 30 s, 0.7 MB (VP9, `alpha_mode=1`); MOV 30 s,
  48 MB (ProRes 4444). Arabic correct. Proved.
- **remotion 4.0.548** (company licence rules). Install 25 s. Render 38 s
  cold, 27 s warm, 23 MB (JPEG frames) or 47 s and 12 MB (PNG frames);
  with a video clip 50 s and 25 MB. Same bytes across four runs including
  `--concurrency=1`. Alpha: ProRes 4444 23 s and 50 MB; VP9 26 s and
  0.4 MB. Arabic correct. Proved.
- **@revideo/core 0.11.0** (MIT). Install 17 s. In-browser exporter 7 s
  and 17 MB, not the same bytes (PSNR 40.9 dB mean); FFmpeg exporter 49
  to 62 s, same bytes; WebM 26 s and 0.2 MB, ProRes 15 s and 32 MB with
  alpha. Arabic correct only with `cachePadding`. Proved.
- **@motion-canvas/core 3.17.2** (MIT). Install about 20 s. Render only
  through its editor, driven by Playwright: about 55 s, 5 to 8 MB, same
  bytes; PNG sequence with alpha 22 s. Arabic as for Revideo. Proved.
- **lottie-web 5.13.0**, **@rive-app/canvas 2.57.1** (MIT). Inside
  HyperFrames: 23 s for the four-band page, 0.9 MB, same bytes. Proved
  there only.
- **gsap 3.15.1**, **three 0.187.0**, **pixi.js 8.23.0** (MIT), **d3
  7.9.2** (ISC). Inside HyperFrames, as above; D3 chart 17 s. Proved
  there only. GSAP's own licence is the "no charge" one.
- **FFmpeg 6.1.1** alone drew the piece: 15 s, 15 MB, same bytes. Combined
  test (graded footage, HyperFrames WebM alpha over it, `loudnorm`):
  11 s, -16.1 LUFS. Proved.
- **editly 0.14.2** (MIT). Install 40 s after system packages and a `gl`
  override. 15 to 19 s, 11 to 12 MB, same bytes; audio 5.66 s for 6 s.
  Proved.

## What failed, and what fixed it

1. HyperFrames telemetry is on by default and its skills ask the agent to
   send usage notes: `hyperframes telemetry disable`; the notes declined.
2. GSAP `MotionPathPlugin` with absolute points drew the dot at (0, 0) and
   off its path at 1.5 s and 2.5 s, identically under one or two workers.
   Fixed with a hand-written bezier set from a progress tween.
3. Text 840 px wide flagged `outside_safe_zone`: boxes narrowed to 768.
4. Remotion: `Config.setChromiumOptions is not a function` (removed) and
   `Config.setImageFormat` renamed to `setVideoImageFormat`.
5. Remotion JPEG frames give a full-range file (`yuvj420p`, range `pc`);
   `--pixel-format=yuv420p` did not change it; PNG frames did.
6. Revideo: `Cannot find module` for the UI package (install
   `@revideo/ui`, `@revideo/cli`, `vite@^4.5`); TypeScript 7 rejects the
   template's `tsconfig` (use 5.5.4); `outFile` `.webm` silently wrote
   `.mp4` without the FFmpeg exporter; the in-browser exporter is not
   deterministic.
7. Revideo and Motion Canvas: Arabic cut flat (cache sized with the wrong
   metrics) with a shadow, and again during opacity fades; fixed with
   `cachePadding`. A text signal read outside the scene raised 70 errors
   and the counter did not draw; fixed with a tween that sets the text.
8. Motion Canvas: no render API; editor defaults to 1920 x 1080 at 60 fps
   (set `src/project.meta`); the Render button was covered by the canvas
   (`dispatchEvent('click')`); waiting for the word "Rendering" never
   ends (poll the output file).
9. PixiJS: Arabic cut at the bottom until `padding: 40`.
10. HyperFrames lint errors on the vendored Rive script (clock calls
    inside the library); the render ran, as lint is not strict by default.
11. FFmpeg: `drawbox` black at 25 per cent desaturated the photograph;
    `lutyuv` fixed it only in part; `colorchannelmixer` in RGB fixed it.
    Two-line Arabic in `drawtext` had huge line spacing: one line.
12. editly: `gl@5` does not compile here (`uintptr_t`): override to `gl@8`;
    system packages and a virtual display are needed; its `title` layer
    clipped Arabic, the canvas layer did not; audio was 0.34 s short.
13. Wikimedia's API refused the first calls (rate limit); a file page
    and `Special:FilePath` with a client name worked.

## What the render service will need installed

- Node 22.19 or newer (HyperFrames), pnpm or npm, FFmpeg 6.1 or newer
  with x264, VP9, freetype, harfbuzz and fribidi (check with `ffmpeg
  -buildconf`); decide the licence of the FFmpeg build (GPL here).
- A headless Chromium and `--no-sandbox` when the process is root.
  HyperFrames said its default screenshot capture is the slow path and
  asked for `chrome-headless-shell`; one exists in `/opt/pw-browsers`
  and was not tried.
- **Fonts shipped with each project**, as files: no Arabic font is
  installed on the machine. Noto Sans Arabic (OFL) worked in every tool.
  A renderer that finds no font draws boxes or a fallback face.
- For libass Arabic: FFmpeg with `libass` and a `.ttf` of the Arabic
  family in a `fontsdir`; Python `fonttools` converts woff2 to ttf.
- For the capture loop and Motion Canvas: Playwright, a local HTTP server
  on a free port, FFmpeg on the path.
- For editly: `libxi-dev libxext-dev libx11-dev libgl1-mesa-dev
  libglu1-mesa-dev libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev
  librsvg2-dev xvfb pkg-config build-essential`, the `gl` override, and
  `xvfb-run`. Python `fonttools` and `brotli` converted woff2 to ttf.
- For Motion Canvas: Playwright and a Vite dev server on a free port.
- Memory: about 256 MB per HyperFrames worker (it warns); one render at
  a time per machine, since HyperFrames waits while another render of the
  same account runs ("renders side by side starve each other"). A 6 s
  ProRes alpha file is 32 to 50 MB; keep scratch space for frame caches
  (`/tmp/hyperframes-extract-cache-*`).
- Network at render time: none, if GSAP, three, Pixi, Lottie, Rive wasm
  and D3 are vendored into the project; fonts and the Rive wasm file as
  local files. Install time needs npm and, for Remotion's skills,
  GitHub through its own CLI.
- Licences to settle before clients pay for renders: Remotion (a
  Company licence by render count; the owner's decision before use),
  GSAP (not usable in a paid product: use anime.js), FFmpeg (GPL parts),
  LottieFiles files (share-alike), and the licence of any Lottie or Rive
  file. Run HyperFrames with `DO_NOT_TRACK=1`. Not legal advice.

## Second round: the craft of the render (owner direction 31, LEDGER 4ae)

Added on request after the first push. Same container, same rules.

### New proofs

- **anime.js 5.0.0** (MIT) drove the HyperFrames skeleton through
  `window.__hfAnime`: the elements entered on cue, three renders had the
  same bytes. An anime-only page raises lint `missing_timeline_registry`;
  `data-no-timeline` on the root clears it and changed no pixel.
- **Canvas 2D, SVG, WebGL with GLSL**: one four-band page (seeded canvas
  particles and a sine path; an SVG path drawing itself with a blur filter;
  a domain-warped GLSL background; a GLSL photograph-to-card transition).
  HyperFrames 19 s for 4 s, same bytes. A 30-line Playwright and FFmpeg
  capture loop rendered it in 21 s with the same bytes and BT.709 tags.
- **FFmpeg with libass**: Arabic through the `ass` filter, in the whole
  piece, 14 s, same bytes; ASS font size 160 matched a 104 px em.
- **Remotion**: `Config.setColorSpace('bt709')` gave `yuv420p`, limited
  range, BT.709 on all tags; two renders identical.
- **Motion Canvas**: the corrected driver finished a 1x render in 64 s.

### Render-quality rig and results

Rig: three squares (200 px) moving 720 px in 12 frames with `power3.out`,
linear and an overshoot curve; a 2 px diagonal line, a 1 px ring, 24 px
text, a black-to-white gradient, an (45, 111, 142) patch. Edge position
and edge transition width were read from decoded frames (scanline
threshold at 10, 50 and 90 per cent).

- Easing, HyperFrames: `power3.out` 212, 161, 119, 86, 59, 38, 23, 13, 6,
  2, 1 px a frame; linear 60; `back.out(1.7)` overshot 72 px and returned
  in 5 frames. Remotion CSS-bezier "ease-out-cubic": 167, 148, 117, 88,
  64, 46, 33, 24, 16, 10, 5, 2.
- Blur, fastest frame, edge transition width: none 3 px; HyperFrames
  `data-motion-blur` shutter 180 148 px, 360 271 px (7.0 s to 7.4 s);
  Remotion `CameraMotionBlur` 180 degrees, 10 samples: 2 px to 136 px;
  FFmpeg `tmix` over a 4x render (2 averaged) 116 px with two hard ghost
  edges, over an 8x render (4 averaged) 172 px, nearly smooth; render
  times 7.0, 12.7 and 15.2 s. A three.js accumulation of 4 sub-frames on a
  fast sphere showed ghost copies. HyperFrames caps `--fps` at 240.
- Edges: HyperFrames at 2160 x 3840 downscaled: line 133 to 145
  intermediate levels, text 194 to 202 (7.1 s to 12.6 s). Remotion
  `--scale=2`: line 152 to 152, text 191 to 199. Plain canvas 2D line 48
  levels at 1x, 114 at 2x downscaled, crisper at 4x zoom. three.js
  `antialias` off 5, on 29, pixel ratio 2 114 levels on a thin bar, with
  visible stair-steps only in the first.
- three.js light: ACES tone mapping rolled a clipped highlight from 255 to
  247 and made the floor darker and bluer ((54, 67, 83) to (35, 53, 74));
  PCF soft shadows gave the sphere a contact shadow. Software WebGL took
  about 52 s for 18 frames at 1080 x 960 whatever the setting.
- Colour tags on default output: HyperFrames BT.709 limited; Remotion JPEG
  frames `yuvj420p` full range `bt470bg`, PNG frames untagged; Revideo,
  Motion Canvas, FFmpeg and editly untagged. Same photograph decoded as
  BT.709: default FFmpeg conversion (37.6, 105.0, 142.9) against a source
  (44.8, 111.1, 141.6); explicit BT.709 conversion and tags (41.9, 107.7,
  139.0).
- Pacing: 24 fps converted to 30 gave 45, 75, 75, 0, 75 px steps (every
  fifth frame repeated). Revideo and Motion Canvas wrote 181 frames for
  6 s; editly audio 5.66 s for 6 s; Remotion audio 6.016 s.

### Claude Motion (first-party)

Read 2026-12-06: the Claude Help Center article "Get started with Claude
Motion", the changelog entry of 8 October 2026 and the Claude resources
article on dashboards and motion. A beta in the Claude app on Team and
Enterprise plans; an animation is an artifact from the Motion template in
which Claude writes code that animates text, charts, shapes and images
and uses no video generation model; MP4 export; editable by word, number
or timing; counts against plan usage; opens in Adobe, Descript, HeyGen,
Higgsfield, invideo, Luma AI and Runway, Canva and Captions "coming
soon". A Canva connector tool in the session imports a Claude Motion MP4
from a short-lived `claudeusercontent.com` link with a Claude Design
project id. **Not found**: the code format, any API or Claude Platform
route to produce it (the Artifact tool here lists no Motion type),
resolution and length limits, terms beyond Anthropic's general terms.
Firecrawl search was out of credits; web search and direct fetches were
used instead.

### New failures and fixes

14. A page opened from `file://`: WebGL `Tainted canvases may not be
    loaded`. Serve over local HTTP.
15. Canvas text drawn before its font loaded came out in a serif fallback
    in my own loop (HyperFrames had hidden it). Draw after
    `document.fonts.load`.
16. `ass` filter Arabic at font size 104 drew about half size, 200 wrapped:
    ASS size is line height; 160 fitted.
17. The Motion Canvas driver closed the browser when the file size stopped
    changing during a slow encode, leaving an unreadable file; fixed by
    also requiring `ffprobe` to open the file. A 2x `resolutionScale`
    render took over 2.5 minutes at 1080 x 1920 x 2 and was not finished.
18. HyperFrames `--fps 480` is refused (limit 240).
19. Remotion rig: `Easing.back(2.5)` is an ease-in; use `Easing.out`.
20. A black `drawbox` at 25 per cent desaturated a photograph; `lutyuv`
    shifted red; `colorchannelmixer` in RGB was right.

## Not proved, and why

- Remotion's Lottie, three and maps packages; Remotion's `Video` from
  `@remotion/media` (installed, not rendered).
- HyperFrames `--docker`, `capture`, `media-treatment`, `cloud`; dotLottie.
- FFmpeg `xfade`, `concat`, subtitles; editly transitions beyond a fade.
- GPU rendering; machines other than this one; later versions.
- A photoreal product turn (Blender or similar); not installed.
- Smoothness of motion from stills: judged only by frames and by byte
  comparison, never by eye in motion (`viewer-or-person`).
- The Rive sample's own licence is unknown, so it is not in the pack.

## Risks

- Versions move: Remotion renamed two config calls between the version
  the skill describes and the installed one; pin versions per project.
- GSAP's "no charge" rule may not cover a paid render service.
- The photograph carries a third party's sign; a client's real picture
  needs the same check, and a CC BY file needs its credit.
- HyperFrames telemetry and prompts to sign in are on by default.
