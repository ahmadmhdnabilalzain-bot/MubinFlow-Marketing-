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
  Company licence by render count for code that calls its render
  commands), GSAP (paid membership if end users are charged), FFmpeg
  (GPL parts), and the licence of any Lottie or Rive file a client or a
  library supplies. Not legal advice.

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
